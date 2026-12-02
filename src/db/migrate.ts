import fs from "node:fs/promises";
import path from "node:path";

export type MigrationRunner =
  | { exec: (sql: string) => Promise<unknown> }
  | { query: (sql: string) => Promise<unknown> };

/**
 * Applies SQL migrations in order against either node-postgres Pool or PGlite.
 */
export async function applyMigrations(runner: MigrationRunner) {
  const drizzleDir = path.resolve(process.cwd(), "drizzle");
  const files = (await fs.readdir(drizzleDir))
    .filter((f) => f.endsWith(".sql"))
    .sort();

  for (const file of files) {
    const sql = await fs.readFile(path.join(drizzleDir, file), "utf8");
    if ("exec" in runner && typeof runner.exec === "function") {
      await runner.exec(sql);
    } else if ("query" in runner && typeof runner.query === "function") {
      await runner.query(sql);
    }
  }
  return files;
}
