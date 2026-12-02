import { getPool } from "../src/db/client";
import { applyMigrations } from "../src/db/migrate";

async function main() {
  const pool = getPool();
  try {
    const applied = await applyMigrations(pool);
    console.log("Applied migrations:", applied.join(", "));
  } finally {
    await pool.end();
  }
}

main().catch((err) => {
  console.error("Migration failed:", err);
  process.exit(1);
});
