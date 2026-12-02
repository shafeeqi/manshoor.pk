import React from "react";
import { notFound } from "next/navigation";
import {
  getWorkspaceOverview,
  getWorkspacePledgeDetail,
  listWorkspaceUsers,
  resolvePublicAttribution,
} from "@/db/workspace-store";
import { requireVerifiedWorkspaceSession } from "@/lib/auth/session";
import { WorkspaceShell } from "@/components/workspace/WorkspaceShell";
import { ReviewPledgeClient } from "@/components/workspace/ReviewPledgeClient";

export const dynamic = "force-dynamic";

export default async function WorkspaceReviewPledgePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await requireVerifiedWorkspaceSession();
  const { id } = await params;
  const [overview, detail, users] = await Promise.all([
    getWorkspaceOverview(),
    getWorkspacePledgeDetail(id),
    listWorkspaceUsers(),
  ]);

  if (!detail) {
    notFound();
  }

  const proposerNames: Record<string, string> = {};
  for (const u of users) {
    proposerNames[u.id] = resolvePublicAttribution(u);
  }

  return (
    <WorkspaceShell
      user={session}
      currentPath={`/workspace/review/${id}`}
      launchEnabled={overview.launchEnabled}
    >
      <ReviewPledgeClient
        pledge={detail.pledge}
        evidence={detail.evidence}
        proposals={detail.proposals}
        statusChanges={detail.statusChanges}
        recusedUserIds={detail.recusals.map((r) => r.userId)}
        currentUserId={session.userId}
        currentUserRoles={session.roles}
        proposerNames={proposerNames}
      />
    </WorkspaceShell>
  );
}
