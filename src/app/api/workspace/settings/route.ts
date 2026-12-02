import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import {
  getWorkspaceSettings,
  updateWorkspaceSetting,
  type WorkspaceSettingsMap,
} from "@/db/workspace-store";
import { handleServiceError, requireApiWorkspaceUser } from "@/lib/auth/api-guard";

const SettingUpdateSchema = z.object({
  key: z.enum([
    "launch_enabled",
    "funder_ack_enabled",
    "numeral_style",
    "whatsapp_channel_url",
    "status_rules",
    "methodology_content",
  ]),
  value: z.unknown(),
});

export async function GET() {
  const auth = await requireApiWorkspaceUser();
  if (!auth.ok) return auth.response;
  const settings = await getWorkspaceSettings();
  return NextResponse.json({ settings });
}

export async function PATCH(req: NextRequest) {
  const auth = await requireApiWorkspaceUser();
  if (!auth.ok) return auth.response;

  try {
    const body = SettingUpdateSchema.parse(await req.json());
    await updateWorkspaceSetting({
      actorId: auth.ctx.session.userId,
      actorRoles: auth.ctx.session.roles,
      key: body.key,
      value: body.value as WorkspaceSettingsMap[typeof body.key],
    });
    return NextResponse.json({ ok: true });
  } catch (err) {
    return handleServiceError(err);
  }
}
