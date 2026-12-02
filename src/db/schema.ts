import {
  boolean,
  date,
  integer,
  jsonb,
  numeric,
  pgTable,
  real,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";

export const parties = pgTable("parties", {
  id: text("id").primaryKey(),
  nameEn: text("name_en").notNull(),
  nameUr: text("name_ur").notNull(),
  shortName: text("short_name").notNull(),
  monogram: text("monogram").notNull(),
  // Intentionally no party colour column: neutrality by design.
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const governments = pgTable("governments", {
  id: text("id").primaryKey(),
  nameEn: text("name_en").notNull(),
  nameUr: text("name_ur").notNull(),
  level: text("level").notNull(), // federal | provincial | local
  rulingPartyIds: text("ruling_party_ids").array().notNull().default([]),
  termStart: date("term_start").notNull(),
  termEnd: date("term_end"),
  inScope: boolean("in_scope").notNull().default(false),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const manifestos = pgTable("manifestos", {
  id: text("id").primaryKey(),
  partyId: text("party_id")
    .notNull()
    .references(() => parties.id),
  electionYear: integer("election_year").notNull(),
  titleEn: text("title_en").notNull(),
  titleUr: text("title_ur").notNull(),
  language: text("language").notNull(), // en | ur | bilingual
  officialSourceUrl: text("official_source_url"),
  archivedUrl: text("archived_url"),
  fileKey: text("file_key"),
  pageCount: integer("page_count"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const sectors = pgTable("sectors", {
  id: text("id").primaryKey(),
  nameEn: text("name_en").notNull(),
  nameUr: text("name_ur").notNull(),
  iconKey: text("icon_key").notNull(),
  sortOrder: integer("sort_order").notNull().default(0),
});

export const users = pgTable("users", {
  id: uuid("id").defaultRandom().primaryKey(),
  email: text("email").notNull().unique(),
  roles: text("roles").array().notNull().default([]),
  fullName: text("full_name").notNull(),
  displayName: text("display_name").notNull(),
  attributionPreference: text("attribution_preference").notNull().default("team_only"),
  hideIdentityOverride: boolean("hide_identity_override").notNull().default(false),
  affiliation: text("affiliation"),
  gender: text("gender"), // private: aggregated reporting only
  consentRecords: jsonb("consent_records").notNull().default({}),
  totpSecretEnc: text("totp_secret_enc"),
  totpEnabled: boolean("totp_enabled").notNull().default(false),
  active: boolean("active").notNull().default(true),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});

export const pledges = pgTable("pledges", {
  id: uuid("id").defaultRandom().primaryKey(),
  code: text("code").notNull().unique(),
  manifestoId: text("manifesto_id")
    .notNull()
    .references(() => manifestos.id),
  page: text("page").notNull(),
  quoteOriginal: text("quote_original").notNull(),
  quoteLanguage: text("quote_language").notNull(),
  summaryEn: text("summary_en").notNull(),
  summaryUr: text("summary_ur").notNull(),
  governmentId: text("government_id")
    .notNull()
    .references(() => governments.id),
  trackingScope: text("tracking_scope").notNull().default("in_scope"),
  sectorId: text("sector_id")
    .notNull()
    .references(() => sectors.id),
  subsector: text("subsector"),
  tags: text("tags").array().notNull().default([]),
  priorityGroup: boolean("priority_group").notNull().default(false),
  measurable: boolean("measurable").notNull().default(true),
  vaguenessNoteEn: text("vagueness_note_en"),
  vaguenessNoteUr: text("vagueness_note_ur"),
  targetValue: numeric("target_value"),
  targetUnit: text("target_unit"),
  deadlineText: text("deadline_text"),
  deadlineDate: date("deadline_date"),
  budgetStatedAmount: numeric("budget_stated_amount"),
  budgetStatedCurrency: text("budget_stated_currency"),
  publicStatus: text("public_status").notNull().default("unverified"),
  workflowStage: text("workflow_stage").notNull().default("extracted"),
  claimedBy: uuid("claimed_by").references(() => users.id),
  lastReviewedAt: timestamp("last_reviewed_at", { withTimezone: true }),
  extractionMethod: text("extraction_method").notNull().default("human"),
  extractionConfidence: real("extraction_confidence"),
  contentHash: text("content_hash").unique(),
  isDemo: boolean("is_demo").notNull().default(false),
  createdBy: uuid("created_by").references(() => users.id),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});

// Append-only enforced by PostgreSQL trigger prevent_append_only_mutation()
export const evidence = pgTable("evidence", {
  id: uuid("id").defaultRandom().primaryKey(),
  pledgeId: uuid("pledge_id")
    .notNull()
    .references(() => pledges.id, { onDelete: "restrict" }),
  sourceType: text("source_type").notNull(),
  title: text("title").notNull(),
  url: text("url"),
  archivedUrl: text("archived_url"),
  fileKey: text("file_key"),
  publisher: text("publisher").notNull(),
  publishedDate: date("published_date"),
  accessedDate: date("accessed_date").notNull(),
  excerpt: text("excerpt").notNull(),
  page: text("page"),
  language: text("language").notNull().default("en"),
  relation: text("relation").notNull(),
  isPrimaryOfficialSource: boolean("is_primary_official_source").notNull().default(false),
  addedBy: uuid("added_by")
    .notNull()
    .references(() => users.id),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  isDemo: boolean("is_demo").notNull().default(false),
});

// Mutable proposal queue prior to final immutable review record in status_changes
export const statusProposals = pgTable("status_proposals", {
  id: uuid("id").defaultRandom().primaryKey(),
  pledgeId: uuid("pledge_id")
    .notNull()
    .references(() => pledges.id),
  fromStatus: text("from_status").notNull(),
  toStatus: text("to_status").notNull(),
  rationaleEn: text("rationale_en").notNull(),
  rationaleUr: text("rationale_ur").notNull(),
  evidenceIds: uuid("evidence_ids").array().notNull(),
  proposedBy: uuid("proposed_by")
    .notNull()
    .references(() => users.id),
  proposedAt: timestamp("proposed_at", { withTimezone: true }).defaultNow().notNull(),
  state: text("state").notNull().default("pending"),
  isCorrection: boolean("is_correction").notNull().default(false),
  correctionNotePublic: text("correction_note_public"),
  isDemo: boolean("is_demo").notNull().default(false),
});

// Append-only + two-tier verification enforced by PostgreSQL triggers & CHECK constraint
export const statusChanges = pgTable("status_changes", {
  id: uuid("id").defaultRandom().primaryKey(),
  pledgeId: uuid("pledge_id")
    .notNull()
    .references(() => pledges.id, { onDelete: "restrict" }),
  proposalId: uuid("proposal_id").references(() => statusProposals.id),
  fromStatus: text("from_status").notNull(),
  toStatus: text("to_status").notNull(),
  rationaleEn: text("rationale_en").notNull(),
  rationaleUr: text("rationale_ur").notNull(),
  evidenceIds: uuid("evidence_ids").array().notNull(),
  proposedBy: uuid("proposed_by")
    .notNull()
    .references(() => users.id),
  proposedAt: timestamp("proposed_at", { withTimezone: true }).notNull(),
  reviewedBy: uuid("reviewed_by")
    .notNull()
    .references(() => users.id),
  reviewedAt: timestamp("reviewed_at", { withTimezone: true }).defaultNow().notNull(),
  decision: text("decision").notNull(),
  reviewNotes: text("review_notes"),
  isCorrection: boolean("is_correction").notNull().default(false),
  correctionNotePublic: text("correction_note_public"),
  isDemo: boolean("is_demo").notNull().default(false),
});

export const pledgeRecusals = pgTable("pledge_recusals", {
  id: uuid("id").defaultRandom().primaryKey(),
  pledgeId: uuid("pledge_id")
    .notNull()
    .references(() => pledges.id),
  userId: uuid("user_id")
    .notNull()
    .references(() => users.id),
  reason: text("reason").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const submissions = pgTable("submissions", {
  id: uuid("id").defaultRandom().primaryKey(),
  pledgeId: uuid("pledge_id").references(() => pledges.id),
  message: text("message").notNull(),
  url: text("url"),
  fileKey: text("file_key"),
  submitterName: text("submitter_name"),
  submitterContact: text("submitter_contact"),
  consentFlag: boolean("consent_flag").notNull().default(false),
  triageStatus: text("triage_status").notNull().default("new"),
  linkedEvidenceId: uuid("linked_evidence_id").references(() => evidence.id),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const digests = pgTable("digests", {
  id: uuid("id").defaultRandom().primaryKey(),
  periodStart: date("period_start").notNull(),
  periodEnd: date("period_end").notNull(),
  titleEn: text("title_en").notNull(),
  titleUr: text("title_ur").notNull(),
  bodyEn: text("body_en").notNull(),
  bodyUr: text("body_ur").notNull(),
  statusChangeIds: uuid("status_change_ids").array().notNull().default([]),
  shareImageEnKey: text("share_image_en_key"),
  shareImageUrKey: text("share_image_ur_key"),
  createdBy: uuid("created_by").references(() => users.id),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

// Append-only enforced by PostgreSQL trigger prevent_append_only_mutation()
export const auditLogs = pgTable("audit_logs", {
  id: uuid("id").defaultRandom().primaryKey(),
  actorId: uuid("actor_id").references(() => users.id),
  actorRole: text("actor_role").notNull(),
  action: text("action").notNull(),
  entityType: text("entity_type").notNull(),
  entityId: text("entity_id").notNull(),
  reason: text("reason"),
  metadata: jsonb("metadata").notNull().default({}),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const settings = pgTable("settings", {
  key: text("key").primaryKey(),
  value: jsonb("value").notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
  updatedBy: uuid("updated_by").references(() => users.id),
});
