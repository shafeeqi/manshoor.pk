/**
 * Verifies a Cloudflare Turnstile token when TURNSTILE_SECRET_KEY is configured.
 * In local dev/test without a secret key configured, logs sandbox pass-through.
 */
export async function verifyTurnstileToken(params: {
  token: string | null | undefined;
  remoteIp?: string | null;
}): Promise<{ ok: boolean; mode: "verified" | "sandbox_bypass"; error?: string }> {
  const secret = process.env.TURNSTILE_SECRET_KEY?.trim();
  if (!secret) {
    if (process.env.NODE_ENV === "production" && process.env.APP_ENV === "production") {
      return { ok: false, mode: "verified", error: "TURNSTILE_SECRET_KEY missing in production." };
    }
    return { ok: true, mode: "sandbox_bypass" };
  }

  if (!params.token?.trim()) {
    return { ok: false, mode: "verified", error: "Please complete the Turnstile verification challenge." };
  }

  const form = new URLSearchParams({
    secret,
    response: params.token.trim(),
  });
  if (params.remoteIp) {
    form.set("remoteip", params.remoteIp);
  }

  try {
    const res = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
      method: "POST",
      body: form,
    });
    const json = (await res.json()) as { success?: boolean };
    if (!json.success) {
      return { ok: false, mode: "verified", error: "Turnstile check failed. Please retry." };
    }
    return { ok: true, mode: "verified" };
  } catch {
    return { ok: false, mode: "verified", error: "Could not reach Turnstile verification service." };
  }
}
