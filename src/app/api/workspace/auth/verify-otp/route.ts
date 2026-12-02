import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { getUserByEmail, saveUserTotpSecret } from "@/db/workspace-store";
import {
  constantTimeEqualHex,
  decryptSecret,
  encryptSecret,
  hashOtp,
  signToken,
  verifySignedToken,
} from "@/lib/auth/crypto";
import {
  attachSessionCookie,
  createSessionCookieValue,
  OTP_CHALLENGE_COOKIE,
  requiresTwoFactor,
  type OtpChallengeToken,
} from "@/lib/auth/session";
import {
  buildOtpAuthUri,
  formatTotpSecretForDisplay,
  generateTotpSecret,
  generateTotpToken,
} from "@/lib/auth/totp";

const VerifyOtpSchema = z.object({
  email: z.string().email().optional(),
  otpCode: z.string().min(6).max(12).optional(),
  magicToken: z.string().optional(),
});

export async function POST(req: NextRequest) {
  try {
    const body = VerifyOtpSchema.parse(await req.json());
    let email = body.email?.trim().toLowerCase() ?? "";
    let providedCode = body.otpCode?.replace(/\s+/g, "") ?? "";

    if (body.magicToken) {
      const magic = verifySignedToken<{
        email: string;
        otpCode: string;
        exp: number;
        kind: string;
      }>(body.magicToken);
      if (!magic || magic.kind !== "magic_link" || magic.exp <= Date.now()) {
        return NextResponse.json({ error: "Invalid or expired magic link." }, { status: 401 });
      }
      email = magic.email;
      providedCode = magic.otpCode;
    } else {
      const challengeCookie = req.cookies.get(OTP_CHALLENGE_COOKIE)?.value;
      const challenge = verifySignedToken<OtpChallengeToken>(challengeCookie);
      if (!challenge || challenge.exp <= Date.now()) {
        return NextResponse.json({ error: "OTP challenge expired. Request a new code." }, { status: 401 });
      }
      if (!email) email = challenge.email;
      const providedHash = hashOtp(email, providedCode);
      if (challenge.email !== email || !constantTimeEqualHex(challenge.otpHash, providedHash)) {
        return NextResponse.json({ error: "Incorrect OTP verification code." }, { status: 401 });
      }
    }

    const user = await getUserByEmail(email);
    if (!user || !user.active) {
      return NextResponse.json({ error: "Account not found or inactive." }, { status: 403 });
    }

    const needs2fa = requiresTwoFactor(user.roles);

    if (!needs2fa) {
      const cookieVal = createSessionCookieValue({
        userId: user.id,
        email: user.email,
        roles: user.roles,
        twoFactorVerified: true,
      });
      const res = NextResponse.json({
        ok: true,
        status: "authenticated",
        roles: user.roles,
      });
      attachSessionCookie(res, cookieVal);
      res.cookies.delete(OTP_CHALLENGE_COOKIE);
      return res;
    }

    // Privileged roles (`journalist`, `editor`, `admin`) MUST complete RFC 6238 TOTP 2FA.
    let pendingSecret: string | null = null;
    if (!user.totpEnabled) {
      pendingSecret =
        (user.totpSecretEnc ? decryptSecret(user.totpSecretEnc) : null) ?? generateTotpSecret();
      await saveUserTotpSecret({
        userId: user.id,
        totpSecretEnc: encryptSecret(pendingSecret),
        enable: false,
      });
    }

    const pendingSessionCookie = createSessionCookieValue({
      userId: user.id,
      email: user.email,
      roles: user.roles,
      twoFactorVerified: false,
    });

    const enrollProof = pendingSecret
      ? signToken({ userId: user.id, secret: pendingSecret, exp: Date.now() + 900_000 })
      : null;

    const isLocalSandbox =
      !process.env.RESEND_API_KEY?.trim() &&
      !(process.env.NODE_ENV === "production" && process.env.APP_ENV === "production");

    const activeSecretForDevHint =
      pendingSecret ?? (user.totpSecretEnc ? decryptSecret(user.totpSecretEnc) : null);

    const res = NextResponse.json({
      ok: true,
      status: user.totpEnabled ? "totp_challenge" : "totp_enroll",
      roles: user.roles,
      ...(pendingSecret
        ? {
            enrollment: {
              manualSecret: formatTotpSecretForDisplay(pendingSecret),
              otpAuthUri: buildOtpAuthUri({ email: user.email, secret: pendingSecret }),
              enrollProof,
            },
          }
        : {}),
      ...(isLocalSandbox && activeSecretForDevHint
        ? { sandboxTotpHint: generateTotpToken(activeSecretForDevHint) }
        : {}),
    });

    attachSessionCookie(res, pendingSessionCookie);
    res.cookies.delete(OTP_CHALLENGE_COOKIE);
    return res;
  } catch (err) {
    const msg = err instanceof Error ? err.message : "OTP verification failed.";
    return NextResponse.json({ error: msg }, { status: 400 });
  }
}
