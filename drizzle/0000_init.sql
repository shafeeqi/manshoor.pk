-- manshoor.pk initial PostgreSQL schema (0000_init.sql)
CREATE EXTENSION IF NOT EXISTS pg_trgm;

CREATE TABLE IF NOT EXISTS parties (
  id TEXT PRIMARY KEY,
  name_en TEXT NOT NULL,
  name_ur TEXT NOT NULL,
  short_name TEXT NOT NULL,
  monogram TEXT NOT NULL CHECK (char_length(monogram) BETWEEN 1 AND 5),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS governments (
  id TEXT PRIMARY KEY,
  name_en TEXT NOT NULL,
  name_ur TEXT NOT NULL,
  level TEXT NOT NULL CHECK (level IN ('federal', 'provincial', 'local')),
  ruling_party_ids TEXT[] NOT NULL DEFAULT '{}',
  term_start DATE NOT NULL,
  term_end DATE,
  in_scope BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS manifestos (
  id TEXT PRIMARY KEY,
  party_id TEXT NOT NULL REFERENCES parties(id),
  election_year INTEGER NOT NULL CHECK (election_year >= 2000),
  title_en TEXT NOT NULL,
  title_ur TEXT NOT NULL,
  language TEXT NOT NULL CHECK (language IN ('en', 'ur', 'bilingual')),
  official_source_url TEXT,
  archived_url TEXT,
  file_key TEXT,
  page_count INTEGER,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS sectors (
  id TEXT PRIMARY KEY,
  name_en TEXT NOT NULL,
  name_ur TEXT NOT NULL,
  icon_key TEXT NOT NULL,
  sort_order INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT NOT NULL UNIQUE,
  roles TEXT[] NOT NULL DEFAULT '{}',
  full_name TEXT NOT NULL,
  display_name TEXT NOT NULL,
  attribution_preference TEXT NOT NULL DEFAULT 'team_only'
    CHECK (attribution_preference IN ('full_name', 'first_name', 'initials', 'team_only')),
  hide_identity_override BOOLEAN NOT NULL DEFAULT FALSE,
  affiliation TEXT,
  gender TEXT,
  consent_records JSONB NOT NULL DEFAULT '{}'::jsonb,
  totp_secret_enc TEXT,
  totp_enabled BOOLEAN NOT NULL DEFAULT FALSE,
  active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS pledges (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code TEXT NOT NULL UNIQUE,
  manifesto_id TEXT NOT NULL REFERENCES manifestos(id),
  page TEXT NOT NULL CHECK (char_length(trim(page)) > 0),
  quote_original TEXT NOT NULL CHECK (char_length(trim(quote_original)) > 0),
  quote_language TEXT NOT NULL CHECK (quote_language IN ('en', 'ur')),
  summary_en TEXT NOT NULL,
  summary_ur TEXT NOT NULL,
  government_id TEXT NOT NULL REFERENCES governments(id),
  tracking_scope TEXT NOT NULL DEFAULT 'in_scope'
    CHECK (tracking_scope IN ('in_scope', 'out_of_scope_not_in_power', 'future_phase')),
  sector_id TEXT NOT NULL REFERENCES sectors(id),
  subsector TEXT,
  tags TEXT[] NOT NULL DEFAULT '{}',
  priority_group BOOLEAN NOT NULL DEFAULT FALSE,
  measurable BOOLEAN NOT NULL DEFAULT TRUE,
  vagueness_note_en TEXT,
  vagueness_note_ur TEXT,
  target_value NUMERIC,
  target_unit TEXT,
  deadline_text TEXT,
  deadline_date DATE,
  budget_stated_amount NUMERIC,
  budget_stated_currency TEXT,
  public_status TEXT NOT NULL DEFAULT 'unverified'
    CHECK (public_status IN ('fulfilled', 'partially_fulfilled', 'unfulfilled', 'unverified')),
  workflow_stage TEXT NOT NULL DEFAULT 'extracted'
    CHECK (workflow_stage IN (
      'extracted', 'checked', 'published_unverified', 'claimed',
      'proposed', 'under_review', 'approved', 'recheck_due'
    )),
  claimed_by UUID REFERENCES users(id),
  last_reviewed_at TIMESTAMPTZ,
  extraction_method TEXT NOT NULL DEFAULT 'human'
    CHECK (extraction_method IN ('human', 'ai_assisted')),
  extraction_confidence REAL,
  content_hash TEXT UNIQUE,
  is_demo BOOLEAN NOT NULL DEFAULT FALSE,
  created_by UUID REFERENCES users(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS evidence (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  pledge_id UUID NOT NULL REFERENCES pledges(id) ON DELETE RESTRICT,
  source_type TEXT NOT NULL CHECK (source_type IN (
    'budget_document', 'assembly_proceedings', 'gazette_notification',
    'official_website', 'rti_response', 'credible_news',
    'ngo_report', 'field_observation', 'other'
  )),
  title TEXT NOT NULL,
  url TEXT,
  archived_url TEXT,
  file_key TEXT,
  publisher TEXT NOT NULL,
  published_date DATE,
  accessed_date DATE NOT NULL,
  excerpt TEXT NOT NULL,
  page TEXT,
  language TEXT NOT NULL DEFAULT 'en' CHECK (language IN ('en', 'ur', 'other')),
  relation TEXT NOT NULL CHECK (relation IN ('supports_progress', 'contradicts_progress', 'context')),
  is_primary_official_source BOOLEAN NOT NULL DEFAULT FALSE,
  added_by UUID NOT NULL REFERENCES users(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  is_demo BOOLEAN NOT NULL DEFAULT FALSE
);

CREATE TABLE IF NOT EXISTS status_proposals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  pledge_id UUID NOT NULL REFERENCES pledges(id),
  from_status TEXT NOT NULL CHECK (from_status IN ('fulfilled', 'partially_fulfilled', 'unfulfilled', 'unverified')),
  to_status TEXT NOT NULL CHECK (to_status IN ('fulfilled', 'partially_fulfilled', 'unfulfilled', 'unverified')),
  rationale_en TEXT NOT NULL,
  rationale_ur TEXT NOT NULL,
  evidence_ids UUID[] NOT NULL,
  proposed_by UUID NOT NULL REFERENCES users(id),
  proposed_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  state TEXT NOT NULL DEFAULT 'pending' CHECK (state IN ('pending', 'under_review', 'resolved')),
  is_correction BOOLEAN NOT NULL DEFAULT FALSE,
  correction_note_public TEXT,
  is_demo BOOLEAN NOT NULL DEFAULT FALSE
);

CREATE TABLE IF NOT EXISTS status_changes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  pledge_id UUID NOT NULL REFERENCES pledges(id) ON DELETE RESTRICT,
  proposal_id UUID REFERENCES status_proposals(id),
  from_status TEXT NOT NULL CHECK (from_status IN ('fulfilled', 'partially_fulfilled', 'unfulfilled', 'unverified')),
  to_status TEXT NOT NULL CHECK (to_status IN ('fulfilled', 'partially_fulfilled', 'unfulfilled', 'unverified')),
  rationale_en TEXT NOT NULL,
  rationale_ur TEXT NOT NULL,
  evidence_ids UUID[] NOT NULL,
  proposed_by UUID NOT NULL REFERENCES users(id),
  proposed_at TIMESTAMPTZ NOT NULL,
  reviewed_by UUID NOT NULL REFERENCES users(id),
  reviewed_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  decision TEXT NOT NULL CHECK (decision IN ('approved', 'changes_requested', 'rejected')),
  review_notes TEXT,
  is_correction BOOLEAN NOT NULL DEFAULT FALSE,
  correction_note_public TEXT,
  is_demo BOOLEAN NOT NULL DEFAULT FALSE,
  CONSTRAINT chk_two_tier_distinct_reviewer CHECK (reviewed_by IS DISTINCT FROM proposed_by),
  CONSTRAINT chk_correction_note CHECK (NOT is_correction OR char_length(trim(coalesce(correction_note_public, ''))) > 0)
);

CREATE TABLE IF NOT EXISTS pledge_recusals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  pledge_id UUID NOT NULL REFERENCES pledges(id),
  user_id UUID NOT NULL REFERENCES users(id),
  reason TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (pledge_id, user_id)
);

CREATE TABLE IF NOT EXISTS submissions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  pledge_id UUID REFERENCES pledges(id),
  message TEXT NOT NULL,
  url TEXT,
  file_key TEXT,
  submitter_name TEXT,
  submitter_contact TEXT,
  consent_flag BOOLEAN NOT NULL DEFAULT FALSE,
  triage_status TEXT NOT NULL DEFAULT 'new'
    CHECK (triage_status IN ('new', 'spam', 'irrelevant', 'linked')),
  linked_evidence_id UUID REFERENCES evidence(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS digests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  period_start DATE NOT NULL,
  period_end DATE NOT NULL,
  title_en TEXT NOT NULL,
  title_ur TEXT NOT NULL,
  body_en TEXT NOT NULL,
  body_ur TEXT NOT NULL,
  status_change_ids UUID[] NOT NULL DEFAULT '{}',
  share_image_en_key TEXT,
  share_image_ur_key TEXT,
  created_by UUID REFERENCES users(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_id UUID REFERENCES users(id),
  actor_role TEXT NOT NULL,
  action TEXT NOT NULL,
  entity_type TEXT NOT NULL,
  entity_id TEXT NOT NULL,
  reason TEXT,
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS settings (
  key TEXT PRIMARY KEY,
  value JSONB NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_by UUID REFERENCES users(id)
);

-- Core lookup indexes
CREATE INDEX IF NOT EXISTS idx_pledges_gov_status ON pledges (government_id, public_status, tracking_scope);
CREATE INDEX IF NOT EXISTS idx_pledges_sector ON pledges (sector_id);
CREATE INDEX IF NOT EXISTS idx_pledges_stage_priority ON pledges (workflow_stage, priority_group);
CREATE INDEX IF NOT EXISTS idx_evidence_pledge ON evidence (pledge_id, created_at);
CREATE INDEX IF NOT EXISTS idx_status_changes_pledge ON status_changes (pledge_id, reviewed_at DESC);
CREATE INDEX IF NOT EXISTS idx_audit_logs_entity ON audit_logs (entity_type, entity_id, created_at DESC);
