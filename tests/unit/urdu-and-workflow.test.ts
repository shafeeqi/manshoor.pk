import { describe, expect, it } from "vitest";
import { matchesUrduQuery, normalizeUrdu } from "@/lib/urdu";
import {
  canPerformAction,
  canReviewProposal,
  formatVerifierAttribution,
  validateStatusProposal,
} from "@/lib/workflow";

describe("Urdu search normalization", () => {
  it("normalizes Arabic/Urdu script variants, diacritics, and tatweel", () => {
    expect(normalizeUrdu("پاکِستان كے تمام اسكولوں ميں ہسپتال")).toBe(
      "پاکستان کے تمام اسکولوں میں ہسپتال"
    );
    expect(normalizeUrdu("تعليـــم اور صحّت")).toBe("تعلیم اور صحت");
    expect(normalizeUrdu("أخبار إسلام آباد")).toBe("اخبار اسلام اباد");
  });

  it("matches Urdu queries across script variants", () => {
    const target = "دیہی علاقوں میں بنیادی مراکزِ صحت کی بحالی";
    expect(matchesUrduQuery("بنيادي مراكز صحت", target)).toBe(true);
    expect(matchesUrduQuery("بجلی", target)).toBe(false);
  });
});

describe("Status proposal & evidence rules", () => {
  it("blocks fulfilled status without primary official + independent source", () => {
    const onlyNews = validateStatusProposal("fulfilled", [
      { id: "e1", isPrimaryOfficialSource: false, publishedDate: "2025-08-01" },
      { id: "e2", isPrimaryOfficialSource: false, publishedDate: "2025-08-05" },
    ]);
    expect(onlyNews.ok).toBe(false);

    const onlyOneOfficial = validateStatusProposal("fulfilled", [
      { id: "e1", isPrimaryOfficialSource: true, publishedDate: "2025-08-01" },
    ]);
    expect(onlyOneOfficial.ok).toBe(false);

    const valid = validateStatusProposal("fulfilled", [
      { id: "e1", isPrimaryOfficialSource: true, publishedDate: "2025-08-01" },
      { id: "e2", isPrimaryOfficialSource: false, publishedDate: "2025-08-05" },
    ]);
    expect(valid.ok).toBe(true);
  });

  it("blocks non-correction proposals targeting unverified", () => {
    expect(validateStatusProposal("unverified", [], undefined, false).ok).toBe(false);
    expect(validateStatusProposal("unverified", [], undefined, true).ok).toBe(true);
  });
});

describe("Two-tier verification & RBAC", () => {
  it("prevents proposer from approving their own proposal", () => {
    const res = canReviewProposal({
      reviewerId: "u1",
      reviewerRoles: ["civic_innovator", "journalist"],
      reviewerActive: true,
      proposerId: "u1",
      recusedUserIds: [],
    });
    expect(res.ok).toBe(false);
  });

  it("requires active journalist role and no recusal", () => {
    expect(
      canReviewProposal({
        reviewerId: "u2",
        reviewerRoles: ["editor"],
        reviewerActive: true,
        proposerId: "u1",
        recusedUserIds: [],
      }).ok
    ).toBe(false);

    expect(
      canReviewProposal({
        reviewerId: "u2",
        reviewerRoles: ["journalist"],
        reviewerActive: true,
        proposerId: "u1",
        recusedUserIds: ["u2"],
      }).ok
    ).toBe(false);

    expect(
      canReviewProposal({
        reviewerId: "u2",
        reviewerRoles: ["journalist"],
        reviewerActive: true,
        proposerId: "u1",
        recusedUserIds: [],
      }).ok
    ).toBe(true);
  });

  it("enforces role capabilities and safety identity override", () => {
    expect(canPerformAction(["civic_innovator"], "review_status")).toBe(false);
    expect(canPerformAction(["journalist"], "review_status")).toBe(true);
    expect(canPerformAction(["research_consultant"], "edit_extracted_pledge")).toBe(true);

    expect(
      formatVerifierAttribution({
        fullName: "Ayesha Khan",
        displayName: "Ayesha K.",
        attributionPreference: "full_name",
        hideIdentityOverride: true,
      })
    ).toBe("Manshoor Verification Team");

    expect(
      formatVerifierAttribution({
        fullName: "Ayesha Khan",
        displayName: "Ayesha Khan",
        attributionPreference: "initials",
        hideIdentityOverride: false,
      })
    ).toBe("A.K.");
  });
});
