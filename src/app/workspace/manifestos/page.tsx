import React from "react";
import { getWorkspaceOverview, listManifestos } from "@/db/workspace-store";
import { requireVerifiedWorkspaceSession } from "@/lib/auth/session";
import { canPerformAction } from "@/lib/workflow";
import { WorkspaceShell } from "@/components/workspace/WorkspaceShell";
import { ManifestosClient } from "@/components/workspace/ManifestosClient";

export const dynamic = "force-dynamic";

export default async function WorkspaceManifestosPage() {
  const session = await requireVerifiedWorkspaceSession();
  const [overview, manifestos] = await Promise.all([
    getWorkspaceOverview(),
    listManifestos(),
  ]);

  return (
    <WorkspaceShell
      user={session}
      currentPath="/workspace/manifestos"
      launchEnabled={overview.launchEnabled}
    >
      <ManifestosClient
        manifestos={manifestos}
        canUpload={canPerformAction(session.roles, "edit_extracted_pledge")}
      />
    </WorkspaceShell>
  );
}
