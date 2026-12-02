import { NextResponse } from "next/server";
import { getUserById } from "@/db/workspace-store";
import {
  getVerifiedWorkspaceSession,
  type WorkspaceSessionPayload,
} from "./session";

export interface AuthenticatedApiContext {
  session: WorkspaceSessionPayload;
  userActive: boolean;
}

export async function requireApiWorkspaceUser(): Promise<
  { ok: true; ctx: AuthenticatedApiContext } | { ok: false; response: NextResponse }
> {
  const session = await getVerifiedWorkspaceSession();
  if (!session) {
    return {
      ok: false,
      response: NextResponse.json(
        { error: "Authentication (including TOTP 2FA where required) is required." },
        { status: 401 }
      ),
    };
  }

  const user = await getUserById(session.userId);
  if (!user || !user.active) {
    return {
      ok: false,
      response: NextResponse.json(
        { error: "Account is disabled or not found." },
        { status: 403 }
      ),
    };
  }

  return {
    ok: true,
    ctx: {
      session: { ...session, roles: user.roles },
      userActive: user.active,
    },
  };
}

export function handleServiceError(err: unknown): NextResponse {
  const msg = err instanceof Error ? err.message : "Unexpected workspace error.";
  const match = /^(\d{3}):\s*(.+)$/.exec(msg);
  if (match) {
    return NextResponse.json({ error: match[2] }, { status: Number(match[1]) });
  }
  return NextResponse.json({ error: msg }, { status: 400 });
}
