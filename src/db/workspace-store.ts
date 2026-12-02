import fs from "node:fs/promises";
import path from "node:path";
import { randomUUID } from "node:crypto";
import { eq, desc, inArray } from "drizzle-orm";
import { getDb } from "./client";
import * as schema from "./schema";
import {
  DEFAULT_SETTINGS,
  SEED_GOVERNMENTS,
  SEED_MANIFESTOS,
  SEED_PARTIES,
  SEED_SECTORS,
} from "./seed-data";
import { PMLN_2024_EXTRACTED_PLEDGES } from "@/data/pmln-2024-extracted";
import { DEMO_PREVIEW_PLEDGES } from "@/data/demo-ledger";
import {
  canPerformAction,
  canReviewProposal,
  DEFAULT_STATUS_RULES,
  validateStatusProposal,
  type AttributionPreference,
  type PublicStatus,
  type Role,
  type StatusRuleConfig,
  type WorkflowStage,
} from "@/lib/workflow";

export interface WorkspaceUserRecord {
  id: string;
  email: string;
  roles: Role[];
  fullName: string;
  displayName: string;
  attributionPreference: AttributionPreference;
  hideIdentityOverride: boolean;
  affiliation: string | null;
  gender: "woman" | "man" | "non_binary" | "prefer_not_to_say" | null;
  totpSecretEnc: string | null;
  totpEnabled: boolean;
  active: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface WorkspaceEvidenceRecord {
  id: string;
  pledgeId: string;
  sourceType: string;
  title: string;
  url: string | null;
  archivedUrl: string | null;
  fileKey: string | null;
  publisher: string;
  publishedDate: string | null;
  accessedDate: string;
  excerpt: string;
  page: string | null;
  language: string;
  relation: "supports" | "partially_supports" | "contradicts" | "context";
  isPrimaryOfficialSource: boolean;
  addedBy: string;
  createdAt: string;
  isDemo: boolean;
}

export interface WorkspaceProposalRecord {
  id: string;
  pledgeId: string;
  fromStatus: PublicStatus;
  toStatus: PublicStatus;
  rationaleEn: string;
  rationaleUr: string;
  evidenceIds: string[];
  proposedBy: string;
  proposedAt: string;
  state: "pending" | "approved" | "rejected" | "changes_requested";
  isCorrection: boolean;
  correctionNotePublic: string | null;
  isDemo: boolean;
}

export interface WorkspaceStatusChangeRecord {
  id: string;
  pledgeId: string;
  proposalId: string | null;
  fromStatus: PublicStatus;
  toStatus: PublicStatus;
  rationaleEn: string;
  rationaleUr: string;
  evidenceIds: string[];
  proposedBy: string;
  proposedAt: string;
  reviewedBy: string;
  reviewedAt: string;
  decision: "approved" | "rejected" | "changes_requested";
  reviewNotes: string | null;
  isCorrection: boolean;
  correctionNotePublic: string | null;
  isDemo: boolean;
}

export interface WorkspacePledgeRecord {
  id: string;
  code: string;
  manifestoId: string;
  page: string;
  quoteOriginal: string;
  quoteLanguage: "en" | "ur";
  summaryEn: string;
  summaryUr: string;
  governmentId: string;
  trackingScope: "in_scope" | "out_of_scope_not_in_power" | "future_phase";
  sectorId: string;
  subsector: string | null;
  tags: string[];
  priorityGroup: boolean;
  measurable: boolean;
  vaguenessNoteEn: string | null;
  vaguenessNoteUr: string | null;
  deadlineText: string | null;
  budgetStatedAmount: string | null;
  budgetStatedCurrency: string | null;
  publicStatus: PublicStatus;
  workflowStage: WorkflowStage;
  claimedBy: string | null;
  lastReviewedAt: string | null;
  extractionMethod: "human" | "ai_assisted";
  extractionConfidence: number | null;
  isDemo: boolean;
  createdBy: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface WorkspaceRecusalRecord {
  id: string;
  pledgeId: string;
  userId: string;
  reason: string;
  createdAt: string;
}

export interface WorkspaceSubmissionRecord {
  id: string;
  pledgeId: string | null;
  pledgeCode?: string | null;
  message: string;
  url: string | null;
  submitterName: string | null;
  triageStatus: "new" | "reviewing" | "promoted_to_evidence" | "dismissed";
  linkedEvidenceId: string | null;
  createdAt: string;
}

export interface WorkspaceDigestRecord {
  id: string;
  periodStart: string;
  periodEnd: string;
  titleEn: string;
  titleUr: string;
  bodyEn: string;
  bodyUr: string;
  statusChangeIds: string[];
  createdBy: string | null;
  createdAt: string;
}

export interface WorkspaceAuditRecord {
  id: string;
  actorId: string | null;
  actorRole: string;
  action: string;
  entityType: string;
  entityId: string;
  reason: string | null;
  metadata: Record<string, unknown>;
  createdAt: string;
}

export interface WorkspaceManifestoRecord {
  id: string;
  partyId: string;
  electionYear: number;
  titleEn: string;
  titleUr: string;
  language: string;
  officialSourceUrl: string | null;
  archivedUrl: string | null;
  fileKey: string | null;
  pageCount: number | null;
  createdAt: string;
}

export interface WorkspaceSettingsMap {
  launch_enabled: { enabled: boolean };
  funder_ack_enabled: { enabled: boolean; text_en: string; text_ur: string };
  numeral_style: { style: "western" | "urdu_eastern" };
  whatsapp_channel_url: { url: string };
  status_rules: StatusRuleConfig;
  methodology_content: Record<string, unknown>;
}

interface LocalWorkspaceDbSnapshot {
  users: WorkspaceUserRecord[];
  manifestos: WorkspaceManifestoRecord[];
  pledges: WorkspacePledgeRecord[];
  evidence: WorkspaceEvidenceRecord[];
  proposals: WorkspaceProposalRecord[];
  statusChanges: WorkspaceStatusChangeRecord[];
  recusals: WorkspaceRecusalRecord[];
  submissions: WorkspaceSubmissionRecord[];
  digests: WorkspaceDigestRecord[];
  auditLogs: WorkspaceAuditRecord[];
  settings: WorkspaceSettingsMap;
}

function getLocalDbPath(): string {
  const custom = process.env.WORKSPACE_DATA_FILE?.trim();
  if (custom) return path.resolve(custom);
  return path.resolve(process.cwd(), ".data", "workspace-db.json");
}

function buildInitialUsers(): WorkspaceUserRecord[] {
  const now = new Date().toISOString();
  return [
    {
      id: "11111111-1111-4111-8111-111111111101",
      email: "admin@manshoor.pk",
      roles: ["admin", "editor"],
      fullName: "Admin Coordinator (Enlight Lab)",
      displayName: "Admin Coordinator",
      attributionPreference: "team_only",
      hideIdentityOverride: false,
      affiliation: "The Enlight Lab",
      gender: "woman",
      totpSecretEnc: null,
      totpEnabled: false,
      active: true,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: "11111111-1111-4111-8111-111111111102",
      email: "editor@manshoor.pk",
      roles: ["editor"],
      fullName: "Managing Editor",
      displayName: "Managing Editor",
      attributionPreference: "team_only",
      hideIdentityOverride: false,
      affiliation: "The Enlight Lab",
      gender: "man",
      totpSecretEnc: null,
      totpEnabled: false,
      active: true,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: "11111111-1111-4111-8111-111111111103",
      email: "researcher@manshoor.pk",
      roles: ["research_consultant"],
      fullName: "Amina Yousafzai",
      displayName: "Amina Y.",
      attributionPreference: "first_name",
      hideIdentityOverride: false,
      affiliation: "Peshawar Research Desk",
      gender: "woman",
      totpSecretEnc: null,
      totpEnabled: false,
      active: true,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: "11111111-1111-4111-8111-111111111104",
      email: "innovator@manshoor.pk",
      roles: ["civic_innovator"],
      fullName: "Sana Afridi",
      displayName: "Civic Innovator #04",
      attributionPreference: "initials",
      hideIdentityOverride: true, // Protected contributor default example
      affiliation: "Civic Innovators KP",
      gender: "woman",
      totpSecretEnc: null,
      totpEnabled: false,
      active: true,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: "11111111-1111-4111-8111-111111111105",
      email: "journalist1@manshoor.pk",
      roles: ["journalist"],
      fullName: "Tariq Khattak",
      displayName: "Tariq K.",
      attributionPreference: "initials",
      hideIdentityOverride: false,
      affiliation: "Independent Desk",
      gender: "man",
      totpSecretEnc: null,
      totpEnabled: false,
      active: true,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: "11111111-1111-4111-8111-111111111106",
      email: "journalist2@manshoor.pk",
      roles: ["journalist"],
      fullName: "Hira Bangash",
      displayName: "Hira B.",
      attributionPreference: "first_name",
      hideIdentityOverride: false,
      affiliation: "Independent Desk",
      gender: "woman",
      totpSecretEnc: null,
      totpEnabled: false,
      active: true,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: "11111111-1111-4111-8111-111111111107",
      email: "cso@manshoor.pk",
      roles: ["cso_partner"],
      fullName: "KP Inclusion Coalition",
      displayName: "CSO Partner",
      attributionPreference: "team_only",
      hideIdentityOverride: false,
      affiliation: "Civil Society Partner",
      gender: "prefer_not_to_say",
      totpSecretEnc: null,
      totpEnabled: false,
      active: true,
      createdAt: now,
      updatedAt: now,
    },
  ];
}

function createInitialSnapshot(): LocalWorkspaceDbSnapshot {
  const now = new Date().toISOString();
  const users = buildInitialUsers();
  const researcherId = users[2].id;
  const innovatorId = users[3].id;
  const journalistId = users[4].id;

  const combined = [...PMLN_2024_EXTRACTED_PLEDGES, ...DEMO_PREVIEW_PLEDGES];
  const pledges: WorkspacePledgeRecord[] = [];
  const evidence: WorkspaceEvidenceRecord[] = [];
  const proposals: WorkspaceProposalRecord[] = [];
  const statusChanges: WorkspaceStatusChangeRecord[] = [];

  for (const item of combined) {
    const pledgeUuid = randomUUID();
    const isDemo = Boolean(item.isDemo);
    const stage: WorkflowStage =
      item.publicStatus !== "unverified"
        ? "approved"
        : item.code === "MNS-FED-0001"
          ? "claimed"
          : "extracted";

    pledges.push({
      id: pledgeUuid,
      code: item.code,
      manifestoId: item.manifestoId,
      page: item.page,
      quoteOriginal: item.quoteOriginal,
      quoteLanguage: item.quoteLanguage,
      summaryEn: item.summaryEn,
      summaryUr: item.summaryUr,
      governmentId: item.governmentId,
      trackingScope: item.trackingScope,
      sectorId: item.sectorId,
      subsector: null,
      tags: item.tags,
      priorityGroup: item.priorityGroup,
      measurable: item.measurable,
      vaguenessNoteEn: item.vaguenessNoteEn ?? null,
      vaguenessNoteUr: item.vaguenessNoteUr ?? null,
      deadlineText: item.deadlineText,
      budgetStatedAmount: item.budgetStated ?? null,
      budgetStatedCurrency: item.budgetStated ? "PKR" : null,
      publicStatus: item.publicStatus,
      workflowStage: stage,
      claimedBy: stage === "claimed" ? innovatorId : null,
      lastReviewedAt: item.lastReviewedAt,
      extractionMethod: "human",
      extractionConfidence: 1,
      isDemo,
      createdBy: researcherId,
      createdAt: now,
      updatedAt: now,
    });

    const evIds: string[] = [];
    for (const ev of item.evidence) {
      const evId = randomUUID();
      evIds.push(evId);
      const mappedRelation: WorkspaceEvidenceRecord["relation"] =
        ev.relation === "supports_progress"
          ? "supports"
          : ev.relation === "contradicts_progress"
            ? "contradicts"
            : "context";
      evidence.push({
        id: evId,
        pledgeId: pledgeUuid,
        sourceType: ev.sourceType,
        title: ev.title,
        url: ev.url ?? null,
        archivedUrl: ev.archivedUrl ?? null,
        fileKey: null,
        publisher: ev.publisher,
        publishedDate: ev.publishedDate ?? null,
        accessedDate: ev.accessedDate ?? ev.publishedDate ?? "2026-10-05",
        excerpt: ev.excerpt,
        page: ev.page ?? null,
        language: ev.language ?? "en",
        relation: mappedRelation,
        isPrimaryOfficialSource: ev.isPrimaryOfficialSource,
        addedBy: innovatorId,
        createdAt: now,
        isDemo,
      });
    }

    const firstChange = item.statusChanges[0];
    if (item.publicStatus !== "unverified" && evIds.length > 0) {
      const propId = randomUUID();
      const reviewedAt = firstChange?.reviewedAt ?? item.lastReviewedAt ?? now;
      proposals.push({
        id: propId,
        pledgeId: pledgeUuid,
        fromStatus: "unverified",
        toStatus: item.publicStatus,
        rationaleEn: firstChange?.rationaleEn ?? "Initial verified review.",
        rationaleUr: firstChange?.rationaleUr ?? "ابتدائی مصدقہ جائزہ۔",
        evidenceIds: evIds,
        proposedBy: innovatorId,
        proposedAt: reviewedAt,
        state: "approved",
        isCorrection: Boolean(firstChange?.isCorrection),
        correctionNotePublic: firstChange?.correctionNotePublic ?? null,
        isDemo,
      });
      statusChanges.push({
        id: randomUUID(),
        pledgeId: pledgeUuid,
        proposalId: propId,
        fromStatus: "unverified",
        toStatus: item.publicStatus,
        rationaleEn: firstChange?.rationaleEn ?? "Initial verified review.",
        rationaleUr: firstChange?.rationaleUr ?? "ابتدائی مصدقہ جائزہ۔",
        evidenceIds: evIds,
        proposedBy: innovatorId,
        proposedAt: reviewedAt,
        reviewedBy: journalistId,
        reviewedAt,
        decision: "approved",
        reviewNotes: "Approved under two-tier verification.",
        isCorrection: Boolean(firstChange?.isCorrection),
        correctionNotePublic: firstChange?.correctionNotePublic ?? null,
        isDemo,
      });
    }
  }

  // Add one pending proposal on MNS-FED-0002 so the Journalist review queue is immediately testable!
  const fed02 = pledges.find((p) => p.code === "MNS-FED-0002");
  if (fed02) {
    const sampleEvId = randomUUID();
    evidence.push({
      id: sampleEvId,
      pledgeId: fed02.id,
      sourceType: "official_website",
      title: "[WORKSPACE SAMPLE] Ministry of Finance Inflation & GDP Bulletin FY2025-26",
      url: "https://finance.gov.pk/",
      archivedUrl: null,
      fileKey: null,
      publisher: "Finance Division, Government of Pakistan",
      publishedDate: "2026-09-15",
      accessedDate: "2026-10-05",
      excerpt: "Multi-year CPI inflation and fiscal consolidation trajectory benchmark.",
      page: "12",
      language: "en",
      relation: "partially_supports",
      isPrimaryOfficialSource: true,
      addedBy: innovatorId,
      createdAt: now,
      isDemo: true,
    });
    proposals.push({
      id: randomUUID(),
      pledgeId: fed02.id,
      fromStatus: "unverified",
      toStatus: "partially_fulfilled",
      rationaleEn:
        "[WORKSPACE SAMPLE] FY2025-26 budget documents show interim fiscal adjustment steps, while the 2029 target horizon remains open.",
      rationaleUr:
        "[ورک اسپیس نمونہ] مالی سال 26-2025 کے بجٹ میں عبوری مالیاتی اقدامات درج ہیں، تاہم 2029 کی حتمی مدت ابھی باقی ہے۔",
      evidenceIds: [sampleEvId],
      proposedBy: innovatorId,
      proposedAt: now,
      state: "pending",
      isCorrection: false,
      correctionNotePublic: null,
      isDemo: true,
    });
    fed02.workflowStage = "proposed";
    fed02.claimedBy = innovatorId;
  }

  const defaultSettingsMap = Object.fromEntries(
    DEFAULT_SETTINGS.map((s) => [s.key, structuredClone(s.value)])
  ) as unknown as WorkspaceSettingsMap;

  const auditLogs: WorkspaceAuditRecord[] = [
    {
      id: randomUUID(),
      actorId: users[0].id,
      actorRole: "admin",
      action: "workspace.seeded",
      entityType: "system",
      entityId: "manshoor",
      reason: "Initial Phase 3 workspace initialization with 28 extracted PML-N pledges and sample review queue.",
      metadata: { pledgeCount: pledges.length },
      createdAt: now,
    },
  ];

  const submissions: WorkspaceSubmissionRecord[] = [
    {
      id: randomUUID(),
      pledgeId: fed02?.id ?? null,
      pledgeCode: fed02?.code ?? "MNS-FED-0002",
      message: "Citizen tip referencing State Bank Monetary Policy statement for Oct 2026.",
      url: "https://www.sbp.org.pk/",
      submitterName: "Anonymous Citizen",
      triageStatus: "new",
      linkedEvidenceId: null,
      createdAt: now,
    },
  ];

  return {
    users,
    manifestos: SEED_MANIFESTOS.map((m) => ({
      ...m,
      createdAt: now,
    })),
    pledges,
    evidence,
    proposals,
    statusChanges,
    recusals: [],
    submissions,
    digests: [],
    auditLogs,
    settings: defaultSettingsMap,
  };
}

let writeQueue = Promise.resolve();

async function loadLocalSnapshot(): Promise<LocalWorkspaceDbSnapshot> {
  const filePath = getLocalDbPath();
  try {
    const raw = await fs.readFile(filePath, "utf8");
    return JSON.parse(raw) as LocalWorkspaceDbSnapshot;
  } catch {
    const initial = createInitialSnapshot();
    await fs.mkdir(path.dirname(filePath), { recursive: true });
    await fs.writeFile(filePath, JSON.stringify(initial, null, 2), "utf8");
    return initial;
  }
}

async function mutateLocalSnapshot<T>(
  fn: (snap: LocalWorkspaceDbSnapshot) => Promise<T> | T
): Promise<T> {
  const run = writeQueue.then(async () => {
    const snap = await loadLocalSnapshot();
    const result = await fn(snap);
    const filePath = getLocalDbPath();
    await fs.mkdir(path.dirname(filePath), { recursive: true });
    await fs.writeFile(filePath, JSON.stringify(snap, null, 2), "utf8");
    return result;
  });
  writeQueue = run.then(
    () => undefined,
    () => undefined
  );
  return run;
}

function appendAuditEntry(
  snap: LocalWorkspaceDbSnapshot,
  entry: Omit<WorkspaceAuditRecord, "id" | "createdAt">
) {
  snap.auditLogs.unshift({
    id: randomUUID(),
    ...entry,
    createdAt: new Date().toISOString(),
  });
}

function isPostgresConfigured(): boolean {
  return Boolean(process.env.DATABASE_URL?.trim());
}

/**
 * Resolves public attribution name protecting young women & hidden identities first.
 */
export function resolvePublicAttribution(user: Pick<
  WorkspaceUserRecord,
  "fullName" | "displayName" | "attributionPreference" | "hideIdentityOverride"
>): string {
  if (user.hideIdentityOverride || user.attributionPreference === "team_only") {
    return "Manshoor Verification Team";
  }
  if (user.attributionPreference === "full_name") {
    return user.fullName;
  }
  if (user.attributionPreference === "first_name") {
    return user.fullName.split(/\s+/)[0] || user.displayName;
  }
  // initials
  const parts = user.fullName.split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "Manshoor Verifier";
  return parts.map((p) => `${p[0]?.toUpperCase()}.`).join("");
}

/**
 * Strips private fields (TOTP secret & individual gender) from user payloads.
 */
export function toSafeUserView(user: WorkspaceUserRecord) {
  return {
    id: user.id,
    email: user.email,
    roles: user.roles,
    fullName: user.fullName,
    displayName: user.displayName,
    attributionPreference: user.attributionPreference,
    hideIdentityOverride: user.hideIdentityOverride,
    publicAttributionPreview: resolvePublicAttribution(user),
    affiliation: user.affiliation,
    totpEnabled: user.totpEnabled,
    active: user.active,
  };
}

export async function getUserByEmail(email: string): Promise<WorkspaceUserRecord | null> {
  const normalized = email.trim().toLowerCase();
  if (isPostgresConfigured()) {
    const db = getDb();
    const [row] = await db
      .select()
      .from(schema.users)
      .where(eq(schema.users.email, normalized))
      .limit(1);
    if (!row) return null;
    return {
      ...row,
      roles: row.roles as Role[],
      attributionPreference: row.attributionPreference as AttributionPreference,
      gender: (row.gender as WorkspaceUserRecord["gender"]) ?? null,
      createdAt: row.createdAt.toISOString(),
      updatedAt: row.updatedAt.toISOString(),
    };
  }
  const snap = await loadLocalSnapshot();
  return snap.users.find((u) => u.email.toLowerCase() === normalized) ?? null;
}

export async function getUserById(id: string): Promise<WorkspaceUserRecord | null> {
  if (isPostgresConfigured()) {
    const db = getDb();
    const [row] = await db
      .select()
      .from(schema.users)
      .where(eq(schema.users.id, id))
      .limit(1);
    if (!row) return null;
    return {
      ...row,
      roles: row.roles as Role[],
      attributionPreference: row.attributionPreference as AttributionPreference,
      gender: (row.gender as WorkspaceUserRecord["gender"]) ?? null,
      createdAt: row.createdAt.toISOString(),
      updatedAt: row.updatedAt.toISOString(),
    };
  }
  const snap = await loadLocalSnapshot();
  return snap.users.find((u) => u.id === id) ?? null;
}

export async function listWorkspaceUsers(): Promise<WorkspaceUserRecord[]> {
  if (isPostgresConfigured()) {
    const db = getDb();
    const rows = await db.select().from(schema.users);
    return rows.map((row) => ({
      ...row,
      roles: row.roles as Role[],
      attributionPreference: row.attributionPreference as AttributionPreference,
      gender: (row.gender as WorkspaceUserRecord["gender"]) ?? null,
      createdAt: row.createdAt.toISOString(),
      updatedAt: row.updatedAt.toISOString(),
    }));
  }
  const snap = await loadLocalSnapshot();
  return snap.users;
}

export async function saveUserTotpSecret(params: {
  userId: string;
  totpSecretEnc: string;
  enable: boolean;
}) {
  if (isPostgresConfigured()) {
    const db = getDb();
    await db
      .update(schema.users)
      .set({
        totpSecretEnc: params.totpSecretEnc,
        totpEnabled: params.enable,
        updatedAt: new Date(),
      })
      .where(eq(schema.users.id, params.userId));
    return;
  }
  await mutateLocalSnapshot((snap) => {
    const user = snap.users.find((u) => u.id === params.userId);
    if (!user) throw new Error("User not found.");
    user.totpSecretEnc = params.totpSecretEnc;
    user.totpEnabled = params.enable;
    user.updatedAt = new Date().toISOString();
    if (params.enable) {
      appendAuditEntry(snap, {
        actorId: user.id,
        actorRole: user.roles[0] ?? "staff",
        action: "auth.totp_enabled",
        entityType: "user",
        entityId: user.id,
        reason: "2FA TOTP enrollment verified.",
        metadata: {},
      });
    }
  });
}

export async function getWorkspaceOverview() {
  if (isPostgresConfigured()) {
    const db = getDb();
    const [allPledges, pendingProposals, allSubmissions, allSettings] = await Promise.all([
      db.select().from(schema.pledges),
      db
        .select()
        .from(schema.statusProposals)
        .where(eq(schema.statusProposals.state, "pending")),
      db.select().from(schema.submissions),
      db.select().from(schema.settings),
    ]);
    const launchRow = allSettings.find((s) => s.key === "launch_enabled");
    return {
      totalPledges: allPledges.length,
      realPledges: allPledges.filter((p) => !p.isDemo).length,
      verifiedCount: allPledges.filter((p) => p.publicStatus !== "unverified").length,
      claimedCount: allPledges.filter((p) => p.workflowStage === "claimed").length,
      pendingReviews: pendingProposals.length,
      newSubmissions: allSubmissions.filter((s) => s.triageStatus === "new").length,
      launchEnabled: Boolean((launchRow?.value as { enabled?: boolean } | undefined)?.enabled),
      parties: SEED_PARTIES,
      governments: SEED_GOVERNMENTS,
      sectors: SEED_SECTORS,
    };
  }

  const snap = await loadLocalSnapshot();
  return {
    totalPledges: snap.pledges.length,
    realPledges: snap.pledges.filter((p) => !p.isDemo).length,
    verifiedCount: snap.pledges.filter((p) => p.publicStatus !== "unverified").length,
    claimedCount: snap.pledges.filter((p) => p.workflowStage === "claimed").length,
    pendingReviews: snap.proposals.filter((p) => p.state === "pending").length,
    newSubmissions: snap.submissions.filter((s) => s.triageStatus === "new").length,
    launchEnabled: snap.settings.launch_enabled.enabled,
    parties: SEED_PARTIES,
    governments: SEED_GOVERNMENTS,
    sectors: SEED_SECTORS,
  };
}

export async function listWorkspacePledges(filter?: {
  stage?: string;
  governmentId?: string;
  q?: string;
  claimedBy?: string;
}): Promise<WorkspacePledgeRecord[]> {
  let rows: WorkspacePledgeRecord[];
  if (isPostgresConfigured()) {
    const db = getDb();
    const dbRows = await db.select().from(schema.pledges);
    rows = dbRows.map((r) => ({
      ...r,
      quoteLanguage: r.quoteLanguage as "en" | "ur",
      trackingScope: r.trackingScope as WorkspacePledgeRecord["trackingScope"],
      publicStatus: r.publicStatus as PublicStatus,
      workflowStage: r.workflowStage as WorkflowStage,
      extractionMethod: r.extractionMethod as "human" | "ai_assisted",
      lastReviewedAt: r.lastReviewedAt ? r.lastReviewedAt.toISOString() : null,
      createdAt: r.createdAt.toISOString(),
      updatedAt: r.updatedAt.toISOString(),
    }));
  } else {
    const snap = await loadLocalSnapshot();
    rows = snap.pledges;
  }

  return rows.filter((p) => {
    if (filter?.stage && filter.stage !== "all" && p.workflowStage !== filter.stage) return false;
    if (filter?.governmentId && filter.governmentId !== "all" && p.governmentId !== filter.governmentId)
      return false;
    if (filter?.claimedBy && p.claimedBy !== filter.claimedBy) return false;
    if (filter?.q) {
      const q = filter.q.toLowerCase();
      const hay = `${p.code} ${p.summaryEn} ${p.summaryUr} ${p.quoteOriginal}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
}

export async function getWorkspacePledgeDetail(idOrCode: string) {
  if (isPostgresConfigured()) {
    const db = getDb();
    const allPledges = await db.select().from(schema.pledges);
    const pledge = allPledges.find((p) => p.id === idOrCode || p.code === idOrCode);
    if (!pledge) return null;
    const [evs, props, changes, recs] = await Promise.all([
      db.select().from(schema.evidence).where(eq(schema.evidence.pledgeId, pledge.id)),
      db.select().from(schema.statusProposals).where(eq(schema.statusProposals.pledgeId, pledge.id)),
      db.select().from(schema.statusChanges).where(eq(schema.statusChanges.pledgeId, pledge.id)),
      db.select().from(schema.pledgeRecusals).where(eq(schema.pledgeRecusals.pledgeId, pledge.id)),
    ]);
    return {
      pledge: {
        ...pledge,
        quoteLanguage: pledge.quoteLanguage as "en" | "ur",
        trackingScope: pledge.trackingScope as WorkspacePledgeRecord["trackingScope"],
        publicStatus: pledge.publicStatus as PublicStatus,
        workflowStage: pledge.workflowStage as WorkflowStage,
        extractionMethod: pledge.extractionMethod as "human" | "ai_assisted",
        lastReviewedAt: pledge.lastReviewedAt ? pledge.lastReviewedAt.toISOString() : null,
        createdAt: pledge.createdAt.toISOString(),
        updatedAt: pledge.updatedAt.toISOString(),
      },
      evidence: evs.map((e) => ({
        ...e,
        relation: e.relation as WorkspaceEvidenceRecord["relation"],
        createdAt: e.createdAt.toISOString(),
      })),
      proposals: props.map((pr) => ({
        ...pr,
        fromStatus: pr.fromStatus as PublicStatus,
        toStatus: pr.toStatus as PublicStatus,
        state: pr.state as WorkspaceProposalRecord["state"],
        proposedAt: pr.proposedAt.toISOString(),
      })),
      statusChanges: changes.map((c) => ({
        ...c,
        fromStatus: c.fromStatus as PublicStatus,
        toStatus: c.toStatus as PublicStatus,
        decision: c.decision as WorkspaceStatusChangeRecord["decision"],
        proposedAt: c.proposedAt.toISOString(),
        reviewedAt: c.reviewedAt.toISOString(),
      })),
      recusals: recs.map((r) => ({ ...r, createdAt: r.createdAt.toISOString() })),
      allPledgesForDuplicateCheck: allPledges.map((p) => ({
        id: p.id,
        code: p.code,
        summaryEn: p.summaryEn,
        summaryUr: p.summaryUr,
      })),
    };
  }

  const snap = await loadLocalSnapshot();
  const pledge = snap.pledges.find((p) => p.id === idOrCode || p.code === idOrCode);
  if (!pledge) return null;
  return {
    pledge,
    evidence: snap.evidence.filter((e) => e.pledgeId === pledge.id),
    proposals: snap.proposals.filter((pr) => pr.pledgeId === pledge.id),
    statusChanges: snap.statusChanges.filter((c) => c.pledgeId === pledge.id),
    recusals: snap.recusals.filter((r) => r.pledgeId === pledge.id),
    allPledgesForDuplicateCheck: snap.pledges.map((p) => ({
      id: p.id,
      code: p.code,
      summaryEn: p.summaryEn,
      summaryUr: p.summaryUr,
    })),
  };
}

export async function listPendingProposals() {
  if (isPostgresConfigured()) {
    const db = getDb();
    const [props, allPledges, allUsers, allRecusals] = await Promise.all([
      db.select().from(schema.statusProposals).where(eq(schema.statusProposals.state, "pending")),
      db.select().from(schema.pledges),
      db.select().from(schema.users),
      db.select().from(schema.pledgeRecusals),
    ]);
    return props.map((pr) => {
      const pledge = allPledges.find((p) => p.id === pr.pledgeId);
      const proposer = allUsers.find((u) => u.id === pr.proposedBy);
      return {
        proposal: {
          ...pr,
          fromStatus: pr.fromStatus as PublicStatus,
          toStatus: pr.toStatus as PublicStatus,
          state: pr.state as WorkspaceProposalRecord["state"],
          proposedAt: pr.proposedAt.toISOString(),
        },
        pledgeCode: pledge?.code ?? "",
        pledgeSummaryEn: pledge?.summaryEn ?? "",
        proposerName: proposer ? resolvePublicAttribution({
          ...proposer,
          attributionPreference: proposer.attributionPreference as AttributionPreference,
        }) : "Verifier",
        recusedUserIds: allRecusals.filter((r) => r.pledgeId === pr.pledgeId).map((r) => r.userId),
      };
    });
  }

  const snap = await loadLocalSnapshot();
  return snap.proposals
    .filter((pr) => pr.state === "pending")
    .map((pr) => {
      const pledge = snap.pledges.find((p) => p.id === pr.pledgeId);
      const proposer = snap.users.find((u) => u.id === pr.proposedBy);
      return {
        proposal: pr,
        pledgeCode: pledge?.code ?? "",
        pledgeSummaryEn: pledge?.summaryEn ?? "",
        proposerName: proposer ? resolvePublicAttribution(proposer) : "Verifier",
        recusedUserIds: snap.recusals.filter((r) => r.pledgeId === pr.pledgeId).map((r) => r.userId),
      };
    });
}

export async function updateExtractedPledge(params: {
  actorId: string;
  actorRoles: Role[];
  pledgeId: string;
  patch: {
    page: string;
    quoteOriginal: string;
    summaryEn: string;
    summaryUr: string;
    sectorId: string;
    trackingScope: WorkspacePledgeRecord["trackingScope"];
    measurable: boolean;
    vaguenessNoteEn: string | null;
    vaguenessNoteUr: string | null;
    deadlineText: string | null;
    markChecked?: boolean;
  };
}) {
  if (!canPerformAction(params.actorRoles, "edit_extracted_pledge")) {
    throw new Error("403: Forbidden — requires Research Consultant, Editor, or Admin role.");
  }
  if (params.patch.markChecked && !canPerformAction(params.actorRoles, "check_extraction")) {
    throw new Error("403: Forbidden — only Editor or Admin can mark extraction checked.");
  }
  if (!params.patch.quoteOriginal.trim() || !params.patch.page.trim()) {
    throw new Error("400: Verbatim quote and page citation are required.");
  }

  if (isPostgresConfigured()) {
    const db = getDb();
    await db
      .update(schema.pledges)
      .set({
        page: params.patch.page.trim(),
        quoteOriginal: params.patch.quoteOriginal.trim(),
        summaryEn: params.patch.summaryEn.trim(),
        summaryUr: params.patch.summaryUr.trim(),
        sectorId: params.patch.sectorId,
        trackingScope: params.patch.trackingScope,
        measurable: params.patch.measurable,
        vaguenessNoteEn: params.patch.vaguenessNoteEn,
        vaguenessNoteUr: params.patch.vaguenessNoteUr,
        deadlineText: params.patch.deadlineText,
        workflowStage: params.patch.markChecked ? "checked" : undefined,
        updatedAt: new Date(),
      })
      .where(eq(schema.pledges.id, params.pledgeId));
    await db.insert(schema.auditLogs).values({
      actorId: params.actorId,
      actorRole: params.actorRoles[0] ?? "research_consultant",
      action: params.patch.markChecked ? "pledge.extraction_checked" : "pledge.edited",
      entityType: "pledge",
      entityId: params.pledgeId,
      reason: "Research extraction update (public status remains unchanged).",
      metadata: {},
    });
    return;
  }

  await mutateLocalSnapshot((snap) => {
    const pledge = snap.pledges.find((p) => p.id === params.pledgeId || p.code === params.pledgeId);
    if (!pledge) throw new Error("404: Pledge not found.");
    pledge.page = params.patch.page.trim();
    pledge.quoteOriginal = params.patch.quoteOriginal.trim();
    pledge.summaryEn = params.patch.summaryEn.trim();
    pledge.summaryUr = params.patch.summaryUr.trim();
    pledge.sectorId = params.patch.sectorId;
    pledge.trackingScope = params.patch.trackingScope;
    pledge.measurable = params.patch.measurable;
    pledge.vaguenessNoteEn = params.patch.vaguenessNoteEn;
    pledge.vaguenessNoteUr = params.patch.vaguenessNoteUr;
    pledge.deadlineText = params.patch.deadlineText;
    if (params.patch.markChecked) {
      pledge.workflowStage = "checked";
    }
    pledge.updatedAt = new Date().toISOString();

    appendAuditEntry(snap, {
      actorId: params.actorId,
      actorRole: params.actorRoles[0] ?? "research_consultant",
      action: params.patch.markChecked ? "pledge.extraction_checked" : "pledge.edited",
      entityType: "pledge",
      entityId: pledge.code,
      reason: "Research extraction update (public status remains unchanged).",
      metadata: { sectorId: pledge.sectorId, trackingScope: pledge.trackingScope },
    });
  });
}

export async function claimOrReleasePledge(params: {
  actorId: string;
  actorRoles: Role[];
  pledgeId: string;
  action: "claim" | "release";
}) {
  if (!canPerformAction(params.actorRoles, "claim_pledge")) {
    throw new Error("403: Forbidden — requires Civic Innovator or Editor role.");
  }

  if (isPostgresConfigured()) {
    const db = getDb();
    await db
      .update(schema.pledges)
      .set({
        claimedBy: params.action === "claim" ? params.actorId : null,
        workflowStage: params.action === "claim" ? "claimed" : "published_unverified",
        updatedAt: new Date(),
      })
      .where(eq(schema.pledges.id, params.pledgeId));
    await db.insert(schema.auditLogs).values({
      actorId: params.actorId,
      actorRole: params.actorRoles[0] ?? "civic_innovator",
      action: `pledge.${params.action}`,
      entityType: "pledge",
      entityId: params.pledgeId,
      reason: null,
      metadata: {},
    });
    return;
  }

  await mutateLocalSnapshot((snap) => {
    const pledge = snap.pledges.find((p) => p.id === params.pledgeId || p.code === params.pledgeId);
    if (!pledge) throw new Error("404: Pledge not found.");
    pledge.claimedBy = params.action === "claim" ? params.actorId : null;
    pledge.workflowStage = params.action === "claim" ? "claimed" : "published_unverified";
    pledge.updatedAt = new Date().toISOString();
    appendAuditEntry(snap, {
      actorId: params.actorId,
      actorRole: params.actorRoles[0] ?? "civic_innovator",
      action: `pledge.${params.action}`,
      entityType: "pledge",
      entityId: pledge.code,
      reason: null,
      metadata: {},
    });
  });
}

export async function addAppendOnlyEvidence(params: {
  actorId: string;
  actorRoles: Role[];
  pledgeId: string;
  input: {
    sourceType: string;
    title: string;
    url: string | null;
    archivedUrl: string | null;
    publisher: string;
    publishedDate: string | null;
    accessedDate: string;
    excerpt: string;
    page: string | null;
    language: string;
    relation: WorkspaceEvidenceRecord["relation"];
    isPrimaryOfficialSource: boolean;
  };
}): Promise<WorkspaceEvidenceRecord> {
  if (!canPerformAction(params.actorRoles, "add_evidence")) {
    throw new Error("403: Forbidden — requires Civic Innovator or Editor role.");
  }
  if (!params.input.title.trim() || !params.input.publisher.trim() || !params.input.excerpt.trim()) {
    throw new Error("400: Title, publisher, and excerpt are required for evidence.");
  }

  if (isPostgresConfigured()) {
    const db = getDb();
    const [inserted] = await db
      .insert(schema.evidence)
      .values({
        pledgeId: params.pledgeId,
        sourceType: params.input.sourceType,
        title: params.input.title.trim(),
        url: params.input.url,
        archivedUrl: params.input.archivedUrl,
        publisher: params.input.publisher.trim(),
        publishedDate: params.input.publishedDate || null,
        accessedDate: params.input.accessedDate,
        excerpt: params.input.excerpt.trim(),
        page: params.input.page,
        language: params.input.language,
        relation: params.input.relation,
        isPrimaryOfficialSource: params.input.isPrimaryOfficialSource,
        addedBy: params.actorId,
      })
      .returning();
    await db.insert(schema.auditLogs).values({
      actorId: params.actorId,
      actorRole: params.actorRoles[0] ?? "civic_innovator",
      action: "evidence.added",
      entityType: "evidence",
      entityId: inserted.id,
      reason: params.input.title.trim(),
      metadata: { pledgeId: params.pledgeId, archivedUrl: params.input.archivedUrl },
    });
    return {
      ...inserted,
      relation: inserted.relation as WorkspaceEvidenceRecord["relation"],
      createdAt: inserted.createdAt.toISOString(),
    };
  }

  return mutateLocalSnapshot((snap) => {
    const pledge = snap.pledges.find((p) => p.id === params.pledgeId || p.code === params.pledgeId);
    if (!pledge) throw new Error("404: Pledge not found.");
    const record: WorkspaceEvidenceRecord = {
      id: randomUUID(),
      pledgeId: pledge.id,
      sourceType: params.input.sourceType,
      title: params.input.title.trim(),
      url: params.input.url,
      archivedUrl: params.input.archivedUrl,
      fileKey: null,
      publisher: params.input.publisher.trim(),
      publishedDate: params.input.publishedDate || null,
      accessedDate: params.input.accessedDate,
      excerpt: params.input.excerpt.trim(),
      page: params.input.page,
      language: params.input.language,
      relation: params.input.relation,
      isPrimaryOfficialSource: params.input.isPrimaryOfficialSource,
      addedBy: params.actorId,
      createdAt: new Date().toISOString(),
      isDemo: pledge.isDemo,
    };
    snap.evidence.push(record);
    appendAuditEntry(snap, {
      actorId: params.actorId,
      actorRole: params.actorRoles[0] ?? "civic_innovator",
      action: "evidence.added",
      entityType: "evidence",
      entityId: record.id,
      reason: record.title,
      metadata: { pledgeCode: pledge.code, archivedUrl: record.archivedUrl },
    });
    return record;
  });
}

export async function createStatusProposal(params: {
  actorId: string;
  actorRoles: Role[];
  pledgeId: string;
  toStatus: PublicStatus;
  rationaleEn: string;
  rationaleUr: string;
  evidenceIds: string[];
  isCorrection?: boolean;
  correctionNotePublic?: string | null;
}): Promise<WorkspaceProposalRecord> {
  const isCorrection = Boolean(params.isCorrection);
  if (isCorrection && !canPerformAction(params.actorRoles, "create_correction")) {
    throw new Error("403: Forbidden — only Editor or Admin can create a public correction proposal.");
  }
  if (!isCorrection && !canPerformAction(params.actorRoles, "propose_status")) {
    throw new Error("403: Forbidden — requires Civic Innovator or Editor role to propose status.");
  }
  if (!params.rationaleEn.trim() || !params.rationaleUr.trim()) {
    throw new Error("400: Both English and Urdu rationales are required.");
  }
  if (isCorrection && !params.correctionNotePublic?.trim()) {
    throw new Error("400: Public correction note is required for corrections.");
  }

  if (isPostgresConfigured()) {
    const db = getDb();
    const [pledge] = await db.select().from(schema.pledges).where(eq(schema.pledges.id, params.pledgeId));
    if (!pledge) throw new Error("404: Pledge not found.");
    const citedRows =
      params.evidenceIds.length > 0
        ? await db.select().from(schema.evidence).where(inArray(schema.evidence.id, params.evidenceIds))
        : [];
    const rulesRow = await db.select().from(schema.settings).where(eq(schema.settings.key, "status_rules"));
    const rules = (rulesRow[0]?.value as StatusRuleConfig | undefined) ?? DEFAULT_STATUS_RULES;
    const validation = validateStatusProposal(
      params.toStatus,
      citedRows.map((e) => ({
        id: e.id,
        isPrimaryOfficialSource: e.isPrimaryOfficialSource,
        publishedDate: e.publishedDate,
      })),
      rules,
      isCorrection
    );
    if (!validation.ok) {
      throw new Error(`400: ${validation.errors.join(" ")}`);
    }

    const [inserted] = await db
      .insert(schema.statusProposals)
      .values({
        pledgeId: pledge.id,
        fromStatus: pledge.publicStatus,
        toStatus: params.toStatus,
        rationaleEn: params.rationaleEn.trim(),
        rationaleUr: params.rationaleUr.trim(),
        evidenceIds: params.evidenceIds,
        proposedBy: params.actorId,
        state: "pending",
        isCorrection,
        correctionNotePublic: params.correctionNotePublic?.trim() ?? null,
      })
      .returning();

    await db
      .update(schema.pledges)
      .set({ workflowStage: "proposed", updatedAt: new Date() })
      .where(eq(schema.pledges.id, pledge.id));

    await db.insert(schema.auditLogs).values({
      actorId: params.actorId,
      actorRole: params.actorRoles[0] ?? "civic_innovator",
      action: isCorrection ? "correction.proposed" : "status.proposed",
      entityType: "status_proposal",
      entityId: inserted.id,
      reason: params.toStatus,
      metadata: { pledgeCode: pledge.code, evidenceCount: params.evidenceIds.length },
    });

    return {
      ...inserted,
      fromStatus: inserted.fromStatus as PublicStatus,
      toStatus: inserted.toStatus as PublicStatus,
      state: inserted.state as WorkspaceProposalRecord["state"],
      proposedAt: inserted.proposedAt.toISOString(),
    };
  }

  return mutateLocalSnapshot((snap) => {
    const pledge = snap.pledges.find((p) => p.id === params.pledgeId || p.code === params.pledgeId);
    if (!pledge) throw new Error("404: Pledge not found.");
    const citedRows = snap.evidence.filter(
      (e) => e.pledgeId === pledge.id && params.evidenceIds.includes(e.id)
    );
    const validation = validateStatusProposal(
      params.toStatus,
      citedRows.map((e) => ({
        id: e.id,
        isPrimaryOfficialSource: e.isPrimaryOfficialSource,
        publishedDate: e.publishedDate,
      })),
      snap.settings.status_rules ?? DEFAULT_STATUS_RULES,
      isCorrection
    );
    if (!validation.ok) {
      throw new Error(`400: ${validation.errors.join(" ")}`);
    }

    const prop: WorkspaceProposalRecord = {
      id: randomUUID(),
      pledgeId: pledge.id,
      fromStatus: pledge.publicStatus,
      toStatus: params.toStatus,
      rationaleEn: params.rationaleEn.trim(),
      rationaleUr: params.rationaleUr.trim(),
      evidenceIds: citedRows.map((e) => e.id),
      proposedBy: params.actorId,
      proposedAt: new Date().toISOString(),
      state: "pending",
      isCorrection,
      correctionNotePublic: params.correctionNotePublic?.trim() ?? null,
      isDemo: pledge.isDemo,
    };
    snap.proposals.push(prop);
    pledge.workflowStage = "proposed";
    pledge.updatedAt = new Date().toISOString();
    appendAuditEntry(snap, {
      actorId: params.actorId,
      actorRole: params.actorRoles[0] ?? "civic_innovator",
      action: isCorrection ? "correction.proposed" : "status.proposed",
      entityType: "status_proposal",
      entityId: prop.id,
      reason: params.toStatus,
      metadata: { pledgeCode: pledge.code, evidenceCount: prop.evidenceIds.length },
    });
    return prop;
  });
}

export async function declarePledgeRecusal(params: {
  actorId: string;
  actorRoles: Role[];
  pledgeId: string;
  reason: string;
}) {
  if (!canPerformAction(params.actorRoles, "recuse_self")) {
    throw new Error("403: Forbidden — only Journalists declare conflict-of-interest recusals.");
  }
  if (!params.reason.trim()) {
    throw new Error("400: Recusal reason is required.");
  }

  if (isPostgresConfigured()) {
    const db = getDb();
    await db.insert(schema.pledgeRecusals).values({
      pledgeId: params.pledgeId,
      userId: params.actorId,
      reason: params.reason.trim(),
    });
    await db.insert(schema.auditLogs).values({
      actorId: params.actorId,
      actorRole: "journalist",
      action: "pledge.recusal_declared",
      entityType: "pledge",
      entityId: params.pledgeId,
      reason: params.reason.trim(),
      metadata: {},
    });
    return;
  }

  await mutateLocalSnapshot((snap) => {
    const pledge = snap.pledges.find((p) => p.id === params.pledgeId || p.code === params.pledgeId);
    if (!pledge) throw new Error("404: Pledge not found.");
    snap.recusals.push({
      id: randomUUID(),
      pledgeId: pledge.id,
      userId: params.actorId,
      reason: params.reason.trim(),
      createdAt: new Date().toISOString(),
    });
    appendAuditEntry(snap, {
      actorId: params.actorId,
      actorRole: "journalist",
      action: "pledge.recusal_declared",
      entityType: "pledge",
      entityId: pledge.code,
      reason: params.reason.trim(),
      metadata: {},
    });
  });
}

/**
 * Enforces Two-Tier Verification:
 * - Reviewer MUST have `journalist` role & be active
 * - Reviewer MUST NOT be the proposer (`reviewedBy !== proposedBy`)
 * - Reviewer MUST NOT be recused on this pledge
 * - Evidence threshold MUST pass
 * - Writes an append-only row into `status_changes` (never updating/deleting old decisions)
 */
export async function reviewStatusProposal(params: {
  reviewerId: string;
  reviewerRoles: Role[];
  reviewerActive: boolean;
  proposalId: string;
  decision: "approved" | "rejected" | "changes_requested";
  reviewNotes: string;
}): Promise<WorkspaceStatusChangeRecord> {
  if (isPostgresConfigured()) {
    const db = getDb();
    const [proposal] = await db
      .select()
      .from(schema.statusProposals)
      .where(eq(schema.statusProposals.id, params.proposalId));
    if (!proposal) throw new Error("404: Proposal not found.");
    if (proposal.state !== "pending") throw new Error("409: Proposal has already been finalized.");

    const recusals = await db
      .select()
      .from(schema.pledgeRecusals)
      .where(eq(schema.pledgeRecusals.pledgeId, proposal.pledgeId));

    const gate = canReviewProposal({
      reviewerId: params.reviewerId,
      reviewerRoles: params.reviewerRoles,
      reviewerActive: params.reviewerActive,
      proposerId: proposal.proposedBy,
      recusedUserIds: recusals.map((r) => r.userId),
    });
    if (!gate.ok) {
      throw new Error(`403: ${gate.errors.join(" ")}`);
    }

    const citedRows =
      proposal.evidenceIds.length > 0
        ? await db.select().from(schema.evidence).where(inArray(schema.evidence.id, proposal.evidenceIds))
        : [];
    const rulesRow = await db.select().from(schema.settings).where(eq(schema.settings.key, "status_rules"));
    const rules = (rulesRow[0]?.value as StatusRuleConfig | undefined) ?? DEFAULT_STATUS_RULES;
    const evGate = validateStatusProposal(
      proposal.toStatus as PublicStatus,
      citedRows.map((e) => ({
        id: e.id,
        isPrimaryOfficialSource: e.isPrimaryOfficialSource,
        publishedDate: e.publishedDate,
      })),
      rules,
      proposal.isCorrection
    );
    if (!evGate.ok) {
      throw new Error(`400: ${evGate.errors.join(" ")}`);
    }

    // PostgreSQL SQL trigger `enforce_two_tier_status_change` also checks this at commit time!
    const [change] = await db
      .insert(schema.statusChanges)
      .values({
        pledgeId: proposal.pledgeId,
        proposalId: proposal.id,
        fromStatus: proposal.fromStatus,
        toStatus: proposal.toStatus,
        rationaleEn: proposal.rationaleEn,
        rationaleUr: proposal.rationaleUr,
        evidenceIds: proposal.evidenceIds,
        proposedBy: proposal.proposedBy,
        proposedAt: proposal.proposedAt,
        reviewedBy: params.reviewerId,
        decision: params.decision,
        reviewNotes: params.reviewNotes.trim() || null,
        isCorrection: proposal.isCorrection,
        correctionNotePublic: proposal.correctionNotePublic,
        isDemo: proposal.isDemo,
      })
      .returning();

    await db
      .update(schema.statusProposals)
      .set({ state: params.decision })
      .where(eq(schema.statusProposals.id, proposal.id));

    if (params.decision === "approved") {
      await db
        .update(schema.pledges)
        .set({
          publicStatus: proposal.toStatus,
          workflowStage: "approved",
          lastReviewedAt: new Date(),
          updatedAt: new Date(),
        })
        .where(eq(schema.pledges.id, proposal.pledgeId));
    } else {
      await db
        .update(schema.pledges)
        .set({ workflowStage: "claimed", updatedAt: new Date() })
        .where(eq(schema.pledges.id, proposal.pledgeId));
    }

    await db.insert(schema.auditLogs).values({
      actorId: params.reviewerId,
      actorRole: "journalist",
      action: `status.${params.decision}`,
      entityType: "status_change",
      entityId: change.id,
      reason: params.reviewNotes.trim() || null,
      metadata: { pledgeId: proposal.pledgeId, toStatus: proposal.toStatus },
    });

    return {
      ...change,
      fromStatus: change.fromStatus as PublicStatus,
      toStatus: change.toStatus as PublicStatus,
      decision: change.decision as WorkspaceStatusChangeRecord["decision"],
      proposedAt: change.proposedAt.toISOString(),
      reviewedAt: change.reviewedAt.toISOString(),
    };
  }

  return mutateLocalSnapshot((snap) => {
    const proposal = snap.proposals.find((pr) => pr.id === params.proposalId);
    if (!proposal) throw new Error("404: Proposal not found.");
    if (proposal.state !== "pending") throw new Error("409: Proposal has already been finalized.");

    const recusedIds = snap.recusals
      .filter((r) => r.pledgeId === proposal.pledgeId)
      .map((r) => r.userId);
    const gate = canReviewProposal({
      reviewerId: params.reviewerId,
      reviewerRoles: params.reviewerRoles,
      reviewerActive: params.reviewerActive,
      proposerId: proposal.proposedBy,
      recusedUserIds: recusedIds,
    });
    if (!gate.ok) {
      throw new Error(`403: ${gate.errors.join(" ")}`);
    }

    const pledge = snap.pledges.find((p) => p.id === proposal.pledgeId);
    if (!pledge) throw new Error("404: Pledge not found.");
    const citedRows = snap.evidence.filter(
      (e) => e.pledgeId === proposal.pledgeId && proposal.evidenceIds.includes(e.id)
    );
    const evGate = validateStatusProposal(
      proposal.toStatus,
      citedRows.map((e) => ({
        id: e.id,
        isPrimaryOfficialSource: e.isPrimaryOfficialSource,
        publishedDate: e.publishedDate,
      })),
      snap.settings.status_rules ?? DEFAULT_STATUS_RULES,
      proposal.isCorrection
    );
    if (!evGate.ok) {
      throw new Error(`400: ${evGate.errors.join(" ")}`);
    }

    const now = new Date().toISOString();
    const change: WorkspaceStatusChangeRecord = {
      id: randomUUID(),
      pledgeId: proposal.pledgeId,
      proposalId: proposal.id,
      fromStatus: proposal.fromStatus,
      toStatus: proposal.toStatus,
      rationaleEn: proposal.rationaleEn,
      rationaleUr: proposal.rationaleUr,
      evidenceIds: proposal.evidenceIds,
      proposedBy: proposal.proposedBy,
      proposedAt: proposal.proposedAt,
      reviewedBy: params.reviewerId,
      reviewedAt: now,
      decision: params.decision,
      reviewNotes: params.reviewNotes.trim() || null,
      isCorrection: proposal.isCorrection,
      correctionNotePublic: proposal.correctionNotePublic,
      isDemo: proposal.isDemo,
    };

    snap.statusChanges.push(change);
    proposal.state = params.decision;
    if (params.decision === "approved") {
      pledge.publicStatus = proposal.toStatus;
      pledge.workflowStage = "approved";
      pledge.lastReviewedAt = now;
    } else {
      pledge.workflowStage = "claimed";
    }
    pledge.updatedAt = now;

    appendAuditEntry(snap, {
      actorId: params.reviewerId,
      actorRole: "journalist",
      action: `status.${params.decision}`,
      entityType: "status_change",
      entityId: change.id,
      reason: params.reviewNotes.trim() || null,
      metadata: { pledgeCode: pledge.code, toStatus: proposal.toStatus },
    });

    return change;
  });
}

export async function createPublicSubmission(input: {
  pledgeCode?: string | null;
  url?: string | null;
  message: string;
  submitterName?: string | null;
  submitterContact?: string | null;
  consentFlag?: boolean;
}): Promise<WorkspaceSubmissionRecord> {
  if (!input.message.trim() || input.message.trim().length < 5) {
    throw new Error("400: Please provide meaningful details (at least 5 characters).");
  }
  const normalizedCode = input.pledgeCode?.trim().toUpperCase() || null;

  if (isPostgresConfigured()) {
    const db = getDb();
    let pledgeId: string | null = null;
    if (normalizedCode) {
      const [found] = await db
        .select({ id: schema.pledges.id })
        .from(schema.pledges)
        .where(eq(schema.pledges.code, normalizedCode))
        .limit(1);
      pledgeId = found?.id ?? null;
    }
    const [inserted] = await db
      .insert(schema.submissions)
      .values({
        pledgeId,
        message: input.message.trim(),
        url: input.url?.trim() || null,
        submitterName: input.submitterName?.trim() || null,
        submitterContact: input.submitterContact?.trim() || null,
        consentFlag: Boolean(input.consentFlag),
        triageStatus: "new",
      })
      .returning();
    await db.insert(schema.auditLogs).values({
      actorId: null,
      actorRole: "public_citizen",
      action: "submission.received",
      entityType: "submission",
      entityId: inserted.id,
      reason: normalizedCode ? `Tip for ${normalizedCode}` : "General tip",
      metadata: {},
    });
    return {
      ...inserted,
      pledgeCode: normalizedCode,
      triageStatus: inserted.triageStatus as WorkspaceSubmissionRecord["triageStatus"],
      createdAt: inserted.createdAt.toISOString(),
    };
  }

  return mutateLocalSnapshot((snap) => {
    const matched = normalizedCode
      ? snap.pledges.find((p) => p.code.toUpperCase() === normalizedCode)
      : undefined;
    const record: WorkspaceSubmissionRecord = {
      id: randomUUID(),
      pledgeId: matched?.id ?? null,
      pledgeCode: matched?.code ?? normalizedCode,
      message: input.message.trim(),
      url: input.url?.trim() || null,
      submitterName: input.submitterName?.trim() || null,
      triageStatus: "new",
      linkedEvidenceId: null,
      createdAt: new Date().toISOString(),
    };
    snap.submissions.unshift(record);
    appendAuditEntry(snap, {
      actorId: null,
      actorRole: "public_citizen",
      action: "submission.received",
      entityType: "submission",
      entityId: record.id,
      reason: record.pledgeCode ? `Tip for ${record.pledgeCode}` : "General tip",
      metadata: {},
    });
    return record;
  });
}

export async function listSubmissions(): Promise<WorkspaceSubmissionRecord[]> {
  if (isPostgresConfigured()) {
    const db = getDb();
    const [subs, allPledges] = await Promise.all([
      db.select().from(schema.submissions).orderBy(desc(schema.submissions.createdAt)),
      db.select().from(schema.pledges),
    ]);
    return subs.map((s) => ({
      ...s,
      pledgeCode: allPledges.find((p) => p.id === s.pledgeId)?.code ?? null,
      triageStatus: s.triageStatus as WorkspaceSubmissionRecord["triageStatus"],
      createdAt: s.createdAt.toISOString(),
    }));
  }
  const snap = await loadLocalSnapshot();
  return snap.submissions;
}

export async function triageSubmission(params: {
  actorId: string;
  actorRoles: Role[];
  submissionId: string;
  triageStatus: WorkspaceSubmissionRecord["triageStatus"];
}) {
  if (!canPerformAction(params.actorRoles, "claim_pledge")) {
    throw new Error("403: Forbidden — requires Civic Innovator or Editor role.");
  }
  if (isPostgresConfigured()) {
    const db = getDb();
    await db
      .update(schema.submissions)
      .set({ triageStatus: params.triageStatus })
      .where(eq(schema.submissions.id, params.submissionId));
    await db.insert(schema.auditLogs).values({
      actorId: params.actorId,
      actorRole: params.actorRoles[0] ?? "editor",
      action: "submission.triaged",
      entityType: "submission",
      entityId: params.submissionId,
      reason: params.triageStatus,
      metadata: {},
    });
    return;
  }

  await mutateLocalSnapshot((snap) => {
    const sub = snap.submissions.find((s) => s.id === params.submissionId);
    if (!sub) throw new Error("404: Submission not found.");
    sub.triageStatus = params.triageStatus;
    appendAuditEntry(snap, {
      actorId: params.actorId,
      actorRole: params.actorRoles[0] ?? "editor",
      action: "submission.triaged",
      entityType: "submission",
      entityId: sub.id,
      reason: params.triageStatus,
      metadata: {},
    });
  });
}

export async function listDigestsAndRecentChanges() {
  if (isPostgresConfigured()) {
    const db = getDb();
    const [allDigests, changes, allPledges] = await Promise.all([
      db.select().from(schema.digests).orderBy(desc(schema.digests.createdAt)),
      db.select().from(schema.statusChanges).orderBy(desc(schema.statusChanges.reviewedAt)),
      db.select().from(schema.pledges),
    ]);
    return {
      digests: allDigests.map((d) => ({ ...d, createdAt: d.createdAt.toISOString() })),
      recentChanges: changes.map((c) => ({
        ...c,
        pledgeCode: allPledges.find((p) => p.id === c.pledgeId)?.code ?? "",
        summaryEn: allPledges.find((p) => p.id === c.pledgeId)?.summaryEn ?? "",
        summaryUr: allPledges.find((p) => p.id === c.pledgeId)?.summaryUr ?? "",
        fromStatus: c.fromStatus as PublicStatus,
        toStatus: c.toStatus as PublicStatus,
        decision: c.decision as WorkspaceStatusChangeRecord["decision"],
        proposedAt: c.proposedAt.toISOString(),
        reviewedAt: c.reviewedAt.toISOString(),
      })),
    };
  }

  const snap = await loadLocalSnapshot();
  return {
    digests: snap.digests,
    recentChanges: [...snap.statusChanges]
      .sort((a, b) => b.reviewedAt.localeCompare(a.reviewedAt))
      .map((c) => {
        const p = snap.pledges.find((pl) => pl.id === c.pledgeId);
        return {
          ...c,
          pledgeCode: p?.code ?? "",
          summaryEn: p?.summaryEn ?? "",
          summaryUr: p?.summaryUr ?? "",
        };
      }),
  };
}

export async function createDigestRecord(params: {
  actorId: string;
  actorRoles: Role[];
  periodStart: string;
  periodEnd: string;
  titleEn: string;
  titleUr: string;
  bodyEn: string;
  bodyUr: string;
  statusChangeIds: string[];
}) {
  if (!canPerformAction(params.actorRoles, "manage_settings")) {
    throw new Error("403: Forbidden — requires Editor or Admin role.");
  }
  if (isPostgresConfigured()) {
    const db = getDb();
    const [row] = await db
      .insert(schema.digests)
      .values({
        periodStart: params.periodStart,
        periodEnd: params.periodEnd,
        titleEn: params.titleEn.trim(),
        titleUr: params.titleUr.trim(),
        bodyEn: params.bodyEn.trim(),
        bodyUr: params.bodyUr.trim(),
        statusChangeIds: params.statusChangeIds,
        createdBy: params.actorId,
      })
      .returning();
    return { ...row, createdAt: row.createdAt.toISOString() };
  }

  return mutateLocalSnapshot((snap) => {
    const row: WorkspaceDigestRecord = {
      id: randomUUID(),
      periodStart: params.periodStart,
      periodEnd: params.periodEnd,
      titleEn: params.titleEn.trim(),
      titleUr: params.titleUr.trim(),
      bodyEn: params.bodyEn.trim(),
      bodyUr: params.bodyUr.trim(),
      statusChangeIds: params.statusChangeIds,
      createdBy: params.actorId,
      createdAt: new Date().toISOString(),
    };
    snap.digests.unshift(row);
    appendAuditEntry(snap, {
      actorId: params.actorId,
      actorRole: params.actorRoles[0] ?? "editor",
      action: "digest.created",
      entityType: "digest",
      entityId: row.id,
      reason: row.titleEn,
      metadata: { count: row.statusChangeIds.length },
    });
    return row;
  });
}

export async function updateUserByAdmin(params: {
  actorId: string;
  actorRoles: Role[];
  targetUserId: string;
  patch: {
    roles?: Role[];
    attributionPreference?: AttributionPreference;
    hideIdentityOverride?: boolean;
    active?: boolean;
  };
}) {
  if (!canPerformAction(params.actorRoles, "manage_users")) {
    throw new Error("403: Forbidden — Admin role required.");
  }
  if (isPostgresConfigured()) {
    const db = getDb();
    await db
      .update(schema.users)
      .set({
        roles: params.patch.roles,
        attributionPreference: params.patch.attributionPreference,
        hideIdentityOverride: params.patch.hideIdentityOverride,
        active: params.patch.active,
        updatedAt: new Date(),
      })
      .where(eq(schema.users.id, params.targetUserId));
    await db.insert(schema.auditLogs).values({
      actorId: params.actorId,
      actorRole: "admin",
      action:
        params.patch.hideIdentityOverride !== undefined
          ? "user.safety_identity_override"
          : "user.updated",
      entityType: "user",
      entityId: params.targetUserId,
      reason: "Admin user/safety policy update",
      metadata: params.patch,
    });
    return;
  }

  await mutateLocalSnapshot((snap) => {
    const user = snap.users.find((u) => u.id === params.targetUserId);
    if (!user) throw new Error("404: User not found.");
    if (params.patch.roles) user.roles = params.patch.roles;
    if (params.patch.attributionPreference) {
      user.attributionPreference = params.patch.attributionPreference;
    }
    if (params.patch.hideIdentityOverride !== undefined) {
      user.hideIdentityOverride = params.patch.hideIdentityOverride;
    }
    if (params.patch.active !== undefined) {
      user.active = params.patch.active;
    }
    user.updatedAt = new Date().toISOString();
    appendAuditEntry(snap, {
      actorId: params.actorId,
      actorRole: "admin",
      action:
        params.patch.hideIdentityOverride !== undefined
          ? "user.safety_identity_override"
          : "user.updated",
      entityType: "user",
      entityId: user.id,
      reason: "Admin user/safety policy update",
      metadata: params.patch,
    });
  });
}

export async function getWorkspaceSettings(): Promise<WorkspaceSettingsMap> {
  if (isPostgresConfigured()) {
    const db = getDb();
    const rows = await db.select().from(schema.settings);
    const map = Object.fromEntries(
      DEFAULT_SETTINGS.map((s) => [s.key, structuredClone(s.value)])
    ) as unknown as WorkspaceSettingsMap;
    for (const r of rows) {
      if (r.key in map) {
        (map as unknown as Record<string, unknown>)[r.key] = r.value;
      }
    }
    return map;
  }
  const snap = await loadLocalSnapshot();
  return snap.settings;
}

export async function updateWorkspaceSetting<K extends keyof WorkspaceSettingsMap>(params: {
  actorId: string;
  actorRoles: Role[];
  key: K;
  value: WorkspaceSettingsMap[K];
}) {
  if (!canPerformAction(params.actorRoles, "manage_settings")) {
    throw new Error("403: Forbidden — Editor or Admin role required.");
  }
  if (isPostgresConfigured()) {
    const db = getDb();
    await db
      .insert(schema.settings)
      .values({ key: params.key, value: params.value, updatedBy: params.actorId })
      .onConflictDoUpdate({
        target: schema.settings.key,
        set: { value: params.value, updatedBy: params.actorId, updatedAt: new Date() },
      });
    await db.insert(schema.auditLogs).values({
      actorId: params.actorId,
      actorRole: params.actorRoles[0] ?? "editor",
      action: "settings.updated",
      entityType: "settings",
      entityId: params.key,
      reason: `Updated ${params.key}`,
      metadata: {},
    });
    return;
  }

  await mutateLocalSnapshot((snap) => {
    snap.settings[params.key] = params.value;
    appendAuditEntry(snap, {
      actorId: params.actorId,
      actorRole: params.actorRoles[0] ?? "editor",
      action: "settings.updated",
      entityType: "settings",
      entityId: params.key,
      reason: `Updated ${params.key}`,
      metadata: {},
    });
  });
}

export async function listManifestos(): Promise<WorkspaceManifestoRecord[]> {
  if (isPostgresConfigured()) {
    const db = getDb();
    const rows = await db.select().from(schema.manifestos);
    return rows.map((r) => ({ ...r, createdAt: r.createdAt.toISOString() }));
  }
  const snap = await loadLocalSnapshot();
  return snap.manifestos;
}

export async function registerManifestoRecord(params: {
  actorId: string;
  actorRoles: Role[];
  input: Omit<WorkspaceManifestoRecord, "createdAt">;
}) {
  if (!canPerformAction(params.actorRoles, "edit_extracted_pledge")) {
    throw new Error("403: Forbidden — Research Consultant, Editor, or Admin role required.");
  }
  if (isPostgresConfigured()) {
    const db = getDb();
    await db
      .insert(schema.manifestos)
      .values(params.input)
      .onConflictDoUpdate({
        target: schema.manifestos.id,
        set: params.input,
      });
    await db.insert(schema.auditLogs).values({
      actorId: params.actorId,
      actorRole: params.actorRoles[0] ?? "research_consultant",
      action: "manifesto.uploaded",
      entityType: "manifesto",
      entityId: params.input.id,
      reason: params.input.titleEn,
      metadata: { pageCount: params.input.pageCount },
    });
    return;
  }
  await mutateLocalSnapshot((snap) => {
    const idx = snap.manifestos.findIndex((m) => m.id === params.input.id);
    const rec: WorkspaceManifestoRecord = {
      ...params.input,
      createdAt: new Date().toISOString(),
    };
    if (idx >= 0) {
      snap.manifestos[idx] = rec;
    } else {
      snap.manifestos.push(rec);
    }
    appendAuditEntry(snap, {
      actorId: params.actorId,
      actorRole: params.actorRoles[0] ?? "research_consultant",
      action: "manifesto.uploaded",
      entityType: "manifesto",
      entityId: rec.id,
      reason: rec.titleEn,
      metadata: { pageCount: rec.pageCount },
    });
  });
}

export async function bulkImportWorkspacePledges(params: {
  actorId: string;
  actorRoles: Role[];
  items: Array<{
    code?: string;
    manifestoId: string;
    page: string;
    quoteOriginal: string;
    quoteLanguage: "en" | "ur";
    summaryEn: string;
    summaryUr: string;
    governmentId: string;
    sectorId: string;
    trackingScope?: WorkspacePledgeRecord["trackingScope"];
    measurable?: boolean;
    deadlineText?: string | null;
  }>;
}): Promise<{ imported: number; skippedDuplicates: number }> {
  if (!canPerformAction(params.actorRoles, "edit_extracted_pledge")) {
    throw new Error("403: Forbidden — Research Consultant, Editor, or Admin role required.");
  }

  // Strictly enforce Principle 1 & 4: imports ALWAYS enter as 'unverified' + 'extracted'.
  return mutateLocalSnapshot((snap) => {
    let imported = 0;
    let skippedDuplicates = 0;
    const now = new Date().toISOString();

    for (const item of params.items) {
      if (!item.quoteOriginal?.trim() || !item.page?.trim()) {
        continue;
      }
      const dup = snap.pledges.some(
        (p) =>
          (item.code && p.code === item.code) ||
          p.quoteOriginal.trim().toLowerCase() === item.quoteOriginal.trim().toLowerCase()
      );
      if (dup) {
        skippedDuplicates += 1;
        continue;
      }

      const prefix = item.governmentId === "kp" ? "KP" : "FED";
      const nextNum = snap.pledges.filter((p) => p.code.startsWith(`MNS-${prefix}-`)).length + 1;
      const code = item.code?.trim() || `MNS-${prefix}-${String(nextNum).padStart(4, "0")}`;

      snap.pledges.push({
        id: randomUUID(),
        code,
        manifestoId: item.manifestoId,
        page: item.page.trim(),
        quoteOriginal: item.quoteOriginal.trim(),
        quoteLanguage: item.quoteLanguage,
        summaryEn: item.summaryEn.trim(),
        summaryUr: item.summaryUr.trim(),
        governmentId: item.governmentId,
        trackingScope: item.trackingScope ?? "in_scope",
        sectorId: item.sectorId,
        subsector: null,
        tags: [],
        priorityGroup: false,
        measurable: item.measurable ?? true,
        vaguenessNoteEn: null,
        vaguenessNoteUr: null,
        deadlineText: item.deadlineText ?? "2029",
        budgetStatedAmount: null,
        budgetStatedCurrency: null,
        publicStatus: "unverified", // Non-negotiable invariant
        workflowStage: "extracted",
        claimedBy: null,
        lastReviewedAt: null,
        extractionMethod: "human",
        extractionConfidence: 1,
        isDemo: false,
        createdBy: params.actorId,
        createdAt: now,
        updatedAt: now,
      });
      imported += 1;
    }

    appendAuditEntry(snap, {
      actorId: params.actorId,
      actorRole: params.actorRoles[0] ?? "research_consultant",
      action: "pledges.bulk_imported",
      entityType: "pledge_batch",
      entityId: "import",
      reason: `Imported ${imported} pledges (forced unverified), skipped ${skippedDuplicates} duplicates.`,
      metadata: { imported, skippedDuplicates },
    });

    return { imported, skippedDuplicates };
  });
}

export async function listAuditLogs(filter?: { action?: string; entityType?: string }) {
  if (isPostgresConfigured()) {
    const db = getDb();
    const rows = await db.select().from(schema.auditLogs).orderBy(desc(schema.auditLogs.createdAt));
    return rows
      .map((r) => ({
        ...r,
        metadata: (r.metadata ?? {}) as Record<string, unknown>,
        createdAt: r.createdAt.toISOString(),
      }))
      .filter((r) => {
        if (filter?.action && !r.action.includes(filter.action)) return false;
        if (filter?.entityType && filter.entityType !== "all" && r.entityType !== filter.entityType)
          return false;
        return true;
      });
  }

  const snap = await loadLocalSnapshot();
  return snap.auditLogs.filter((r) => {
    if (filter?.action && !r.action.includes(filter.action)) return false;
    if (filter?.entityType && filter.entityType !== "all" && r.entityType !== filter.entityType)
      return false;
    return true;
  });
}

/**
 * Aggregated donor & project-management report.
 * Privacy safeguard: NEVER returns per-user gender — only cohort totals across the contributor pool!
 */
export async function getMonthlyThroughputReport() {
  const users = await listWorkspaceUsers();
  const pledges = await listWorkspacePledges();
  const changes = (await listDigestsAndRecentChanges()).recentChanges;

  const genderCohorts = {
    woman: users.filter((u) => u.gender === "woman").length,
    man: users.filter((u) => u.gender === "man").length,
    otherOrUndisclosed: users.filter((u) => !u.gender || u.gender === "non_binary" || u.gender === "prefer_not_to_say").length,
    totalContributors: users.length,
    womenSharePercent:
      users.length > 0
        ? Math.round((users.filter((u) => u.gender === "woman").length / users.length) * 100)
        : 0,
  };

  const stageCounts: Record<WorkflowStage, number> = {
    extracted: 0,
    checked: 0,
    published_unverified: 0,
    claimed: 0,
    proposed: 0,
    under_review: 0,
    approved: 0,
    recheck_due: 0,
  };
  for (const p of pledges) {
    stageCounts[p.workflowStage] = (stageCounts[p.workflowStage] ?? 0) + 1;
  }

  return {
    generatedAt: new Date().toISOString(),
    phase1Targets: {
      extractedTargetMin: 300,
      extractedTargetMax: 400,
      extractedCurrent: pledges.length,
      verifiedTargetMin: 150,
      verifiedCurrent: pledges.filter((p) => p.publicStatus !== "unverified").length,
    },
    genderCohorts,
    stageCounts,
    approvedTotal: changes.filter((c) => c.decision === "approved").length,
    correctionsTotal: changes.filter((c) => c.isCorrection).length,
  };
}
