export type Role =
  | "admin"
  | "editor"
  | "research_consultant"
  | "civic_innovator"
  | "journalist"
  | "cso_partner";

export type PublicStatus =
  | "fulfilled"
  | "partially_fulfilled"
  | "unfulfilled"
  | "unverified";

export type WorkflowStage =
  | "extracted"
  | "checked"
  | "published_unverified"
  | "claimed"
  | "proposed"
  | "under_review"
  | "approved"
  | "recheck_due";

export type AttributionPreference =
  | "full_name"
  | "first_name"
  | "initials"
  | "team_only";

export interface StatusRuleConfig {
  fulfilled: { min_total_sources: number; min_primary_official_sources: number };
  partially_fulfilled: { min_total_sources: number; min_primary_official_sources: number };
  unfulfilled: { min_total_sources: number; min_primary_official_sources: number };
}

export const DEFAULT_STATUS_RULES: StatusRuleConfig = {
  fulfilled: { min_total_sources: 2, min_primary_official_sources: 1 },
  partially_fulfilled: { min_total_sources: 1, min_primary_official_sources: 0 },
  unfulfilled: { min_total_sources: 1, min_primary_official_sources: 0 },
};

export interface EvidenceSummary {
  id: string;
  isPrimaryOfficialSource: boolean;
  publishedDate: string | null;
}

export interface ValidationResult {
  ok: boolean;
  errors: string[];
}

/**
 * Validates whether a proposed status meets configurable evidence-before-status thresholds.
 */
export function validateStatusProposal(
  toStatus: PublicStatus,
  citedEvidence: EvidenceSummary[],
  rules: StatusRuleConfig = DEFAULT_STATUS_RULES,
  isCorrection = false
): ValidationResult {
  const errors: string[] = [];

  if (toStatus === "unverified") {
    if (!isCorrection) {
      errors.push("Non-correction proposals cannot target 'unverified'.");
    }
    return { ok: errors.length === 0, errors };
  }

  if (citedEvidence.length === 0) {
    errors.push("At least one cited evidence source is required before proposing a status.");
    return { ok: false, errors };
  }

  const rule = rules[toStatus];
  const primaryCount = citedEvidence.filter((e) => e.isPrimaryOfficialSource).length;

  if (citedEvidence.length < rule.min_total_sources) {
    errors.push(
      `Status '${toStatus}' requires at least ${rule.min_total_sources} source(s), found ${citedEvidence.length}.`
    );
  }

  if (primaryCount < rule.min_primary_official_sources) {
    errors.push(
      `Status '${toStatus}' requires at least ${rule.min_primary_official_sources} primary official source(s).`
    );
  }

  return { ok: errors.length === 0, errors };
}

/**
 * Enforces two-tier verification & conflict-of-interest recusal in application code
 * (mirrored by PostgreSQL CHECK & trigger rules).
 */
export function canReviewProposal(params: {
  reviewerId: string;
  reviewerRoles: Role[];
  reviewerActive: boolean;
  proposerId: string;
  recusedUserIds: string[];
}): ValidationResult {
  const errors: string[] = [];

  if (!params.reviewerActive) {
    errors.push("Reviewer account is inactive.");
  }
  if (!params.reviewerRoles.includes("journalist")) {
    errors.push("Only users with the Journalist role may approve or reject status proposals.");
  }
  if (params.reviewerId === params.proposerId) {
    errors.push("Two-tier verification rule: the proposer cannot review their own proposal.");
  }
  if (params.recusedUserIds.includes(params.reviewerId)) {
    errors.push("Reviewer has declared a conflict-of-interest recusal on this pledge.");
  }

  return { ok: errors.length === 0, errors };
}

export function canPerformAction(roles: Role[], action: string): boolean {
  const has = (r: Role) => roles.includes(r);
  switch (action) {
    case "manage_users":
    case "emergency_unpublish":
      return has("admin");
    case "manage_settings":
    case "toggle_launch":
    case "create_correction":
    case "check_extraction":
      return has("editor") || has("admin");
    case "edit_extracted_pledge":
      return has("research_consultant") || has("editor") || has("admin");
    case "claim_pledge":
    case "add_evidence":
    case "propose_status":
      return has("civic_innovator") || has("editor");
    case "review_status":
    case "recuse_self":
      return has("journalist");
    case "flag_priority":
      return has("cso_partner") || has("editor");
    default:
      return false;
  }
}

export function formatVerifierAttribution(
  user: {
    fullName: string;
    displayName: string;
    attributionPreference: AttributionPreference;
    hideIdentityOverride: boolean;
  },
  locale: "en" | "ur" = "en"
): string {
  const defaultTeam =
    locale === "ur" ? "منشور تصدیقی ٹیم" : "Manshoor Verification Team";

  if (user.hideIdentityOverride || user.attributionPreference === "team_only") {
    return defaultTeam;
  }
  if (user.attributionPreference === "full_name") {
    return user.displayName || user.fullName;
  }
  if (user.attributionPreference === "first_name") {
    return (user.displayName || user.fullName).trim().split(/\s+/)[0] || defaultTeam;
  }
  if (user.attributionPreference === "initials") {
    const parts = (user.fullName || user.displayName).trim().split(/\s+/).filter(Boolean);
    const initials = parts.map((p) => p[0]?.toUpperCase() ?? "").join(".");
    return initials ? `${initials}.` : defaultTeam;
  }
  return defaultTeam;
}
