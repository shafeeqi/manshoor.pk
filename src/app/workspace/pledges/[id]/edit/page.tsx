import React from "react";
import { notFound } from "next/navigation";
import {
  getWorkspaceOverview,
  getWorkspacePledgeDetail,
  listManifestos,
} from "@/db/workspace-store";
import { requireVerifiedWorkspaceSession } from "@/lib/auth/session";
import { canPerformAction } from "@/lib/workflow";
import { WorkspaceShell } from "@/components/workspace/WorkspaceShell";
import { EditPledgeClient } from "@/components/workspace/EditPledgeClient";

export const dynamic = "force-dynamic";

export default async function WorkspaceEditPledgePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await requireVerifiedWorkspaceSession();
  const { id } = await params;
  const [overview, detail, manifestos] = await Promise.all([
    getWorkspaceOverview(),
    getWorkspacePledgeDetail(id),
    listManifestos(),
  ]);

  if (!detail) {
    notFound();
  }

  const manifesto = manifestos.find((m) => m.id === detail.pledge.manifestoId);

  return (
    <WorkspaceShell
      user={session}
      currentPath={`/workspace/pledges/${id}/edit`}
      launchEnabled={overview.launchEnabled}
    >
      <EditPledgeClient
        pledge={detail.pledge}
        manifestoFileKey={manifesto?.fileKey ?? `${detail.pledge.manifestoId}.pdf`}
        canEdit={canPerformAction(session.roles, "edit_extracted_pledge")}
        canMarkChecked={canPerformAction(session.roles, "check_extraction")}
        otherPledges={detail.allPledgesForDuplicateCheck}
      />
    </WorkspaceShell>
  );
}
