import fs from "node:fs/promises";
import path from "node:path";
import { computeContentHash, inferSectorId, inferTags } from "../src/lib/ingestion/segmenter";
import { DraftPledgeSchema, type DraftPledge } from "../src/lib/ingestion/types";
import { containsUrdu } from "../src/lib/urdu";

interface LegacyPledgeInput {
  code?: string;
  id?: string;
  party?: string;
  government?: string;
  manifesto_id?: string;
  page?: string | number;
  quote?: string;
  quote_original?: string;
  summary_en?: string;
  summary_ur?: string;
  sector?: string;
  sector_id?: string;
  deadline?: string;
}

export async function migrateLegacyDirectory(
  legacyDir = path.resolve(process.cwd(), "data/legacy"),
  outDir = path.resolve(process.cwd(), "seed")
) {
  await fs.mkdir(outDir, { recursive: true });
  let files: string[] = [];
  try {
    files = (await fs.readdir(legacyDir)).filter((f) => f.endsWith(".json")).sort();
  } catch {
    files = [];
  }

  const migrated: DraftPledge[] = [];
  const rejected: Array<{ file: string; reason: string; raw: unknown }> = [];
  let seq = 1;

  for (const file of files) {
    const content = await fs.readFile(path.join(legacyDir, file), "utf8");
    const parsed = JSON.parse(content) as unknown;
    const records = Array.isArray(parsed) ? (parsed as LegacyPledgeInput[]) : [];

    for (const rec of records) {
      const quote = (rec.quote_original ?? rec.quote ?? "").trim();
      const page = rec.page !== undefined && rec.page !== null ? String(rec.page).trim() : "";
      if (!quote || !page) {
        rejected.push({
          file,
          reason: "missing_mandatory_quote_or_page",
          raw: rec,
        });
        continue;
      }

      const gov =
        rec.government?.toLowerCase() === "kp"
          ? "kp"
          : rec.government?.toLowerCase() === "punjab"
          ? "punjab"
          : "federal";
      const manifestoId =
        rec.manifesto_id ?? (gov === "kp" ? "pti-2024" : "pmln-2024");
      const prefix = gov === "kp" ? "MNS-KP" : "MNS-FED";
      const code =
        rec.code && /^MNS-(FED|KP|GEN)-\d{4}$/.test(rec.code)
          ? rec.code
          : `${prefix}-${String(seq++).padStart(4, "0")}`;

      const { tags, priorityGroup } = inferTags(quote);
      const quoteLanguage: "en" | "ur" = containsUrdu(quote) ? "ur" : "en";

      const candidate = DraftPledgeSchema.parse({
        code,
        manifesto_id: manifestoId,
        page,
        quote_original: quote,
        quote_language: quoteLanguage,
        summary_en: rec.summary_en?.trim() || quote,
        summary_ur: rec.summary_ur?.trim() || `[TODO-UR-REVIEW] ${quote}`,
        government_id: gov,
        tracking_scope: gov === "punjab" ? "future_phase" : "in_scope",
        sector_id: rec.sector_id ?? rec.sector ?? inferSectorId(quote),
        subsector: null,
        tags,
        priority_group: priorityGroup,
        measurable: true,
        vagueness_note: null,
        target_value: null,
        target_unit: null,
        deadline: rec.deadline ?? null,
        budget_stated: null,
        public_status: "unverified",
        workflow_stage: "extracted",
        extraction_method: "human",
        extraction_confidence: 1,
        content_hash: computeContentHash(manifestoId, quote),
      });

      migrated.push(candidate);
    }
  }

  const outJson = path.join(outDir, "legacy-migrated.json");
  await fs.writeFile(outJson, JSON.stringify(migrated, null, 2), "utf8");

  return { files: files.length, migrated: migrated.length, rejected };
}

if (require.main === module) {
  migrateLegacyDirectory()
    .then((res) => console.log("Legacy migration complete:", res))
    .catch((err) => {
      console.error("Legacy migration failed:", err);
      process.exitCode = 1;
    });
}
