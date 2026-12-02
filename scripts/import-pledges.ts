import fs from "node:fs/promises";
import path from "node:path";
import { parse } from "csv-parse/sync";
import { eq } from "drizzle-orm";
import { getDb, getPool } from "../src/db/client";
import { pledges } from "../src/db/schema";
import { DraftPledgeSchema, type DraftPledge } from "../src/lib/ingestion/types";
import { computeContentHash } from "../src/lib/ingestion/segmenter";

export async function importPledgesFromFile(
  filePath: string,
  dbOverride?: ReturnType<typeof getDb>
) {
  const db = dbOverride ?? getDb();
  const raw = await fs.readFile(filePath, "utf8");
  const isCsv = filePath.toLowerCase().endsWith(".csv");

  let rows: unknown[];
  if (isCsv) {
    const clean = raw.replace(/^\uFEFF/, "");
    const parsed = parse(clean, { columns: true, skip_empty_lines: true }) as Array<Record<string, string>>;
    rows = parsed.map((r) => ({
      code: r.code,
      manifesto_id: r.manifesto_id,
      page: r.page,
      quote_original: r.quote_original,
      quote_language: r.quote_language === "ur" ? "ur" : "en",
      summary_en: r.summary_en,
      summary_ur: r.summary_ur,
      government_id: r.government_id,
      tracking_scope: r.tracking_scope,
      sector_id: r.sector_id,
      subsector: r.subsector || null,
      tags: r.tags ? r.tags.split("|").filter(Boolean) : [],
      priority_group: r.priority_group === "true",
      measurable: r.measurable !== "false",
      vagueness_note: r.vagueness_note || null,
      target_value: r.target_value ? Number(r.target_value) : null,
      target_unit: r.target_unit || null,
      deadline: r.deadline || null,
      budget_stated: r.budget_stated || null,
      public_status: "unverified" as const,
      workflow_stage: "extracted" as const,
      extraction_method: "ai_assisted" as const,
      extraction_confidence: Number(r.extraction_confidence || 0.8),
      content_hash: r.content_hash || computeContentHash(r.manifesto_id, r.quote_original),
    }));
  } else {
    rows = JSON.parse(raw) as unknown[];
  }

  let inserted = 0;
  let skippedExisting = 0;
  const errors: Array<{ index: number; error: string }> = [];

  for (let i = 0; i < rows.length; i++) {
    const parsed = DraftPledgeSchema.safeParse(rows[i]);
    if (!parsed.success) {
      errors.push({ index: i, error: parsed.error.message });
      continue;
    }
    const item: DraftPledge = parsed.data;

    // Force safety invariants: imported drafts ALWAYS enter as unverified + extracted
    const existing = await db
      .select({ id: pledges.id })
      .from(pledges)
      .where(eq(pledges.contentHash, item.content_hash))
      .limit(1);

    if (existing.length > 0) {
      skippedExisting++;
      continue;
    }

    await db
      .insert(pledges)
      .values({
        code: item.code,
        manifestoId: item.manifesto_id,
        page: item.page,
        quoteOriginal: item.quote_original,
        quoteLanguage: item.quote_language,
        summaryEn: item.summary_en,
        summaryUr: item.summary_ur,
        governmentId: item.government_id,
        trackingScope: item.tracking_scope,
        sectorId: item.sector_id,
        subsector: item.subsector,
        tags: item.tags,
        priorityGroup: item.priority_group,
        measurable: item.measurable,
        vaguenessNoteEn: item.vagueness_note,
        targetValue: item.target_value !== null ? String(item.target_value) : null,
        targetUnit: item.target_unit,
        deadlineText: item.deadline,
        publicStatus: "unverified",
        workflowStage: "extracted",
        extractionMethod: item.extraction_method,
        extractionConfidence: item.extraction_confidence,
        contentHash: item.content_hash,
        isDemo: false,
      })
      .onConflictDoNothing({ target: pledges.code });

    inserted++;
  }

  return { total: rows.length, inserted, skippedExisting, errors };
}

if (require.main === module) {
  const fileArg = process.argv.find((a) => a.startsWith("--file="))?.split("=")[1];
  const target = fileArg ?? path.resolve(process.cwd(), "seed/pledges.draft.json");
  const pool = getPool();
  importPledgesFromFile(target)
    .then((res) => {
      console.log("Import complete:", res);
    })
    .catch((err) => {
      console.error("Import failed:", err);
      process.exitCode = 1;
    })
    .finally(() => pool.end());
}
