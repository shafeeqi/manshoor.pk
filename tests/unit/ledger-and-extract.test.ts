import { describe, expect, it } from "vitest";
import { PMLN_2024_EXTRACTED_PLEDGES } from "@/data/pmln-2024-extracted";
import {
  computeTotals,
  filterAndSortPledges,
  getAllLedgerPledges,
  getCorrectionsLog,
  getPledgeByCode,
} from "@/lib/ledger";

describe("Phase 2 public ledger data & filtering", () => {
  it("keeps all extracted real PML-N 2024 pledges strictly unverified with verbatim quote and page", () => {
    expect(PMLN_2024_EXTRACTED_PLEDGES.length).toBeGreaterThanOrEqual(25);
    for (const p of PMLN_2024_EXTRACTED_PLEDGES) {
      expect(p.publicStatus).toBe("unverified");
      expect(p.isDemo).toBe(false);
      expect(p.quoteOriginal.trim().length).toBeGreaterThan(5);
      expect(p.page.trim().length).toBeGreaterThan(0);
    }
  });

  it("filters by Urdu script variants, status, government, and measurability", () => {
    const all = getAllLedgerPledges(true);
    const urHits = filterAndSortPledges(all, { q: "بنيادي مراكز" });
    expect(urHits.length).toBeGreaterThanOrEqual(1);

    const vagueHits = filterAndSortPledges(all, { measurable: "vague" });
    expect(vagueHits.length).toBeGreaterThanOrEqual(1);
    expect(vagueHits.every((p) => !p.measurable)).toBe(true);

    const kpTotals = computeTotals(all.filter((p) => p.governmentId === "kp"));
    expect(kpTotals.total).toBeGreaterThanOrEqual(1);
  });

  it("resolves pledge by code and surfaces public corrections", () => {
    expect(getPledgeByCode("MNS-FED-0001")?.sectorId).toBe("economy");
    expect(getCorrectionsLog().length).toBeGreaterThanOrEqual(1);
  });
});
