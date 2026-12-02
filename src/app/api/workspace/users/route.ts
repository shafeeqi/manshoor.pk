import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { listWorkspaceUsers, toSafeUserView, updateUserByAdmin } from "@/db/workspace-store";
import { handleServiceError, requireApiWorkspaceUser } from "@/lib/auth/api-guard";
import { canPerformAction } from "@/lib/workflow";

const UpdateUserSchema = z.object({
  userId: z.string().uuid(),
  roles: z
    .array(
      z.enum([
        "admin",
        "editor",
        "research_consultant",
        "civic_innovator",
        "journalist",
        "cso_partner",
      ])
    )
    .min(1)
    .optional(),
  attributionPreference: z.enum(["full_name", "first_name", "initials", "team_only"]).optional(),
  hideIdentityOverride: z.boolean().optional(),
  active: z.boolean().optional(),
});

export async function GET() {
  const auth = await requireApiWorkspaceUser();
  if (!auth.ok) return auth.response;
  if (!canPerformAction(auth.ctx.session.roles, "manage_users")) {
    return NextResponse.json({ error: "Admin role required." }, { status: 403 });
  }
  const users = await listWorkspaceUsers();
  return NextResponse.json({ users: users.map(toSafeUserView) });
}

export async function PATCH(req: NextRequest) {
  const auth = await requireApiWorkspaceUser();
  if (!auth.ok) return auth.response;

  try {
    const body = UpdateUserSchema.parse(await req.json());
    await updateUserByAdmin({
      actorId: auth.ctx.session.userId,
      actorRoles: auth.ctx.session.roles,
      targetUserId: body.userId,
      patch: {
        roles: body.roles,
        attributionPreference: body.attributionPreference,
        hideIdentityOverride: body.hideIdentityOverride,
        active: body.active,
      },
    });
    return NextResponse.json({ ok: true });
  } catch (err) {
    return handleServiceError(err);
  }
}
