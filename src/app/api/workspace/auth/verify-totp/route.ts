import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { getUserById, saveUserTotpSecret } from "@/db/workspace-store";
import { decryptSecret, encryptSecret, verifySignedToken } from "@/lib/auth/crypto";
import {
  attachSessionCookie,
  createSessionCookieValue,
  getRawWorkspaceSession,
} from "@/lib/auth/session";
import { verifyTotpToken } from "@/lib/auth/totp";

const VerifyTotpSchema = z.object({
  code: z.string().min(6).max(8),
  enrollProof: z.string().optional(),
});

export async function POST(req: NextRequest) {
  try {
    const rawSession = await getRawWorkspaceSession();
    if (!rawSession) {
      return NextResponse.json(
        { error: "OTP session missing or expired. Sign in again." },
        { status: 401 }
      );
    }

    const body = VerifyTotpSchema.parse(await req.json());
    const user = await getUserById(rawSession.userId);
    if (!user || !user.active) {
      return NextResponse.json({ error: "Account not found or inactive." }, { status: 403 });
    }

    let secret: string | null = user.totpSecretEnc ? decryptSecret(user.totpSecretEnc) : null;
    if (!secret && body.enrollProof) {
      const parsed = verifySignedToken<{ userId: string; secret: string; exp: number }>(
        body.enrollProof
      );
      if (parsed && parsed.userId === user.id && parsed.exp > Date.now()) {
        secret = parsed.secret;
      }
    }

    if (!secret) {
      return NextResponse.json(
        { error: "TOTP secret is not initialized for this account." },
        { status: 400 }
      );
    }

    if (!verifyTotpToken(secret, body.code)) {
      return NextResponse.json(
        { error: "Invalid 6-digit authenticator code." },
        { status: 401 }
      );
    }

    if (!user.totpEnabled) {
      await saveUserTotpSecret({
        userId: user.id,
        totpSecretEnc: encryptSecret(secret),
        enable: true,
      });
    }

    const fullCookie = createSessionCookieValue({
      userId: user.id,
      email: user.email,
      roles: user.roles,
      twoFactorVerified: true,
    });

    const res = NextResponse.json({ ok: true, status: "authenticated", roles: user.roles });
    attachSessionCookie(res, fullCookie);
    return res;
  } catch (err) {
    const msg = err instanceof Error ? err.message : "2FA verification failed.";
    return NextResponse.json({ error: msg }, { status: 400 });
  }
}
