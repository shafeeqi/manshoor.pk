import React from "react";
import {
  getWorkspaceOverview,
  listDigestsAndRecentChanges,
  listWorkspacePledges,
} from "@/db/workspace-store";
import { requireVerifiedWorkspaceSession } from "@/lib/auth/session";
import { canPerformAction } from "@/lib/workflow";
import { WorkspaceShell } from "@/components/workspace/WorkspaceShell";
import { CorrectionsClient } from "@/components/workspace/CorrectionsClient";

export const dynamic = "force-dynamic";

export default async function WorkspaceCorrectionsPage() {
  const session = await requireVerifiedWorkspaceSession();
  const [overview, pledges, digestData] = await Promise.all([
    getWorkspaceOverview(),
    listWorkspacePledges(),
    listDigestsAndRecentChanges(),
  ]);

  return (
    <WorkspaceShell
      user={session}
      currentPath="/workspace/corrections"
      launchEnabled={overview.launchEnabled}
    >
      <CorrectionsClient
        pledges={pledges}
        pastCorrections={digestData.recentChanges.filter((c) => c.isCorrection)}
        canCreate={canPerformAction(session.roles, "create_correction")}
      />
    </WorkspaceShell>
  );
}
