/**
 * Sends workspace OTP / magic-link emails via Resend when RESEND_API_KEY is configured.
 * In non-production local environments without RESEND_API_KEY, returns a sandbox preview token
 * so local developers and automated tests can complete OTP + TOTP 2FA verification offline.
 */
export async function sendWorkspaceOtpEmail(params: {
  to: string;
  otpCode: string;
  magicLinkUrl: string;
}): Promise<{ delivered: boolean; provider: "resend" | "local_sandbox"; sandboxOtp?: string }> {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  const from = process.env.EMAIL_FROM?.trim() || "noreply@manshoor.pk";

  if (!apiKey) {
    if (process.env.NODE_ENV === "production" && process.env.APP_ENV === "production") {
      throw new Error("RESEND_API_KEY must be configured in production.");
    }
    return {
      delivered: false,
      provider: "local_sandbox",
      sandboxOtp: params.otpCode,
    };
  }

  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from,
      to: [params.to],
      subject: "Your manshoor.pk Workspace Sign-In Code",
      text: [
        `Your one-time sign-in code for manshoor.pk Workspace is: ${params.otpCode}`,
        "",
        `Or click this link within 15 minutes:`,
        params.magicLinkUrl,
        "",
        "If you did not request this login, ignore this email.",
      ].join("\n"),
    }),
  });

  if (!res.ok) {
    const body = await res.text().catch(() => "");
    throw new Error(`Email delivery failed (${res.status}): ${body.slice(0, 160)}`);
  }

  return { delivered: true, provider: "resend" };
}
