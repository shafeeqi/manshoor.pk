import fs from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { stringify } from "csv-stringify/sync";
import { PMLN_2024_EXTRACTED_PLEDGES, type LedgerPledge } from "@/data/pmln-2024-extracted";
import { SEED_GOVERNMENTS, SEED_PARTIES, SEED_SECTORS } from "@/db/seed-data";

export interface SnapshotExportSummary {
  outDir: string;
  generatedAt: string;
  pledgeCount: number;
  evidenceCount: number;
  statusChangeCount: number;
  changelogDelta: string;
}

export async function exportPublicSnapshot(params?: {
  outDir?: string;
  pledges?: LedgerPledge[];
}): Promise<SnapshotExportSummary> {
  const outDir = path.resolve(params?.outDir ?? path.join(process.cwd(), "exports", "manshoor-data"));
  const pledges = (params?.pledges ?? PMLN_2024_EXTRACTED_PLEDGES).filter((p) => !p.isDemo);
  const generatedAt = new Date().toISOString();

  await fs.mkdir(outDir, { recursive: true });

  // Compare with previous pledges.json for deterministic nightly changelog
  let prevMap = new Map<string, string>();
  const pledgesJsonPath = path.join(outDir, "pledges.json");
  try {
    const prevRaw = await fs.readFile(pledgesJsonPath, "utf8");
    const prevJson = JSON.parse(prevRaw) as { pledges?: Array<{ code: string; publicStatus: string }> };
    if (Array.isArray(prevJson.pledges)) {
      prevMap = new Map(prevJson.pledges.map((p) => [p.code, p.publicStatus]));
    }
  } catch {
    // First export run
  }

  let newPledges = 0;
  let statusTransitions = 0;
  for (const p of pledges) {
    const prevStatus = prevMap.get(p.code);
    if (!prevStatus) {
      newPledges += 1;
    } else if (prevStatus !== p.publicStatus) {
      statusTransitions += 1;
    }
  }

  const changelogDelta =
    prevMap.size === 0
      ? `Initial snapshot: ${pledges.length} real pledge(s) exported.`
      : `+${newPledges} new pledge(s), ${statusTransitions} status change(s), total ${pledges.length}.`;

  // 1. pledges.json
  await fs.writeFile(
    pledgesJsonPath,
    JSON.stringify(
      {
        license: "CC BY 4.0 (placeholder)",
        attribution: "The Enlight Lab — manshoor.pk",
        generatedAt,
        count: pledges.length,
        pledges,
      },
      null,
      2
    ),
    "utf8"
  );

  // 2. pledges.csv (UTF-8 BOM for Urdu Excel compatibility)
  const pledgesCsv =
    "\uFEFF" +
    stringify(
      pledges.map((p) => ({
        code: p.code,
        manifesto_id: p.manifestoId,
        party_id: p.partyId,
        government_id: p.governmentId,
        sector_id: p.sectorId,
        tracking_scope: p.trackingScope,
        page: p.page,
        quote_original: p.quoteOriginal,
        quote_language: p.quoteLanguage,
        summary_en: p.summaryEn,
        summary_ur: p.summaryUr,
        measurable: p.measurable,
        deadline: p.deadlineText,
        public_status: p.publicStatus,
        last_reviewed_at: p.lastReviewedAt ?? "",
        evidence_count: p.evidence.length,
      })),
      { header: true }
    );
  await fs.writeFile(path.join(outDir, "pledges.csv"), pledgesCsv, "utf8");

  // 3. evidence.csv & status_changes.csv
  const evidenceRows = pledges.flatMap((p) =>
    p.evidence.map((ev) => ({
      pledge_code: p.code,
      evidence_id: ev.id,
      source_type: ev.sourceType,
      title: ev.title,
      publisher: ev.publisher,
      published_date: ev.publishedDate,
      accessed_date: ev.accessedDate,
      url: ev.url ?? "",
      archived_url: ev.archivedUrl ?? "",
      relation: ev.relation,
      is_primary_official_source: ev.isPrimaryOfficialSource,
      excerpt: ev.excerpt,
    }))
  );
  await fs.writeFile(
    path.join(outDir, "evidence.csv"),
    "\uFEFF" + stringify(evidenceRows, { header: true }),
    "utf8"
  );

  const changeRows = pledges.flatMap((p) =>
    p.statusChanges.map((sc) => ({
      pledge_code: p.code,
      change_id: sc.id,
      from_status: sc.fromStatus,
      to_status: sc.toStatus,
      reviewed_at: sc.reviewedAt,
      verified_by_en: sc.verifiedByEn,
      rationale_en: sc.rationaleEn,
      rationale_ur: sc.rationaleUr,
      is_correction: sc.isCorrection,
      correction_note_public: sc.correctionNotePublic ?? "",
    }))
  );
  await fs.writeFile(
    path.join(outDir, "status_changes.csv"),
    "\uFEFF" + stringify(changeRows, { header: true }),
    "utf8"
  );

  // 4. governments.json & sectors.json
  await fs.writeFile(
    path.join(outDir, "governments.json"),
    JSON.stringify({ governments: SEED_GOVERNMENTS, parties: SEED_PARTIES }, null, 2),
    "utf8"
  );
  await fs.writeFile(
    path.join(outDir, "sectors.json"),
    JSON.stringify({ sectors: SEED_SECTORS }, null, 2),
    "utf8"
  );

  // 5. CHANGELOG.md & README.md
  const changelogPath = path.join(outDir, "CHANGELOG.md");
  let prevLog = "";
  try {
    prevLog = await fs.readFile(changelogPath, "utf8");
  } catch {
    prevLog = "# manshoor-data Nightly Snapshot Changelog\n\n";
  }
  const entry = `- **${generatedAt.slice(0, 10)}**: ${changelogDelta}\n`;
  const updatedLog = prevLog.includes("# manshoor-data")
    ? prevLog.replace(
        "# manshoor-data Nightly Snapshot Changelog\n\n",
        `# manshoor-data Nightly Snapshot Changelog\n\n${entry}`
      )
    : `# manshoor-data Nightly Snapshot Changelog\n\n${entry}${prevLog}`;
  await fs.writeFile(changelogPath, updatedLog, "utf8");

  await fs.writeFile(
    path.join(outDir, "README.md"),
    [
      "# manshoor-data — Public Archive Mirror",
      "",
      "Nightly open-data export from **manshoor.pk** (The Enlight Lab, Peshawar, KP, Pakistan).",
      "",
      `- **Generated:** ${generatedAt}`,
      `- **Records:** ${pledges.length} published pledges (excluding demo preview entries)`,
      "- **License:** CC BY 4.0 (placeholder)",
      "- **Resilience:** This repository allows civil society and researchers to mirror or re-query every sourced pledge, evidence URL, Wayback link, and status history record even if the primary site is offline.",
      "",
      "## Files",
      "- `pledges.json` & `pledges.csv` (UTF-8 BOM)",
      "- `evidence.csv`",
      "- `status_changes.csv`",
      "- `governments.json` & `sectors.json`",
      "- `CHANGELOG.md`",
      "",
    ].join("\n"),
    "utf8"
  );

  return {
    outDir,
    generatedAt,
    pledgeCount: pledges.length,
    evidenceCount: evidenceRows.length,
    statusChangeCount: changeRows.length,
    changelogDelta,
  };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const outArg = process.argv.find((a) => a.startsWith("--out="))?.slice(6);
  exportPublicSnapshot({ outDir: outArg }).then((summary) => {
    console.log(JSON.stringify(summary, null, 2));
  });
}
