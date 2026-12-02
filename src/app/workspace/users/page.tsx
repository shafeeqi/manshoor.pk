import React from "react";
import { redirect } from "next/navigation";
import { getWorkspaceOverview, listWorkspaceUsers, toSafeUserView } from "@/db/workspace-store";
import { requireVerifiedWorkspaceSession } from "@/lib/auth/session";
import { canPerformAction } from "@/lib/workflow";
import { WorkspaceShell } from "@/components/workspace/WorkspaceShell";
import { UsersClient } from "@/components/workspace/UsersClient";

export const dynamic = "force-dynamic";

export default async function WorkspaceUsersPage() {
  const session = await requireVerifiedWorkspaceSession();
  if (!canPerformAction(session.roles, "manage_users")) {
    redirect("/workspace");
  }

  const [overview, users] = await Promise.all([
    getWorkspaceOverview(),
    listWorkspaceUsers(),
  ]);

  return (
    <WorkspaceShell
      user={session}
      currentPath="/workspace/users"
      launchEnabled={overview.launchEnabled}
    >
      <UsersClient users={users.map(toSafeUserView)} />
    </WorkspaceShell>
  );
}
