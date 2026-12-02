import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { PGlite } from "@electric-sql/pglite";
import { pg_trgm } from "@electric-sql/pglite/contrib/pg_trgm";
import { drizzle } from "drizzle-orm/pglite";
import { PDFDocument, StandardFonts } from "pdf-lib";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { applyMigrations } from "@/db/migrate";
import * as schema from "@/db/schema";
import { segmentPageDeterministic } from "@/lib/ingestion/segmenter";
import type { DraftPledge } from "@/lib/ingestion/types";
import { runExtractionPipeline } from "../../scripts/extract-pledges";
import { importPledgesFromFile } from "../../scripts/import-pledges";
import { migrateLegacyDirectory } from "../../scripts/migrate-legacy";
import { runSeed } from "../../scripts/seed";

let tmpDir: string;

beforeAll(async () => {
  tmpDir = await fs.mkdtemp(path.join(os.tmpdir(), "manshoor-ingest-"));
});

afterAll(async () => {
  await fs.rm(tmpDir, { recursive: true, force: true });
});

async function createSampleEnglishPdf(filePath: string) {
  const doc = await PDFDocument.create();
  const font = await doc.embedFont(StandardFonts.Helvetica);

  const page = doc.addPage([800, 500]); // Landscape spread (> 1.25 aspect ratio)
  // Left half: past performance box (must be skipped)
  page.drawText("PERFORMANCE 2013-2018", { x: 40, y: 450, size: 12, font });
  page.drawText("Built 500 km of motorways across provinces.", { x: 40, y: 425, size: 10, font });

  // Right half: 2024-2029 promises
  page.drawText("PROMISES 2024-2029", { x: 430, y: 450, size: 12, font });
  page.drawText("Upgrade 200 Rural Health Centres into Model RHCs by 2027.", {
    x: 430,
    y: 420,
    size: 10,
    font,
  });
  page.drawText("Expand solar tubewells subsidy program in Punjab by 2026.", {
    x: 430,
    y: 395,
    size: 10,
    font,
  });

  await fs.writeFile(filePath, await doc.save());
}

async function createSampleScannedUrduPdf(filePath: string) {
  const doc = await PDFDocument.create();
  // Blank / image-only page with no text layer -> triggers low-confidence / OCR fallback flagging
  doc.addPage([595, 842]);
  await fs.writeFile(filePath, await doc.save());
}

describe("Manifesto ingestion pipeline & legacy migration", () => {
  it("extracts verbatim pledges, skips past performance, flags scanned Urdu pages, is idempotent, and imports as unverified", async () => {
    const manifestosDir = path.join(tmpDir, "manifestos");
    const outDir = path.join(tmpDir, "seed");
    await fs.mkdir(manifestosDir, { recursive: true });

    await createSampleEnglishPdf(path.join(manifestosDir, "pmln-2024-sample.pdf"));
    await createSampleScannedUrduPdf(path.join(manifestosDir, "pti-2024-urdu-scan.pdf"));

    // Run 1 (disable live Tesseract network model download in unit test; checks low-confidence flagging)
    const run1 = await runExtractionPipeline({
      manifestosDir,
      outDir,
      enableOcr: false,
      splitSpreads: true,
    });

    expect(run1.pdfCount).toBe(2);
    expect(run1.pledgeCount).toBe(2);
    expect(run1.lowConfidenceCount).toBeGreaterThanOrEqual(1);

    const drafts = JSON.parse(
      await fs.readFile(run1.draftJsonPath, "utf8")
    ) as DraftPledge[];
    expect(drafts.every((d) => d.public_status === "unverified")).toBe(true);
    expect(drafts.every((d) => d.workflow_stage === "extracted")).toBe(true);
    expect(drafts.every((d) => d.page.length > 0 && d.quote_original.length > 0)).toBe(true);
    expect(drafts.find((d) => d.quote_original.includes("Punjab"))?.tracking_scope).toBe(
      "future_phase"
    );
    expect(drafts.find((d) => d.quote_original.includes("Rural Health Centres"))?.sector_id).toBe(
      "health"
    );

    const report = await fs.readFile(run1.reportPath, "utf8");
    expect(report).toContain("Low-Confidence / OCR Pages");
    expect(report).toContain("pti-2024");

    // Run 2: idempotency preserves codes and produces exact same count
    const run2 = await runExtractionPipeline({
      manifestosDir,
      outDir,
      enableOcr: false,
      splitSpreads: true,
    });
    expect(run2.pledgeCount).toBe(2);
    const drafts2 = JSON.parse(
      await fs.readFile(run2.draftJsonPath, "utf8")
    ) as DraftPledge[];
    expect(drafts2.map((d) => d.code)).toEqual(drafts.map((d) => d.code));

    // Import into real PGlite database
    const pg = new PGlite({ extensions: { pg_trgm } });
    await applyMigrations(pg);
    const db = drizzle(pg, { schema });
    await runSeed("production", db as never);

    const imp1 = await importPledgesFromFile(run1.draftJsonPath, db as never);
    expect(imp1.inserted).toBe(2);
    expect(imp1.errors).toEqual([]);

    const imp2 = await importPledgesFromFile(run1.draftCsvPath, db as never);
    expect(imp2.inserted).toBe(0);
    expect(imp2.skippedExisting).toBe(2);

    await pg.close();
  });

  it("segments Urdu text promises accurately with verbatim quotes", () => {
    const urduRes = segmentPageDeterministic({
      manifestoId: "pti-2024",
      defaultGovernment: "kp",
      counterStart: 1,
      page: {
        pdfPage: 7,
        pageLabel: "7",
        text: "خیبر پختونخوا کے تمام ضم شدہ اضلاع میں 50 نئے گرلز اسکول تعمیر کریں گے۔",
        languageHint: "ur",
        ocrUsed: true,
        lowConfidence: true,
      },
    });
    expect(urduRes.pledges.length).toBe(1);
    expect(urduRes.pledges[0].quote_language).toBe("ur");
    expect(urduRes.pledges[0].priority_group).toBe(true);
    expect(urduRes.pledges[0].public_status).toBe("unverified");
  });

  it("migrates legacy JSON files and rejects records lacking quote or page", async () => {
    const legacyDir = path.join(tmpDir, "legacy");
    const outDir = path.join(tmpDir, "legacy-out");
    await fs.mkdir(legacyDir, { recursive: true });
    await fs.writeFile(
      path.join(legacyDir, "old.json"),
      JSON.stringify([
        {
          government: "kp",
          page: 14,
          quote: "Establish e-governance desks across all KP tehsils by 2026.",
          summary_en: "Set up e-governance desks in KP tehsils.",
        },
        {
          government: "federal",
          quote: "Missing page should be rejected",
        },
      ]),
      "utf8"
    );

    const res = await migrateLegacyDirectory(legacyDir, outDir);
    expect(res.migrated).toBe(1);
    expect(res.rejected.length).toBe(1);
  });
});
