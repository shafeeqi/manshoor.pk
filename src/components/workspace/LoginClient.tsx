"use client";

import React from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ChamakPatti, ManshoorLogo } from "@/components/ornaments";

interface LoginClientProps {
  sandboxStaffEmails: Array<{ email: string; label: string; roles: string }>;
  allowSandboxHint: boolean;
}

export function LoginClient({ sandboxStaffEmails, allowSandboxHint }: LoginClientProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const magicParam = searchParams.get("magic");

  const [step, setStep] = React.useState<"email" | "otp" | "totp">("email");
  const [email, setEmail] = React.useState("journalist1@manshoor.pk");
  const [otpCode, setOtpCode] = React.useState("");
  const [totpCode, setTotpCode] = React.useState("");
  const [enrollData, setEnrollData] = React.useState<{
    manualSecret: string;
    otpAuthUri: string;
    enrollProof: string | null;
  } | null>(null);
  const [sandboxOtp, setSandboxOtp] = React.useState<string | null>(null);
  const [sandboxTotpHint, setSandboxTotpHint] = React.useState<string | null>(null);
  const [statusMsg, setStatusMsg] = React.useState<string | null>(null);
  const [errorMsg, setErrorMsg] = React.useState<string | null>(null);
  const [busy, setBusy] = React.useState(false);

  React.useEffect(() => {
    if (!magicParam) return;
    let active = true;
    (async () => {
      setBusy(true);
      const res = await fetch("/api/workspace/auth/verify-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ magicToken: magicParam }),
      });
      const data = await res.json();
      if (!active) return;
      setBusy(false);
      if (!res.ok) {
        setErrorMsg(data.error || "Magic link failed.");
        return;
      }
      if (data.status === "authenticated") {
        router.push("/workspace");
        router.refresh();
      } else {
        setEnrollData(data.enrollment ?? null);
        setSandboxTotpHint(data.sandboxTotpHint ?? null);
        setStep("totp");
      }
    })();
    return () => {
      active = false;
    };
  }, [magicParam, router]);

  async function handleRequestOtp(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setErrorMsg(null);
    setStatusMsg(null);

    const res = await fetch("/api/workspace/auth/request-otp", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email }),
    });
    const data = await res.json();
    setBusy(false);

    if (!res.ok) {
      setErrorMsg(data.error || "Failed to send OTP.");
      return;
    }

    setSandboxOtp(data.sandboxOtp ?? null);
    setStatusMsg(`6-digit OTP issued for ${data.email}. Enter it below.`);
    setStep("otp");
  }

  async function handleVerifyOtp(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setErrorMsg(null);

    const res = await fetch("/api/workspace/auth/verify-otp", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, otpCode }),
    });
    const data = await res.json();
    setBusy(false);

    if (!res.ok) {
      setErrorMsg(data.error || "Invalid OTP code.");
      return;
    }

    if (data.status === "authenticated") {
      router.push("/workspace");
      router.refresh();
      return;
    }

    setEnrollData(data.enrollment ?? null);
    setSandboxTotpHint(data.sandboxTotpHint ?? null);
    setStatusMsg(
      data.status === "totp_enroll"
        ? "Privileged role requires TOTP 2FA enrollment before access."
        : "Enter the 6-digit code from your authenticator app."
    );
    setStep("totp");
  }

  async function handleVerifyTotp(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setErrorMsg(null);

    const res = await fetch("/api/workspace/auth/verify-totp", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        code: totpCode,
        enrollProof: enrollData?.enrollProof ?? undefined,
      }),
    });
    const data = await res.json();
    setBusy(false);

    if (!res.ok) {
      setErrorMsg(data.error || "Invalid authenticator code.");
      return;
    }

    router.push("/workspace");
    router.refresh();
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-[var(--md-surface)] px-4 py-10">
      <div className="w-full max-w-lg overflow-hidden rounded-[28px] border border-[var(--md-outline-variant)] bg-[var(--md-surface-container-low)] shadow-[var(--md-elevation-2)]">
        <ChamakPatti heightClass="h-1.5" />
        <div className="space-y-5 p-6 sm:p-8">
          <div className="flex items-center justify-between gap-3">
            <ManshoorLogo compact />
            <span className="rounded-full bg-[var(--md-primary-container)] px-3 py-1 text-xs font-bold text-[var(--md-on-primary-container)]">
              Staff Sign-In
            </span>
          </div>

          <div>
            <h1 className="text-xl font-bold">manshoor.pk Verification Workspace</h1>
            <p className="mt-1 text-xs text-[var(--ink-muted)]">
              Email OTP login + mandatory RFC 6238 TOTP 2FA for Journalist, Editor, and Admin
              roles.
            </p>
          </div>

          {errorMsg && (
            <div className="rounded-2xl border border-[var(--status-unfulfilled)]/40 bg-[var(--status-unfulfilled-bg)] px-4 py-3 text-xs font-semibold text-[var(--status-unfulfilled)]">
              {errorMsg}
            </div>
          )}

          {statusMsg && (
            <div className="rounded-2xl border border-[var(--status-fulfilled)]/30 bg-[var(--status-fulfilled-bg)] px-4 py-3 text-xs font-semibold text-[var(--status-fulfilled)]">
              {statusMsg}
            </div>
          )}

          {step === "email" && (
            <form onSubmit={handleRequestOtp} className="space-y-4">
              <div>
                <label htmlFor="ws-email" className="block text-xs font-semibold">
                  Workspace Email
                </label>
                <input
                  id="ws-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="mt-1.5 min-h-[48px] w-full rounded-2xl border border-[var(--md-outline-variant)] bg-[var(--md-surface-container-lowest)] px-4 text-sm"
                />
              </div>

              <button
                type="submit"
                disabled={busy}
                className="min-h-[48px] w-full rounded-full bg-[var(--md-primary)] px-6 text-sm font-semibold text-[var(--md-on-primary)] transition hover:brightness-110 disabled:opacity-60"
              >
                {busy ? "Sending OTP…" : "Send Sign-In Code"}
              </button>

              {allowSandboxHint && (
                <div className="rounded-2xl border border-[var(--md-outline-variant)] bg-[var(--md-surface-container-lowest)] p-3.5 text-xs">
                  <p className="font-bold text-[var(--ink-secondary)]">
                    Local Sandbox Staff Accounts (for testing roles & 2FA):
                  </p>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {sandboxStaffEmails.map((acc) => (
                      <button
                        key={acc.email}
                        type="button"
                        onClick={() => setEmail(acc.email)}
                        className="min-h-[38px] rounded-full border border-[var(--md-outline-variant)] bg-[var(--md-surface-container-low)] px-3 text-[11px] font-semibold hover:bg-[var(--md-surface-container-high)]"
                      >
                        {acc.label} ({acc.roles})
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </form>
          )}

          {step === "otp" && (
            <form onSubmit={handleVerifyOtp} className="space-y-4">
              {sandboxOtp && (
                <div className="rounded-2xl border border-dashed border-[var(--md-primary)] bg-[var(--md-primary-container)]/40 px-4 py-3 text-xs">
                  <strong>Sandbox OTP (no email API key configured):</strong>{" "}
                  <code className="font-mono text-sm font-bold">{sandboxOtp}</code>
                </div>
              )}
              <div>
                <label htmlFor="ws-otp" className="block text-xs font-semibold">
                  6-Digit Email OTP
                </label>
                <input
                  id="ws-otp"
                  type="text"
                  inputMode="numeric"
                  required
                  value={otpCode}
                  onChange={(e) => setOtpCode(e.target.value)}
                  placeholder="000000"
                  className="mt-1.5 min-h-[48px] w-full rounded-2xl border border-[var(--md-outline-variant)] bg-[var(--md-surface-container-lowest)] px-4 font-mono text-base tracking-widest"
                />
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setStep("email")}
                  className="min-h-[48px] rounded-full border border-[var(--md-outline-variant)] bg-[var(--md-surface-container-lowest)] px-5 text-sm font-semibold"
                >
                  Back
                </button>
                <button
                  type="submit"
                  disabled={busy}
                  className="min-h-[48px] flex-1 rounded-full bg-[var(--md-primary)] px-6 text-sm font-semibold text-[var(--md-on-primary)]"
                >
                  {busy ? "Verifying…" : "Verify OTP"}
                </button>
              </div>
            </form>
          )}

          {step === "totp" && (
            <form onSubmit={handleVerifyTotp} className="space-y-4">
              {enrollData && (
                <div className="space-y-2 rounded-2xl border border-[var(--md-outline-variant)] bg-[var(--md-surface-container-lowest)] p-4 text-xs">
                  <p className="font-bold">Mandatory 2FA Setup (RFC 6238 Authenticator App)</p>
                  <p className="text-[var(--ink-secondary)]">
                    Add this secret key in Google Authenticator, 1Password, or Bitwarden:
                  </p>
                  <p className="rounded-xl bg-[var(--md-surface-container)] p-2.5 font-mono text-sm font-bold tracking-wider">
                    {enrollData.manualSecret}
                  </p>
                  <details className="text-[11px] text-[var(--ink-muted)]">
                    <summary className="cursor-pointer font-semibold">View otpauth:// URI</summary>
                    <p className="mt-1 break-all font-mono">{enrollData.otpAuthUri}</p>
                  </details>
                </div>
              )}

              {sandboxTotpHint && (
                <div className="rounded-2xl border border-dashed border-[var(--md-primary)] bg-[var(--md-primary-container)]/40 px-4 py-3 text-xs">
                  <strong>Sandbox Current TOTP Code (dev only):</strong>{" "}
                  <code className="font-mono text-sm font-bold">{sandboxTotpHint}</code>
                </div>
              )}

              <div>
                <label htmlFor="ws-totp" className="block text-xs font-semibold">
                  6-Digit Authenticator Code (TOTP)
                </label>
                <input
                  id="ws-totp"
                  type="text"
                  inputMode="numeric"
                  required
                  value={totpCode}
                  onChange={(e) => setTotpCode(e.target.value)}
                  placeholder="123456"
                  className="mt-1.5 min-h-[48px] w-full rounded-2xl border border-[var(--md-outline-variant)] bg-[var(--md-surface-container-lowest)] px-4 font-mono text-base tracking-widest"
                />
              </div>
              <button
                type="submit"
                disabled={busy}
                className="min-h-[48px] w-full rounded-full bg-[var(--md-primary)] px-6 text-sm font-semibold text-[var(--md-on-primary)]"
              >
                {busy ? "Verifying 2FA…" : "Verify TOTP & Enter Workspace"}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
