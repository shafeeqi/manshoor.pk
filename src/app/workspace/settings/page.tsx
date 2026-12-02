import React from "react";
import { redirect } from "next/navigation";
import { getWorkspaceOverview, getWorkspaceSettings } from "@/db/workspace-store";
import { requireVerifiedWorkspaceSession } from "@/lib/auth/session";
import { canPerformAction } from "@/lib/workflow";
import { WorkspaceShell } from "@/components/workspace/WorkspaceShell";
import { SettingsClient } from "@/components/workspace/SettingsClient";

export const dynamic = "force-dynamic";

export default async function WorkspaceSettingsPage() {
  const session = await requireVerifiedWorkspaceSession();
  if (!canPerformAction(session.roles, "manage_settings")) {
    redirect("/workspace");
  }

  const [overview, settings] = await Promise.all([
    getWorkspaceOverview(),
    getWorkspaceSettings(),
  ]);

  return (
    <WorkspaceShell
      user={session}
      currentPath="/workspace/settings"
      launchEnabled={overview.launchEnabled}
    >
      <SettingsClient initial={settings} />
    </WorkspaceShell>
  );
}
