import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { NextResponse } from "next/server";
import type { Role } from "@/lib/workflow";
import { signToken, verifySignedToken } from "./crypto";

export const WORKSPACE_SESSION_COOKIE = "manshoor_ws_session";
export const OTP_CHALLENGE_COOKIE = "manshoor_otp_challenge";
export const TOTP_REQUIRED_ROLES: readonly Role[] = ["journalist", "editor", "admin"];
const SESSION_TTL_MS = 12 * 60 * 60 * 1000; // 12 hours

export interface OtpChallengeToken {
  email: string;
  otpHash: string;
  exp: number;
}

export interface WorkspaceSessionPayload {
  userId: string;
  email: string;
  roles: Role[];
  twoFactorVerified: boolean;
  exp: number;
}

export function requiresTwoFactor(roles: readonly Role[]): boolean {
  return roles.some((r) => TOTP_REQUIRED_ROLES.includes(r));
}

export function isSessionFullyAuthenticated(
  session: WorkspaceSessionPayload | null
): session is WorkspaceSessionPayload {
  if (!session) return false;
  if (session.exp <= Date.now()) return false;
  if (requiresTwoFactor(session.roles) && !session.twoFactorVerified) {
    return false;
  }
  return true;
}

export function createSessionCookieValue(params: {
  userId: string;
  email: string;
  roles: Role[];
  twoFactorVerified: boolean;
}): string {
  const payload: WorkspaceSessionPayload = {
    userId: params.userId,
    email: params.email,
    roles: params.roles,
    twoFactorVerified: params.twoFactorVerified,
    exp: Date.now() + SESSION_TTL_MS,
  };
  return signToken(payload);
}

export function attachSessionCookie(res: NextResponse, value: string): void {
  res.cookies.set(WORKSPACE_SESSION_COOKIE, value, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production" && process.env.APP_URL?.startsWith("https://"),
    path: "/",
    maxAge: Math.floor(SESSION_TTL_MS / 1000),
  });
}

export function clearSessionCookie(res: NextResponse): void {
  res.cookies.set(WORKSPACE_SESSION_COOKIE, "", {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
}

export async function getRawWorkspaceSession(): Promise<WorkspaceSessionPayload | null> {
  const store = await cookies();
  const cookie = store.get(WORKSPACE_SESSION_COOKIE)?.value;
  const parsed = verifySignedToken<WorkspaceSessionPayload>(cookie);
  if (!parsed || parsed.exp <= Date.now()) return null;
  return parsed;
}

export async function getVerifiedWorkspaceSession(): Promise<WorkspaceSessionPayload | null> {
  const parsed = await getRawWorkspaceSession();
  if (!isSessionFullyAuthenticated(parsed)) return null;
  return parsed;
}

export async function requireVerifiedWorkspaceSession(): Promise<WorkspaceSessionPayload> {
  const session = await getVerifiedWorkspaceSession();
  if (!session) {
    redirect("/workspace/login");
  }
  return session;
}
