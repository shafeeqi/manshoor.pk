import React from "react";
import { notFound } from "next/navigation";
import {
  getWorkspaceOverview,
  getWorkspacePledgeDetail,
  getWorkspaceSettings,
} from "@/db/workspace-store";
import { requireVerifiedWorkspaceSession } from "@/lib/auth/session";
import { canPerformAction } from "@/lib/workflow";
import { WorkspaceShell } from "@/components/workspace/WorkspaceShell";
import { VerifyPledgeClient } from "@/components/workspace/VerifyPledgeClient";

export const dynamic = "force-dynamic";

export default async function WorkspaceVerifyPledgePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await requireVerifiedWorkspaceSession();
  const { id } = await params;
  const [overview, detail, settings] = await Promise.all([
    getWorkspaceOverview(),
    getWorkspacePledgeDetail(id),
    getWorkspaceSettings(),
  ]);

  if (!detail) {
    notFound();
  }

  return (
    <WorkspaceShell
      user={session}
      currentPath={`/workspace/verify/${id}`}
      launchEnabled={overview.launchEnabled}
    >
      <VerifyPledgeClient
        pledge={detail.pledge}
        evidence={detail.evidence}
        proposals={detail.proposals}
        currentUserId={session.userId}
        canVerify={canPerformAction(session.roles, "propose_status")}
        statusRules={settings.status_rules}
      />
    </WorkspaceShell>
  );
}
