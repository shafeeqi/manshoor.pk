import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { getUserByEmail } from "@/db/workspace-store";
import { generateOtpCode, hashOtp, signToken } from "@/lib/auth/crypto";
import { sendWorkspaceOtpEmail } from "@/lib/auth/email";
import { OTP_CHALLENGE_COOKIE, type OtpChallengeToken } from "@/lib/auth/session";

const RequestSchema = z.object({
  email: z.string().email(),
});

export async function POST(req: NextRequest) {
  try {
    const body = RequestSchema.parse(await req.json());
    const normalizedEmail = body.email.trim().toLowerCase();
    const user = await getUserByEmail(normalizedEmail);

    if (!user || !user.active) {
      // Uniform generic error timing/response without leaking extra metadata
      return NextResponse.json(
        { error: "No active workspace contributor account matches that email." },
        { status: 403 }
      );
    }

    const otpCode = generateOtpCode();
    const exp = Date.now() + 15 * 60 * 1000;
    const otpHash = hashOtp(normalizedEmail, otpCode);

    const challengeToken = signToken({
      email: normalizedEmail,
      otpHash,
      exp,
    } satisfies OtpChallengeToken);

    const magicToken = signToken({
      email: normalizedEmail,
      otpCode,
      exp,
      kind: "magic_link",
    });

    const appUrl = process.env.APP_URL?.replace(/\/+$/, "") || "http://localhost:3000";
    const magicLinkUrl = `${appUrl}/workspace/login?magic=${encodeURIComponent(magicToken)}`;

    const mail = await sendWorkspaceOtpEmail({
      to: normalizedEmail,
      otpCode,
      magicLinkUrl,
    });

    const res = NextResponse.json({
      ok: true,
      email: normalizedEmail,
      provider: mail.provider,
      ...(mail.sandboxOtp ? { sandboxOtp: mail.sandboxOtp, sandboxMagicToken: magicToken } : {}),
    });

    res.cookies.set(OTP_CHALLENGE_COOKIE, challengeToken, {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 900,
    });

    return res;
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Invalid request.";
    return NextResponse.json({ error: msg }, { status: 400 });
  }
}
