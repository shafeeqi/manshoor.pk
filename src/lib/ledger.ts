import { SEED_GOVERNMENTS, SEED_PARTIES, SEED_SECTORS } from "@/db/seed-data";
import { DEMO_PREVIEW_PLEDGES } from "@/data/demo-ledger";
import {
  PMLN_2024_EXTRACTED_PLEDGES,
  type LedgerPledge,
} from "@/data/pmln-2024-extracted";
import { matchesUrduQuery } from "@/lib/urdu";
import type { PublicStatus } from "@/lib/workflow";

export interface PledgeQueryFilters {
  q?: string;
  status?: PublicStatus | "all";
  government?: "federal" | "kp" | "all";
  party?: "pmln" | "pti" | "all";
  sector?: string;
  tag?: string;
  priority?: "1" | "all";
  measurable?: "yes" | "vague" | "all";
  deadline?: "overdue" | "this_year" | "2027_2029" | "all";
  sort?: "newest" | "deadline" | "sector" | "code";
  view?: "grid" | "list";
}

export interface StatusTotals {
  total: number;
  fulfilled: number;
  partially_fulfilled: number;
  unfulfilled: number;
  unverified: number;
}

const REFERENCE_YEAR = 2026;

export function getAllLedgerPledges(includeDemo = process.env.APP_ENV !== "production"): LedgerPledge[] {
  const real = PMLN_2024_EXTRACTED_PLEDGES.filter((p) => p.trackingScope === "in_scope");
  if (!includeDemo) return real;
  return [...real, ...DEMO_PREVIEW_PLEDGES];
}

export function getPledgeByCode(code: string): LedgerPledge | undefined {
  return getAllLedgerPledges().find(
    (p) => p.code.toLowerCase() === code.toLowerCase()
  );
}

export function computeTotals(items: LedgerPledge[]): StatusTotals {
  const out: StatusTotals = {
    total: items.length,
    fulfilled: 0,
    partially_fulfilled: 0,
    unfulfilled: 0,
    unverified: 0,
  };
  for (const item of items) {
    out[item.publicStatus]++;
  }
  return out;
}

export function filterAndSortPledges(
  items: LedgerPledge[],
  filters: PledgeQueryFilters
): LedgerPledge[] {
  const filtered = items.filter((p) => {
    if (filters.status && filters.status !== "all" && p.publicStatus !== filters.status) {
      return false;
    }
    if (filters.government && filters.government !== "all" && p.governmentId !== filters.government) {
      return false;
    }
    if (filters.party && filters.party !== "all" && p.partyId !== filters.party) {
      return false;
    }
    if (filters.sector && filters.sector !== "all" && p.sectorId !== filters.sector) {
      return false;
    }
    if (filters.tag && filters.tag !== "all" && !p.tags.includes(filters.tag)) {
      return false;
    }
    if (filters.priority === "1" && !p.priorityGroup) {
      return false;
    }
    if (filters.measurable === "yes" && !p.measurable) {
      return false;
    }
    if (filters.measurable === "vague" && p.measurable) {
      return false;
    }
    if (filters.deadline === "overdue") {
      if (p.deadlineYear === null || p.deadlineYear >= REFERENCE_YEAR || p.publicStatus === "fulfilled") {
        return false;
      }
    } else if (filters.deadline === "this_year") {
      if (p.deadlineYear !== REFERENCE_YEAR) return false;
    } else if (filters.deadline === "2027_2029") {
      if (p.deadlineYear === null || p.deadlineYear < 2027) return false;
    }

    if (filters.q && filters.q.trim().length > 0) {
      const q = filters.q.trim();
      const haystack = `${p.code} ${p.summaryEn} ${p.quoteOriginal} ${p.sectorId} ${p.tags.join(" ")}`;
      const enHit = haystack.toLowerCase().includes(q.toLowerCase());
      const urHit = matchesUrduQuery(q, `${p.summaryUr} ${p.quoteOriginal}`);
      if (!enHit && !urHit) return false;
    }

    return true;
  });

  const sorted = [...filtered];
  switch (filters.sort) {
    case "deadline":
      sorted.sort((a, b) => (a.deadlineYear ?? 9999) - (b.deadlineYear ?? 9999));
      break;
    case "sector":
      sorted.sort((a, b) => a.sectorId.localeCompare(b.sectorId));
      break;
    case "code":
      sorted.sort((a, b) => a.code.localeCompare(b.code));
      break;
    case "newest":
    default:
      sorted.sort((a, b) => {
        const ta = a.lastReviewedAt ? Date.parse(a.lastReviewedAt) : 0;
        const tb = b.lastReviewedAt ? Date.parse(b.lastReviewedAt) : 0;
        if (tb !== ta) return tb - ta;
        return a.code.localeCompare(b.code);
      });
      break;
  }
  return sorted;
}

export function getSectorInfo(sectorId: string) {
  return SEED_SECTORS.find((s) => s.id === sectorId) ?? SEED_SECTORS[SEED_SECTORS.length - 1];
}

export function getGovernmentInfo(govId: string) {
  return SEED_GOVERNMENTS.find((g) => g.id === govId) ?? SEED_GOVERNMENTS[0];
}

export function getPartyInfo(partyId: string) {
  return SEED_PARTIES.find((p) => p.id === partyId) ?? SEED_PARTIES[0];
}

export function getRecentlyStamped(limit = 6) {
  return getAllLedgerPledges()
    .filter((p) => p.lastReviewedAt !== null && p.publicStatus !== "unverified")
    .sort((a, b) => Date.parse(b.lastReviewedAt!) - Date.parse(a.lastReviewedAt!))
    .slice(0, limit);
}

export function getCorrectionsLog() {
  const entries: Array<{
    pledge: LedgerPledge;
    change: LedgerPledge["statusChanges"][number];
  }> = [];

  for (const p of getAllLedgerPledges()) {
    for (const sc of p.statusChanges) {
      if (sc.isCorrection) {
        entries.push({ pledge: p, change: sc });
      }
    }
  }
  return entries.sort(
    (a, b) => Date.parse(b.change.reviewedAt) - Date.parse(a.change.reviewedAt)
  );
}

export function getLedgerSummary(govId: "all" | "federal" | "kp" = "all") {
  const all = getAllLedgerPledges();
  const scoped = govId === "all" ? all : all.filter((p) => p.governmentId === govId);
  const byStatus = computeTotals(scoped);
  return {
    total: byStatus.total,
    byStatus: {
      fulfilled: byStatus.fulfilled,
      partially_fulfilled: byStatus.partially_fulfilled,
      unfulfilled: byStatus.unfulfilled,
      unverified: byStatus.unverified,
    },
  };
}

export function getSectorBreakdown() {
  const all = getAllLedgerPledges();
  return SEED_SECTORS.map((s) => {
    const rows = all.filter((p) => p.sectorId === s.id);
    const totals = computeTotals(rows);
    return {
      ...s,
      ...totals,
    };
  });
}
