import { sql } from "drizzle-orm";
import { getDb, getPool } from "../src/db/client";
import { applyMigrations } from "../src/db/migrate";
import {
  DEFAULT_SETTINGS,
  SEED_GOVERNMENTS,
  SEED_MANIFESTOS,
  SEED_PARTIES,
  SEED_SECTORS,
} from "../src/db/seed-data";
import {
  evidence,
  governments,
  manifestos,
  parties,
  pledges,
  sectors,
  settings,
  statusChanges,
  users,
} from "../src/db/schema";

type SeedMode = "production" | "demo";

function parseMode(argv: string[]): SeedMode {
  const arg = argv.find((a) => a.startsWith("--mode="));
  const val = arg?.split("=")[1];
  if (val === "demo") return "demo";
  return "production";
}

export async function runSeed(mode: SeedMode, dbOverride?: ReturnType<typeof getDb>) {
  if (mode === "demo") {
    if (
      process.env.APP_ENV === "production" ||
      process.env.NODE_ENV === "production" ||
      process.env.ALLOW_DEMO_SEED !== "true"
    ) {
      throw new Error(
        "Refusing to run demo seed: APP_ENV/NODE_ENV must not be 'production' and ALLOW_DEMO_SEED must equal 'true'."
      );
    }
  }

  const db = dbOverride ?? getDb();

  // 1. Neutral baseline taxonomy (safe & identical in both modes)
  for (const p of SEED_PARTIES) {
    await db
      .insert(parties)
      .values(p)
      .onConflictDoUpdate({
        target: parties.id,
        set: {
          nameEn: p.nameEn,
          nameUr: p.nameUr,
          shortName: p.shortName,
          monogram: p.monogram,
        },
      });
  }

  for (const g of SEED_GOVERNMENTS) {
    await db
      .insert(governments)
      .values({ ...g, rulingPartyIds: [...g.rulingPartyIds] })
      .onConflictDoUpdate({
        target: governments.id,
        set: {
          nameEn: g.nameEn,
          nameUr: g.nameUr,
          inScope: g.inScope,
          rulingPartyIds: [...g.rulingPartyIds],
        },
      });
  }

  for (const m of SEED_MANIFESTOS) {
    await db
      .insert(manifestos)
      .values(m)
      .onConflictDoNothing({ target: manifestos.id });
  }

  for (const s of SEED_SECTORS) {
    await db
      .insert(sectors)
      .values(s)
      .onConflictDoUpdate({
        target: sectors.id,
        set: {
          nameEn: s.nameEn,
          nameUr: s.nameUr,
          iconKey: s.iconKey,
          sortOrder: s.sortOrder,
        },
      });
  }

  for (const st of DEFAULT_SETTINGS) {
    await db
      .insert(settings)
      .values({ key: st.key, value: st.value })
      .onConflictDoNothing({ target: settings.key });
  }

  if (mode === "production") {
    // Ensure zero demo rows exist in production
    await db.delete(pledges).where(sql`is_demo = true`);
    return { mode, taxonomySeeded: true, demoRows: 0 };
  }

  // 2. Demo mode only: clearly-labelled fictional sample pledges & two-tier verification trail
  const [innovator] = await db
    .insert(users)
    .values({
      email: "demo.innovator@manshoor.local",
      roles: ["civic_innovator"],
      fullName: "Demo Civic Innovator",
      displayName: "Demo Innovator",
      attributionPreference: "team_only",
    })
    .onConflictDoUpdate({
      target: users.email,
      set: { active: true },
    })
    .returning();

  const [reviewer] = await db
    .insert(users)
    .values({
      email: "demo.journalist@manshoor.local",
      roles: ["journalist"],
      fullName: "Demo Reviewer Journalist",
      displayName: "Demo Reviewer",
      attributionPreference: "team_only",
      totpEnabled: true,
    })
    .onConflictDoUpdate({
      target: users.email,
      set: { active: true },
    })
    .returning();

  const demoPledges = [
    {
      code: "DEMO-FED-0001",
      manifestoId: "pmln-2024",
      page: "DEMO-1",
      quoteOriginal: "[DEMO] Fictional sample manifesto quote for Federal health testing.",
      quoteLanguage: "en",
      summaryEn: "[DEMO] Sample Federal health clinic upgrade pledge.",
      summaryUr: "[DEMO] وفاقی صحت مراکز کی بہتری کا فرضی نمونہ وعدہ۔",
      governmentId: "federal",
      trackingScope: "in_scope",
      sectorId: "health",
      tags: ["demo", "rural"],
      priorityGroup: false,
      measurable: true,
      deadlineText: "End of term",
      publicStatus: "unverified",
      workflowStage: "published_unverified",
      extractionMethod: "human",
      contentHash: "demo-fed-0001",
      isDemo: true,
      createdBy: innovator.id,
    },
    {
      code: "DEMO-KP-0001",
      manifestoId: "pti-2024",
      page: "DEMO-2",
      quoteOriginal: "[DEMO] خیبر پختونخوا کے اسکولوں کے لیے شمسی توانائی کا فرضی نمونہ وعدہ۔",
      quoteLanguage: "ur",
      summaryEn: "[DEMO] Sample KP solar schools pledge.",
      summaryUr: "[DEMO] خیبر پختونخوا اسکول سولر پروگرام کا فرضی نمونہ۔",
      governmentId: "kp",
      trackingScope: "in_scope",
      sectorId: "education",
      tags: ["demo", "women"],
      priorityGroup: true,
      measurable: true,
      deadlineText: "2026",
      publicStatus: "unverified",
      workflowStage: "claimed",
      extractionMethod: "human",
      contentHash: "demo-kp-0001",
      isDemo: true,
      createdBy: innovator.id,
    },
  ];

  for (const dp of demoPledges) {
    const [inserted] = await db
      .insert(pledges)
      .values(dp)
      .onConflictDoNothing({ target: pledges.code })
      .returning();

    if (inserted && inserted.code === "DEMO-FED-0001") {
      const [ev1] = await db
        .insert(evidence)
        .values({
          pledgeId: inserted.id,
          sourceType: "budget_document",
          title: "[DEMO] Sample Federal PSDP Allocation",
          url: "https://example.invalid/demo-psdp",
          publisher: "Demo Ministry",
          publishedDate: "2025-07-01",
          accessedDate: "2025-08-01",
          excerpt: "[DEMO] Sample official allocation line item.",
          language: "en",
          relation: "supports_progress",
          isPrimaryOfficialSource: true,
          addedBy: innovator.id,
          isDemo: true,
        })
        .returning();

      const [ev2] = await db
        .insert(evidence)
        .values({
          pledgeId: inserted.id,
          sourceType: "credible_news",
          title: "[DEMO] Sample Independent Press Report",
          url: "https://example.invalid/demo-news",
          publisher: "Demo Daily",
          publishedDate: "2025-09-10",
          accessedDate: "2025-09-12",
          excerpt: "[DEMO] Independent confirmation of clinic completion.",
          language: "en",
          relation: "supports_progress",
          isPrimaryOfficialSource: false,
          addedBy: innovator.id,
          isDemo: true,
        })
        .returning();

      await db.insert(statusChanges).values({
        pledgeId: inserted.id,
        fromStatus: "unverified",
        toStatus: "fulfilled",
        rationaleEn: "[DEMO] Verified by two sample sources.",
        rationaleUr: "[DEMO] دو نمونہ ذرائع سے تصدیق شدہ۔",
        evidenceIds: [ev1.id, ev2.id],
        proposedBy: innovator.id,
        proposedAt: new Date("2025-09-13T10:00:00Z"),
        reviewedBy: reviewer.id,
        decision: "approved",
        isCorrection: false,
        isDemo: true,
      });
    }
  }

  return { mode, taxonomySeeded: true, demoRows: demoPledges.length };
}

if (require.main === module) {
  const mode = parseMode(process.argv.slice(2));
  const pool = getPool();
  applyMigrations(pool)
    .then(() => runSeed(mode))
    .then((res) => {
      console.log("Seed complete:", res);
    })
    .catch((err) => {
      console.error("Seed failed:", err);
      process.exitCode = 1;
    })
    .finally(() => pool.end());
}
