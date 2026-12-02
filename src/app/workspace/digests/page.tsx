import React from "react";
import { getWorkspaceOverview, listDigestsAndRecentChanges } from "@/db/workspace-store";
import { requireVerifiedWorkspaceSession } from "@/lib/auth/session";
import { canPerformAction } from "@/lib/workflow";
import { WorkspaceShell } from "@/components/workspace/WorkspaceShell";
import { DigestsClient } from "@/components/workspace/DigestsClient";

export const dynamic = "force-dynamic";

export default async function WorkspaceDigestsPage() {
  const session = await requireVerifiedWorkspaceSession();
  const [overview, digestData] = await Promise.all([
    getWorkspaceOverview(),
    listDigestsAndRecentChanges(),
  ]);

  return (
    <WorkspaceShell
      user={session}
      currentPath="/workspace/digests"
      launchEnabled={overview.launchEnabled}
    >
      <DigestsClient
        digests={digestData.digests}
        recentChanges={digestData.recentChanges}
        canPublish={canPerformAction(session.roles, "manage_settings")}
      />
    </WorkspaceShell>
  );
}
