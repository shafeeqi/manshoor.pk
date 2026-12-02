import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import {
  addAppendOnlyEvidence,
  bulkImportWorkspacePledges,
  createStatusProposal,
  declarePledgeRecusal,
  getMonthlyThroughputReport,
  getWorkspacePledgeDetail,
  listAuditLogs,
  listWorkspacePledges,
  listWorkspaceUsers,
  reviewStatusProposal,
  toSafeUserView,
  updateUserByAdmin,
} from "@/db/workspace-store";

let tempDir: string;
let prevWorkspaceFile: string | undefined;

beforeAll(async () => {
  tempDir = await fs.mkdtemp(path.join(os.tmpdir(), "manshoor-ws-"));
  prevWorkspaceFile = process.env.WORKSPACE_DATA_FILE;
  process.env.WORKSPACE_DATA_FILE = path.join(tempDir, "workspace-db.json");
});

afterAll(async () => {
  if (prevWorkspaceFile === undefined) {
    delete process.env.WORKSPACE_DATA_FILE;
  } else {
    process.env.WORKSPACE_DATA_FILE = prevWorkspaceFile;
  }
  await fs.rm(tempDir, { recursive: true, force: true });
});

describe("Phase 3 Verification Workspace — Two-Tier Rules, Evidence & Safety", () => {
  it("enforces two-tier approval, evidence rules, recusal, identity protection, and privacy", async () => {
    const users = await listWorkspaceUsers();
    const admin = users.find((u) => u.roles.includes("admin"))!;
    const researcher = users.find((u) => u.roles.includes("research_consultant"))!;
    const innovator = users.find((u) => u.roles.includes("civic_innovator"))!;
    const journalist1 = users.find((u) => u.email === "journalist1@manshoor.pk")!;
    const journalist2 = users.find((u) => u.email === "journalist2@manshoor.pk")!;

    // 1. Bulk import always forces 'unverified' + 'extracted'
    const imported = await bulkImportWorkspacePledges({
      actorId: researcher.id,
      actorRoles: researcher.roles,
      items: [
        {
          code: "MNS-FED-0999",
          manifestoId: "pmln-2024",
          page: "21",
          quoteOriginal: "Establish 100 mobile health units across remote districts by 2027.",
          quoteLanguage: "en",
          summaryEn: "Establish 100 mobile health units across remote districts by 2027.",
          summaryUr: "2027 تک دور دراز اضلاع میں 100 موبائل ہیلتھ یونٹس کا قیام۔",
          governmentId: "federal",
          sectorId: "health",
        },
      ],
    });
    expect(imported.imported).toBe(1);

    const pledges = await listWorkspacePledges();
    const target = pledges.find((p) => p.code === "MNS-FED-0999")!;
    expect(target.publicStatus).toBe("unverified");

    // 2. Research Consultant cannot propose status
    await expect(
      createStatusProposal({
        actorId: researcher.id,
        actorRoles: researcher.roles,
        pledgeId: target.id,
        toStatus: "fulfilled",
        rationaleEn: "Should fail",
        rationaleUr: "ناکام",
        evidenceIds: [],
      })
    ).rejects.toThrow(/403/);

    // 3. Innovator adds 1 primary official evidence record
    const ev1 = await addAppendOnlyEvidence({
      actorId: innovator.id,
      actorRoles: innovator.roles,
      pledgeId: target.id,
      input: {
        sourceType: "budget_document",
        title: "Federal PSDP Health Allocation 2026",
        url: "https://pc.gov.pk/",
        archivedUrl: null,
        publisher: "Planning Commission",
        publishedDate: "2026-06-15",
        accessedDate: "2026-10-01",
        excerpt: "Funds allocated for first 35 mobile clinics.",
        page: "44",
        language: "en",
        relation: "partially_supports",
        isPrimaryOfficialSource: true,
      },
    });

    // 4. Attempting 'fulfilled' with only 1 source fails evidence-before-status rule (>=2 required)
    await expect(
      createStatusProposal({
        actorId: innovator.id,
        actorRoles: innovator.roles,
        pledgeId: target.id,
        toStatus: "fulfilled",
        rationaleEn: "Should require 2 sources",
        rationaleUr: "دو ذرائع درکار ہیں",
        evidenceIds: [ev1.id],
      })
    ).rejects.toThrow(/requires at least 2 source/);

    // 5. Proposing 'partially_fulfilled' with 1 primary official source succeeds
    const proposal = await createStatusProposal({
      actorId: innovator.id,
      actorRoles: innovator.roles,
      pledgeId: target.id,
      toStatus: "partially_fulfilled",
      rationaleEn: "First tranche funded in PSDP 2026; 35 of 100 clinics procured.",
      rationaleUr: "پی ایس ڈی پی 2026 میں ابتدائی فنڈز جاری، 100 میں سے 35 کلینکس خریدے گئے۔",
      evidenceIds: [ev1.id],
    });
    expect(proposal.state).toBe("pending");

    // 6. Proposer cannot approve their own proposal EVEN if given journalist role
    await expect(
      reviewStatusProposal({
        reviewerId: innovator.id,
        reviewerRoles: ["civic_innovator", "journalist"],
        reviewerActive: true,
        proposalId: proposal.id,
        decision: "approved",
        reviewNotes: "Self approve attempt",
      })
    ).rejects.toThrow(/proposer cannot review their own proposal/i);

    // 7. Non-journalist cannot review
    await expect(
      reviewStatusProposal({
        reviewerId: admin.id,
        reviewerRoles: ["admin", "editor"],
        reviewerActive: true,
        proposalId: proposal.id,
        decision: "approved",
        reviewNotes: "Admin without journalist role",
      })
    ).rejects.toThrow(/Journalist role/i);

    // 8. Recused journalist cannot review
    await declarePledgeRecusal({
      actorId: journalist1.id,
      actorRoles: journalist1.roles,
      pledgeId: target.id,
      reason: "Family member advises health procurement committee.",
    });
    await expect(
      reviewStatusProposal({
        reviewerId: journalist1.id,
        reviewerRoles: journalist1.roles,
        reviewerActive: true,
        proposalId: proposal.id,
        decision: "approved",
        reviewNotes: "Recused attempt",
      })
    ).rejects.toThrow(/recusal/i);

    // 9. Distinct un-recused Journalist approves -> immutable status_changes + updated publicStatus
    const change = await reviewStatusProposal({
      reviewerId: journalist2.id,
      reviewerRoles: journalist2.roles,
      reviewerActive: true,
      proposalId: proposal.id,
      decision: "approved",
      reviewNotes: "Verified against PSDP allocation table.",
    });
    expect(change.decision).toBe("approved");
    expect(change.toStatus).toBe("partially_fulfilled");

    const updatedDetail = await getWorkspacePledgeDetail(target.id);
    expect(updatedDetail?.pledge.publicStatus).toBe("partially_fulfilled");
    expect(updatedDetail?.statusChanges.length).toBe(1);

    // 10. Safety identity protection + gender privacy check
    await updateUserByAdmin({
      actorId: admin.id,
      actorRoles: admin.roles,
      targetUserId: journalist2.id,
      patch: { hideIdentityOverride: true },
    });
    const refreshedUsers = await listWorkspaceUsers();
    const hiddenJ2 = refreshedUsers.find((u) => u.id === journalist2.id)!;
    const safeView = toSafeUserView(hiddenJ2);
    expect(safeView.publicAttributionPreview).toBe("Manshoor Verification Team");
    expect("gender" in safeView).toBe(false);
    expect("totpSecretEnc" in safeView).toBe(false);

    const report = await getMonthlyThroughputReport();
    expect(report.genderCohorts.woman).toBeGreaterThanOrEqual(4);
    expect(report.genderCohorts.womenSharePercent).toBeGreaterThanOrEqual(40);

    const logs = await listAuditLogs();
    expect(logs.some((l) => l.action === "status.approved")).toBe(true);
    expect(logs.some((l) => l.action === "user.safety_identity_override")).toBe(true);
  });
});
