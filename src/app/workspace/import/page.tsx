import React from "react";
import { getWorkspaceOverview } from "@/db/workspace-store";
import { requireVerifiedWorkspaceSession } from "@/lib/auth/session";
import { canPerformAction } from "@/lib/workflow";
import { WorkspaceShell } from "@/components/workspace/WorkspaceShell";
import { ImportClient } from "@/components/workspace/ImportClient";

export const dynamic = "force-dynamic";

export default async function WorkspaceImportPage() {
  const session = await requireVerifiedWorkspaceSession();
  const overview = await getWorkspaceOverview();

  return (
    <WorkspaceShell
      user={session}
      currentPath="/workspace/import"
      launchEnabled={overview.launchEnabled}
    >
      <ImportClient canImport={canPerformAction(session.roles, "edit_extracted_pledge")} />
    </WorkspaceShell>
  );
}
