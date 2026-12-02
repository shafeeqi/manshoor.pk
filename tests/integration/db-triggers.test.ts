import { PGlite } from "@electric-sql/pglite";
import { pg_trgm } from "@electric-sql/pglite/contrib/pg_trgm";
import { drizzle } from "drizzle-orm/pglite";
import { eq, sql } from "drizzle-orm";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { applyMigrations } from "@/db/migrate";
import * as schema from "@/db/schema";
import { runSeed } from "../../scripts/seed";

let pg: PGlite;
let db: ReturnType<typeof drizzle<typeof schema>>;

async function expectDbError(promise: Promise<unknown>, pattern: RegExp) {
  let caught: unknown = null;
  try {
    await promise;
  } catch (err) {
    caught = err;
  }
  expect(caught).not.toBeNull();
  const errObj = caught as { message?: string; cause?: { message?: string } };
  const combined = `${errObj?.message ?? ""} ${errObj?.cause?.message ?? ""}`;
  expect(combined).toMatch(pattern);
}

beforeAll(async () => {
  pg = new PGlite({ extensions: { pg_trgm } });
  await applyMigrations(pg);
  db = drizzle(pg, { schema });
  await runSeed("production", db as never);
});

afterAll(async () => {
  await pg.close();
});

describe("PostgreSQL schema, append-only & two-tier DB triggers", () => {
  it("seeds 22 sectors, neutral parties without color, and governments", async () => {
    const allSectors = await db.select().from(schema.sectors);
    const allParties = await db.select().from(schema.parties);
    const allGovs = await db.select().from(schema.governments);

    expect(allSectors.length).toBe(22);
    expect(allParties.map((p) => p.id).sort()).toEqual(["pmln", "pti"]);
    expect(allGovs.filter((g) => g.inScope).map((g) => g.id).sort()).toEqual(["federal", "kp"]);
  });

  it("blocks demo seeding unless explicitly allowed outside production", async () => {
    const prevEnv = process.env.ALLOW_DEMO_SEED;
    process.env.ALLOW_DEMO_SEED = "false";
    await expect(runSeed("demo", db as never)).rejects.toThrow(/Refusing to run demo seed/);
    process.env.ALLOW_DEMO_SEED = prevEnv;
  });

  it("enforces append-only, two-tier verification, recusal, and evidence thresholds in SQL", async () => {
    const [proposer] = await db
      .insert(schema.users)
      .values({
        email: "innovator@test.local",
        roles: ["civic_innovator", "journalist"],
        fullName: "Innovator One",
        displayName: "Innovator One",
      })
      .returning();

    const [reviewer] = await db
      .insert(schema.users)
      .values({
        email: "journalist@test.local",
        roles: ["journalist"],
        fullName: "Journalist Reviewer",
        displayName: "Journalist Reviewer",
      })
      .returning();

    const [nonReviewer] = await db
      .insert(schema.users)
      .values({
        email: "consultant@test.local",
        roles: ["research_consultant"],
        fullName: "Consultant User",
        displayName: "Consultant User",
      })
      .returning();

    const [pledge] = await db
      .insert(schema.pledges)
      .values({
        code: "MNS-KP-9001",
        manifestoId: "pti-2024",
        page: "12",
        quoteOriginal: "خیبر پختونخوا کے تمام بنیادی مراکز صحت کو شمسی توانائی پر منتقل کیا جائے گا",
        quoteLanguage: "ur",
        summaryEn: "Solarize all BHUs in KP.",
        summaryUr: "خیبر پختونخوا کے بنیادی مراکز صحت کی شمسی توانائی پر منتقلی۔",
        governmentId: "kp",
        sectorId: "health",
        contentHash: "test-hash-kp-9001",
      })
      .returning();

    // Add 1 non-official evidence
    const [evNews] = await db
      .insert(schema.evidence)
      .values({
        pledgeId: pledge.id,
        sourceType: "credible_news",
        title: "Newspaper report",
        publisher: "Dawn",
        accessedDate: "2025-10-01",
        excerpt: "Work began in 15 districts.",
        relation: "supports_progress",
        isPrimaryOfficialSource: false,
        addedBy: proposer.id,
      })
      .returning();

    // Append-only: UPDATE & DELETE on evidence must throw
    await expectDbError(
      db.update(schema.evidence).set({ title: "Tampered" }).where(eq(schema.evidence.id, evNews.id)),
      /Append-only violation/
    );

    await expectDbError(
      db.delete(schema.evidence).where(eq(schema.evidence.id, evNews.id)),
      /Append-only violation/
    );

    // Self-approval must throw even if proposer also has journalist role
    await expectDbError(
      db.insert(schema.statusChanges).values({
        pledgeId: pledge.id,
        fromStatus: "unverified",
        toStatus: "partially_fulfilled",
        rationaleEn: "Self check",
        rationaleUr: "خود جانچ",
        evidenceIds: [evNews.id],
        proposedBy: proposer.id,
        proposedAt: new Date(),
        reviewedBy: proposer.id,
        decision: "approved",
      }),
      /chk_two_tier_distinct_reviewer|Two-tier verification failed/
    );

    // Non-journalist approval must throw
    await expectDbError(
      db.insert(schema.statusChanges).values({
        pledgeId: pledge.id,
        fromStatus: "unverified",
        toStatus: "partially_fulfilled",
        rationaleEn: "Not journalist",
        rationaleUr: "صحافی نہیں",
        evidenceIds: [evNews.id],
        proposedBy: proposer.id,
        proposedAt: new Date(),
        reviewedBy: nonReviewer.id,
        decision: "approved",
      }),
      /Journalist reviewer/
    );

    // Fulfilled without primary official source & <2 sources must throw
    await expectDbError(
      db.insert(schema.statusChanges).values({
        pledgeId: pledge.id,
        fromStatus: "unverified",
        toStatus: "fulfilled",
        rationaleEn: "Insufficient",
        rationaleUr: "ناکافی",
        evidenceIds: [evNews.id],
        proposedBy: proposer.id,
        proposedAt: new Date(),
        reviewedBy: reviewer.id,
        decision: "approved",
      }),
      /Insufficient evidence/
    );

    // Add primary official evidence
    const [evOfficial] = await db
      .insert(schema.evidence)
      .values({
        pledgeId: pledge.id,
        sourceType: "official_website",
        title: "KP Health Dept Gazette",
        publisher: "KP Health Department",
        accessedDate: "2025-10-02",
        excerpt: "Completion notification issued.",
        relation: "supports_progress",
        isPrimaryOfficialSource: true,
        addedBy: proposer.id,
      })
      .returning();

    // Recusal check
    await db.insert(schema.pledgeRecusals).values({
      pledgeId: pledge.id,
      userId: reviewer.id,
      reason: "Family connection",
    });

    await expectDbError(
      db.insert(schema.statusChanges).values({
        pledgeId: pledge.id,
        fromStatus: "unverified",
        toStatus: "fulfilled",
        rationaleEn: "Recused test",
        rationaleUr: "معذرت",
        evidenceIds: [evNews.id, evOfficial.id],
        proposedBy: proposer.id,
        proposedAt: new Date(),
        reviewedBy: reviewer.id,
        decision: "approved",
      }),
      /Conflict of interest/
    );

    // Clear recusal for second valid journalist reviewer
    const [reviewer2] = await db
      .insert(schema.users)
      .values({
        email: "journalist2@test.local",
        roles: ["journalist"],
        fullName: "Journalist Two",
        displayName: "Journalist Two",
      })
      .returning();

    const [approvedChange] = await db
      .insert(schema.statusChanges)
      .values({
        pledgeId: pledge.id,
        fromStatus: "unverified",
        toStatus: "fulfilled",
        rationaleEn: "Verified via official gazette and news coverage.",
        rationaleUr: "سرکاری گزٹ اور آزاد خبر سے تصدیق شدہ۔",
        evidenceIds: [evNews.id, evOfficial.id],
        proposedBy: proposer.id,
        proposedAt: new Date(),
        reviewedBy: reviewer2.id,
        decision: "approved",
      })
      .returning();

    // Trigger updates pledge.public_status automatically
    const [updatedPledge] = await db
      .select()
      .from(schema.pledges)
      .where(eq(schema.pledges.id, pledge.id));
    expect(updatedPledge.publicStatus).toBe("fulfilled");
    expect(updatedPledge.workflowStage).toBe("approved");

    // Append-only on status_changes must throw
    await expectDbError(
      db
        .update(schema.statusChanges)
        .set({ toStatus: "unfulfilled" })
        .where(eq(schema.statusChanges.id, approvedChange.id)),
      /Append-only violation/
    );

    // Urdu normalized FTS query (using Arabic ي and ك against Urdu ی and ک)
    const searchHits = await db.execute(sql`
      SELECT code FROM pledges
      WHERE normalize_urdu(summary_ur || ' ' || quote_original)
        LIKE '%' || normalize_urdu('بنيادي مراكز صحت') || '%'
    `);
    expect(searchHits.rows.length).toBe(1);
    expect((searchHits.rows[0] as { code: string }).code).toBe("MNS-KP-9001");
  });
});
