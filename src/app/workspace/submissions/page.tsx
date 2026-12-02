import React from "react";
import { getWorkspaceOverview, listSubmissions } from "@/db/workspace-store";
import { requireVerifiedWorkspaceSession } from "@/lib/auth/session";
import { canPerformAction } from "@/lib/workflow";
import { WorkspaceShell } from "@/components/workspace/WorkspaceShell";
import { SubmissionsClient } from "@/components/workspace/SubmissionsClient";

export const dynamic = "force-dynamic";

export default async function WorkspaceSubmissionsPage() {
  const session = await requireVerifiedWorkspaceSession();
  const [overview, submissions] = await Promise.all([
    getWorkspaceOverview(),
    listSubmissions(),
  ]);

  return (
    <WorkspaceShell
      user={session}
      currentPath="/workspace/submissions"
      launchEnabled={overview.launchEnabled}
    >
      <SubmissionsClient
        submissions={submissions}
        canTriage={canPerformAction(session.roles, "claim_pledge")}
      />
    </WorkspaceShell>
  );
}
