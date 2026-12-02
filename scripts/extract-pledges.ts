import fs from "node:fs/promises";
import path from "node:path";
import { stringify } from "csv-stringify/sync";
import { extractPagesFromPdf } from "../src/lib/ingestion/pdf-extractor";
import {
  deduplicatePledges,
  segmentPageWithOptionalLlm,
} from "../src/lib/ingestion/segmenter";
import type { DraftPledge, ExtractedPage, SkippedPassage } from "../src/lib/ingestion/types";

export interface ExtractionRunOptions {
  manifestosDir?: string;
  outDir?: string;
  enableOcr?: boolean;
  splitSpreads?: boolean;
}

function inferManifestoMetadata(filename: string): {
  manifestoId: string;
  defaultGovernment: "federal" | "kp";
} {
  const lower = filename.toLowerCase();
  if (lower.includes("pti")) {
    return { manifestoId: "pti-2024", defaultGovernment: "kp" };
  }
  return { manifestoId: "pmln-2024", defaultGovernment: "federal" };
}

export async function runExtractionPipeline(options: ExtractionRunOptions = {}) {
  const manifestosDir = options.manifestosDir ?? path.resolve(process.cwd(), "data/manifestos");
  const outDir = options.outDir ?? path.resolve(process.cwd(), "seed");
  await fs.mkdir(outDir, { recursive: true });

  // Load existing draft hashes for idempotency across re-runs
  const draftJsonPath = path.join(outDir, "pledges.draft.json");
  const existingHashes = new Map<string, string>();
  try {
    const raw = await fs.readFile(draftJsonPath, "utf8");
    const prev = JSON.parse(raw) as DraftPledge[];
    for (const p of prev) {
      if (p.content_hash && p.code) {
        existingHashes.set(p.content_hash, p.code);
      }
    }
  } catch {
    // No existing draft yet
  }

  let pdfFiles: string[] = [];
  try {
    pdfFiles = (await fs.readdir(manifestosDir))
      .filter((f) => f.toLowerCase().endsWith(".pdf"))
      .sort();
  } catch {
    pdfFiles = [];
  }

  const rawPledges: DraftPledge[] = [];
  const allSkipped: SkippedPassage[] = [];
  const lowConfidencePages: Array<{ manifestoId: string; page: string; reason: string }> = [];
  const manifestoCounts: Record<string, { pages: number; pledges: number; ocrPages: number }> = {};

  let fedCounter = 1;
  let kpCounter = 1;

  for (const file of pdfFiles) {
    const fullPath = path.join(manifestosDir, file);
    const bytes = new Uint8Array(await fs.readFile(fullPath));
    const { manifestoId, defaultGovernment } = inferManifestoMetadata(file);

    const { pages, pageCount } = await extractPagesFromPdf(bytes, {
      enableOcr: options.enableOcr ?? true,
      splitSpreads: options.splitSpreads ?? true,
    });

    manifestoCounts[manifestoId] = {
      pages: pageCount,
      pledges: 0,
      ocrPages: pages.filter((p) => p.ocrUsed).length,
    };

    for (const page of pages as ExtractedPage[]) {
      if (page.lowConfidence) {
        lowConfidencePages.push({
          manifestoId,
          page: page.pageLabel,
          reason: page.reason ?? "low_confidence",
        });
      }

      const counterStart = defaultGovernment === "kp" ? kpCounter : fedCounter;
      const seg = await segmentPageWithOptionalLlm({
        manifestoId,
        defaultGovernment,
        page,
        counterStart,
        existingHashes,
      });

      if (defaultGovernment === "kp") {
        kpCounter += seg.pledges.length;
      } else {
        fedCounter += seg.pledges.length;
      }

      rawPledges.push(...seg.pledges);
      allSkipped.push(...seg.skipped);
    }
  }

  const { unique, nearDuplicates } = deduplicatePledges(rawPledges);

  for (const p of unique) {
    if (manifestoCounts[p.manifesto_id]) {
      manifestoCounts[p.manifesto_id].pledges++;
    }
  }

  await fs.writeFile(draftJsonPath, JSON.stringify(unique, null, 2), "utf8");

  const csvRows = unique.map((p) => ({
    code: p.code,
    manifesto_id: p.manifesto_id,
    page: p.page,
    government_id: p.government_id,
    tracking_scope: p.tracking_scope,
    sector_id: p.sector_id,
    tags: p.tags.join("|"),
    priority_group: p.priority_group,
    measurable: p.measurable,
    deadline: p.deadline ?? "",
    budget_stated: p.budget_stated ?? "",
    quote_language: p.quote_language,
    quote_original: p.quote_original,
    summary_en: p.summary_en,
    summary_ur: p.summary_ur,
    extraction_confidence: p.extraction_confidence,
    content_hash: p.content_hash,
  }));

  const csvContent = "\uFEFF" + stringify(csvRows, { header: true });
  const draftCsvPath = path.join(outDir, "pledges.draft.csv");
  await fs.writeFile(draftCsvPath, csvContent, "utf8");

  // Counts by sector & government
  const bySector: Record<string, number> = {};
  const byGov: Record<string, number> = {};
  for (const p of unique) {
    bySector[p.sector_id] = (bySector[p.sector_id] ?? 0) + 1;
    byGov[p.government_id] = (byGov[p.government_id] ?? 0) + 1;
  }

  const reportLines: string[] = [
    "# Manifesto Extraction Report",
    "",
    `Generated: ${new Date().toISOString()}`,
    `PDF files scanned: ${pdfFiles.length}`,
    `Total unique pledges extracted: ${unique.length}`,
    "",
    "## Counts by Manifesto",
    "| Manifesto | PDF Pages | OCR Pages | Extracted Pledges |",
    "|---|---:|---:|---:|",
    ...Object.entries(manifestoCounts).map(
      ([id, c]) => `| ${id} | ${c.pages} | ${c.ocrPages} | ${c.pledges} |`
    ),
    "",
    "## Counts by Government",
    ...Object.entries(byGov).map(([g, n]) => `- **${g}**: ${n}`),
    "",
    "## Counts by Sector",
    ...Object.entries(bySector).map(([s, n]) => `- **${s}**: ${n}`),
    "",
    `## Low-Confidence / OCR Pages (${lowConfidencePages.length})`,
    ...lowConfidencePages.map(
      (l) => `- ${l.manifestoId} p. ${l.page} (${l.reason})`
    ),
    "",
    `## Suspected Near-Duplicates (${nearDuplicates.length})`,
    ...nearDuplicates.map(
      (d) => `- ${d.codeA} vs ${d.codeB} (similarity ${d.similarity}): "${d.quoteA.slice(0, 80)}..."`
    ),
    "",
    `## Skipped Passages (${allSkipped.length})`,
    ...allSkipped.slice(0, 100).map(
      (s) => `- [${s.manifestoId} p. ${s.page}] (${s.reason}): ${s.snippet}`
    ),
  ];

  const reportPath = path.join(outDir, "extraction-report.md");
  await fs.writeFile(reportPath, reportLines.join("\n"), "utf8");

  return {
    pdfCount: pdfFiles.length,
    pledgeCount: unique.length,
    lowConfidenceCount: lowConfidencePages.length,
    nearDuplicateCount: nearDuplicates.length,
    skippedCount: allSkipped.length,
    draftJsonPath,
    draftCsvPath,
    reportPath,
  };
}

if (require.main === module) {
  runExtractionPipeline()
    .then((summary) => {
      console.log("Extraction complete:", summary);
    })
    .catch((err) => {
      console.error("Extraction failed:", err);
      process.exitCode = 1;
    });
}
