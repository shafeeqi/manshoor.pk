import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { createHash } from "node:crypto";
import { pathToFileURL } from "node:url";
import { PGlite } from "@electric-sql/pglite";
import { pg_trgm } from "@electric-sql/pglite/contrib/pg_trgm";
import { drizzle } from "drizzle-orm/pglite";
import { applyMigrations } from "@/db/migrate";
import * as schema from "@/db/schema";
import { runSeed } from "./seed";

export interface BackupDrillResult {
  checksumSha256: string;
  sourceCounts: {
    sectors: number;
    parties: number;
    governments: number;
    manifestos: number;
  };
  restoredCounts: {
    sectors: number;
    parties: number;
    governments: number;
    manifestos: number;
  };
  triggersVerifiedAfterRestore: boolean;
}

/**
 * Verifies end-to-end backup & clean-instance restore integrity including
 * PostgreSQL schema migrations, seeds, and append-only trigger re-activation.
 */
export async function runBackupRestoreDrill(): Promise<BackupDrillResult> {
  const tempDir = await fs.mkdtemp(path.join(os.tmpdir(), "manshoor-drill-"));
  const backupFile = path.join(tempDir, "backup-dump.json");

  const sourcePg = new PGlite({ extensions: { pg_trgm } });
  const restoredPg = new PGlite({ extensions: { pg_trgm } });

  try {
    await applyMigrations(sourcePg);
    const sourceDb = drizzle(sourcePg, { schema });
    await runSeed("production", sourceDb as never);

    const [secs, ptys, govs, mans] = await Promise.all([
      sourceDb.select().from(schema.sectors),
      sourceDb.select().from(schema.parties),
      sourceDb.select().from(schema.governments),
      sourceDb.select().from(schema.manifestos),
    ]);

    const dump = {
      exportedAt: new Date().toISOString(),
      sectors: secs,
      parties: ptys,
      governments: govs,
      manifestos: mans,
    };

    const json = JSON.stringify(dump, null, 2);
    const checksumSha256 = createHash("sha256").update(json, "utf8").digest("hex");
    await fs.writeFile(backupFile, json, "utf8");

    // Verify checksum and restore into fresh database instance
    const readBack = await fs.readFile(backupFile, "utf8");
    const verifyHash = createHash("sha256").update(readBack, "utf8").digest("hex");
    if (verifyHash !== checksumSha256) {
      throw new Error("Backup checksum mismatch during restore verification.");
    }
    const parsed = JSON.parse(readBack) as typeof dump;

    await applyMigrations(restoredPg);
    const restoredDb = drizzle(restoredPg, { schema });
    await restoredDb
      .insert(schema.parties)
      .values(parsed.parties.map((p) => ({ ...p, createdAt: new Date(p.createdAt) })));
    await restoredDb
      .insert(schema.governments)
      .values(parsed.governments.map((g) => ({ ...g, createdAt: new Date(g.createdAt) })));
    await restoredDb
      .insert(schema.manifestos)
      .values(parsed.manifestos.map((m) => ({ ...m, createdAt: new Date(m.createdAt) })));
    await restoredDb.insert(schema.sectors).values(parsed.sectors);

    // Confirm append-only trigger still rejects mutations after restore
    let triggerBlocked = false;
    const [log] = await restoredDb
      .insert(schema.auditLogs)
      .values({
        actorRole: "system",
        action: "drill.restore_check",
        entityType: "system",
        entityId: "restore",
      })
      .returning();
    try {
      await restoredPg.exec(`DELETE FROM audit_logs WHERE id = '${log.id}';`);
    } catch {
      triggerBlocked = true;
    }

    const [rSecs, rPtys, rGovs, rMans] = await Promise.all([
      restoredDb.select().from(schema.sectors),
      restoredDb.select().from(schema.parties),
      restoredDb.select().from(schema.governments),
      restoredDb.select().from(schema.manifestos),
    ]);

    return {
      checksumSha256,
      sourceCounts: {
        sectors: secs.length,
        parties: ptys.length,
        governments: govs.length,
        manifestos: mans.length,
      },
      restoredCounts: {
        sectors: rSecs.length,
        parties: rPtys.length,
        governments: rGovs.length,
        manifestos: rMans.length,
      },
      triggersVerifiedAfterRestore: triggerBlocked,
    };
  } finally {
    await sourcePg.close();
    await restoredPg.close();
    await fs.rm(tempDir, { recursive: true, force: true });
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  runBackupRestoreDrill().then((res) => {
    console.log(JSON.stringify(res, null, 2));
    if (!res.triggersVerifiedAfterRestore) {
      process.exitCode = 1;
    }
  });
}
