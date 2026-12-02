import React, { Suspense } from "react";
import { redirect } from "next/navigation";
import { listWorkspaceUsers } from "@/db/workspace-store";
import { getVerifiedWorkspaceSession } from "@/lib/auth/session";
import { LoginClient } from "@/components/workspace/LoginClient";

export const dynamic = "force-dynamic";

export default async function WorkspaceLoginPage() {
  const existing = await getVerifiedWorkspaceSession();
  if (existing) {
    redirect("/workspace");
  }

  const users = await listWorkspaceUsers();
  const allowSandboxHint =
    !process.env.RESEND_API_KEY?.trim() &&
    !(process.env.NODE_ENV === "production" && process.env.APP_ENV === "production");

  return (
    <Suspense fallback={<div className="p-8 text-center text-sm">Loading sign-in…</div>}>
      <LoginClient
        allowSandboxHint={allowSandboxHint}
        sandboxStaffEmails={users.map((u) => ({
          email: u.email,
          label: u.displayName,
          roles: u.roles.join("+"),
        }))}
      />
    </Suspense>
  );
}
