-- manshoor.pk database-level integrity, append-only enforcement, and bilingual EN/UR search (0001_triggers_and_fts.sql)

-- 1. Urdu text normalization for consistent search across Arabic/Urdu script variants
CREATE OR REPLACE FUNCTION normalize_urdu(input TEXT)
RETURNS TEXT
LANGUAGE SQL
IMMUTABLE
STRICT
AS $$
  SELECT trim(
    regexp_replace(
      translate(
        regexp_replace(input, '[\u064B-\u065F\u0670\u0640]', '', 'g'),
        'يكةهۀۃأإآ',
        'یکہہہہااا'
      ),
      '\s+',
      ' ',
      'g'
    )
  );
$$;

CREATE INDEX IF NOT EXISTS idx_pledges_search_en
  ON pledges
  USING GIN (
    to_tsvector(
      'english',
      coalesce(code, '') || ' ' || coalesce(summary_en, '') || ' ' || coalesce(quote_original, '')
    )
  );

CREATE INDEX IF NOT EXISTS idx_pledges_search_ur_trgm
  ON pledges
  USING GIN (
    normalize_urdu(coalesce(summary_ur, '') || ' ' || coalesce(quote_original, '')) gin_trgm_ops
  );

-- 2. Strict append-only protection on history & audit tables
CREATE OR REPLACE FUNCTION prevent_append_only_mutation()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  RAISE EXCEPTION 'Append-only violation: % on table % is prohibited by database policy', TG_OP, TG_TABLE_NAME
    USING ERRCODE = '42501';
END;
$$;

DROP TRIGGER IF EXISTS trg_evidence_append_only ON evidence;
CREATE TRIGGER trg_evidence_append_only
  BEFORE UPDATE OR DELETE ON evidence
  FOR EACH ROW EXECUTE FUNCTION prevent_append_only_mutation();

DROP TRIGGER IF EXISTS trg_status_changes_append_only ON status_changes;
CREATE TRIGGER trg_status_changes_append_only
  BEFORE UPDATE OR DELETE ON status_changes
  FOR EACH ROW EXECUTE FUNCTION prevent_append_only_mutation();

DROP TRIGGER IF EXISTS trg_audit_logs_append_only ON audit_logs;
CREATE TRIGGER trg_audit_logs_append_only
  BEFORE UPDATE OR DELETE ON audit_logs
  FOR EACH ROW EXECUTE FUNCTION prevent_append_only_mutation();

-- 3. Two-tier verification & evidence-before-status enforcement at DB layer
CREATE OR REPLACE FUNCTION enforce_two_tier_status_change()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
DECLARE
  reviewer_ok BOOLEAN;
  is_recused BOOLEAN;
  valid_evidence_count INTEGER;
  primary_official_count INTEGER;
  rules_json JSONB;
  min_total INTEGER := 1;
  min_primary INTEGER := 0;
BEGIN
  IF NEW.reviewed_by IS NULL OR NEW.reviewed_by = NEW.proposed_by THEN
    RAISE EXCEPTION 'Two-tier verification failed: reviewer must be distinct from proposer'
      USING ERRCODE = '23514';
  END IF;

  SELECT EXISTS (
    SELECT 1 FROM users u
    WHERE u.id = NEW.reviewed_by
      AND u.active = TRUE
      AND 'journalist' = ANY(u.roles)
  ) INTO reviewer_ok;

  IF NOT reviewer_ok THEN
    RAISE EXCEPTION 'Authorization failed: only an active Journalist reviewer can record a status decision'
      USING ERRCODE = '42501';
  END IF;

  SELECT EXISTS (
    SELECT 1 FROM pledge_recusals r
    WHERE r.pledge_id = NEW.pledge_id AND r.user_id = NEW.reviewed_by
  ) INTO is_recused;

  IF is_recused THEN
    RAISE EXCEPTION 'Conflict of interest: reviewer has recused from this pledge'
      USING ERRCODE = '42501';
  END IF;

  IF NEW.decision = 'approved' THEN
    IF NEW.to_status = 'unverified' AND NOT NEW.is_correction THEN
      RAISE EXCEPTION 'Cannot approve a non-correction transition back to unverified'
        USING ERRCODE = '23514';
    END IF;

    IF NEW.to_status <> 'unverified' THEN
      IF coalesce(array_length(NEW.evidence_ids, 1), 0) = 0 THEN
        RAISE EXCEPTION 'Evidence required before approving non-unverified status'
          USING ERRCODE = '23514';
      END IF;

      SELECT value INTO rules_json FROM settings WHERE key = 'status_rules';

      IF NEW.to_status = 'fulfilled' THEN
        min_total := coalesce((rules_json->'fulfilled'->>'min_total_sources')::int, 2);
        min_primary := coalesce((rules_json->'fulfilled'->>'min_primary_official_sources')::int, 1);
      ELSIF NEW.to_status = 'partially_fulfilled' THEN
        min_total := coalesce((rules_json->'partially_fulfilled'->>'min_total_sources')::int, 1);
        min_primary := coalesce((rules_json->'partially_fulfilled'->>'min_primary_official_sources')::int, 0);
      ELSIF NEW.to_status = 'unfulfilled' THEN
        min_total := coalesce((rules_json->'unfulfilled'->>'min_total_sources')::int, 1);
        min_primary := coalesce((rules_json->'unfulfilled'->>'min_primary_official_sources')::int, 0);
      END IF;

      SELECT
        count(DISTINCT e.id),
        count(DISTINCT e.id) FILTER (WHERE e.is_primary_official_source = TRUE)
      INTO valid_evidence_count, primary_official_count
      FROM evidence e
      WHERE e.pledge_id = NEW.pledge_id
        AND e.id = ANY(NEW.evidence_ids);

      IF valid_evidence_count < min_total THEN
        RAISE EXCEPTION 'Insufficient evidence: status % requires at least % cited source(s), got %',
          NEW.to_status, min_total, valid_evidence_count
          USING ERRCODE = '23514';
      END IF;

      IF primary_official_count < min_primary THEN
        RAISE EXCEPTION 'Primary official source required: status % requires at least % primary official source(s)',
          NEW.to_status, min_primary
          USING ERRCODE = '23514';
      END IF;
    END IF;
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_status_changes_verify ON status_changes;
CREATE TRIGGER trg_status_changes_verify
  BEFORE INSERT ON status_changes
  FOR EACH ROW EXECUTE FUNCTION enforce_two_tier_status_change();

-- 4. Keep pledge public_status & workflow_stage synchronized on immutable decision insert
CREATE OR REPLACE FUNCTION sync_pledge_on_status_decision()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  IF NEW.decision = 'approved' THEN
    UPDATE pledges
    SET
      public_status = NEW.to_status,
      workflow_stage = CASE WHEN NEW.to_status = 'unverified' THEN 'published_unverified' ELSE 'approved' END,
      last_reviewed_at = NEW.reviewed_at,
      updated_at = NOW()
    WHERE id = NEW.pledge_id;
  ELSE
    UPDATE pledges
    SET
      workflow_stage = 'claimed',
      updated_at = NOW()
    WHERE id = NEW.pledge_id;
  END IF;

  IF NEW.proposal_id IS NOT NULL THEN
    UPDATE status_proposals SET state = 'resolved' WHERE id = NEW.proposal_id;
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_status_changes_sync ON status_changes;
CREATE TRIGGER trg_status_changes_sync
  AFTER INSERT ON status_changes
  FOR EACH ROW EXECUTE FUNCTION sync_pledge_on_status_decision();
