"use client";

import React from "react";
import type { Locale } from "@/lib/i18n/public-strings";

export function SubmitFormClient({
  locale,
  defaultPledge,
  turnstileSiteKey,
}: {
  locale: Locale;
  defaultPledge: string;
  turnstileSiteKey: string | null;
}) {
  const isUr = locale === "ur";
  const [pledgeCode, setPledgeCode] = React.useState(defaultPledge);
  const [url, setUrl] = React.useState("");
  const [message, setMessage] = React.useState("");
  const [submitterName, setSubmitterName] = React.useState("");
  const [submitterContact, setSubmitterContact] = React.useState("");
  const [consentFlag, setConsentFlag] = React.useState(false);
  const [websiteHoneypot, setWebsiteHoneypot] = React.useState("");
  const [busy, setBusy] = React.useState(false);
  const [doneId, setDoneId] = React.useState<string | null>(null);
  const [err, setErr] = React.useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setErr(null);
    setDoneId(null);

    const turnstileInput = e.currentTarget.querySelector<HTMLInputElement>(
      'input[name="cf-turnstile-response"]'
    );

    const res = await fetch("/api/v1/submissions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        pledgeCode: pledgeCode.trim() || null,
        url: url.trim() || null,
        message,
        submitterName: submitterName.trim() || null,
        submitterContact: submitterContact.trim() || null,
        consentFlag,
        websiteHoneypot,
        turnstileToken: turnstileInput?.value ?? null,
      }),
    });

    const data = await res.json();
    setBusy(false);

    if (!res.ok) {
      setErr(data.error || (isUr ? "اطلاع ارسال کرنے میں مسئلہ پیش آیا۔" : "Submission failed."));
      return;
    }

    setDoneId(data.id);
    setUrl("");
    setMessage("");
  }

  return (
    <div className="space-y-4">
      {doneId && (
        <div
          role="status"
          className="rounded-2xl bg-[var(--status-fulfilled-bg)] p-4 text-sm font-semibold text-[var(--status-fulfilled)]"
        >
          {isUr
            ? `شکریہ! آپ کی اطلاع ایڈیٹر جائزہ قطار میں محفوظ ہو گئی ہے (حوالہ: ${doneId.slice(0, 8)})۔`
            : `Thank you — your tip has been queued for Editor triage (Ref: ${doneId.slice(0, 8)}).`}
        </div>
      )}

      {err && (
        <div
          role="alert"
          className="rounded-2xl bg-[var(--status-unfulfilled-bg)] p-4 text-sm font-semibold text-[var(--status-unfulfilled)]"
        >
          {err}
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        method="GET"
        action={`/${locale}/submit`}
        className="space-y-4 rounded-[24px] border border-[var(--md-outline-variant)] bg-[var(--md-surface-container-lowest)] p-6 shadow-[var(--md-elevation-1)]"
      >
        {/* Honeypot field hidden cleanly from assistive tech */}
        <div className="sr-only" aria-hidden="true">
          <label htmlFor="sub-hp">Leave empty</label>
          <input
            id="sub-hp"
            tabIndex={-1}
            autoComplete="off"
            value={websiteHoneypot}
            onChange={(e) => setWebsiteHoneypot(e.target.value)}
          />
        </div>

        <div>
          <label htmlFor="sub-pledge" className="block text-xs font-semibold uppercase text-[var(--ink-muted)]">
            {isUr ? "وعدہ کوڈ (اختیاری)" : "Pledge Code (optional)"}
          </label>
          <input
            id="sub-pledge"
            name="pledge"
            value={pledgeCode}
            onChange={(e) => setPledgeCode(e.target.value)}
            placeholder="MNS-FED-0001"
            dir="ltr"
            className="mt-1.5 min-h-[48px] w-full rounded-xl border border-[var(--md-outline)] bg-[var(--md-surface-container-low)] px-4 text-sm"
          />
        </div>

        <div>
          <label htmlFor="sub-url" className="block text-xs font-semibold uppercase text-[var(--ink-muted)]">
            {isUr ? "ثبوت کا لنک (URL)" : "Source URL"}
          </label>
          <input
            id="sub-url"
            name="url"
            type="url"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="https://..."
            dir="ltr"
            className="mt-1.5 min-h-[48px] w-full rounded-xl border border-[var(--md-outline)] bg-[var(--md-surface-container-low)] px-4 text-sm"
          />
        </div>

        <div>
          <label htmlFor="sub-msg" className="block text-xs font-semibold uppercase text-[var(--ink-muted)]">
            {isUr ? "تفصیل یا اقتباس *" : "Details or Excerpt *"}
          </label>
          <textarea
            id="sub-msg"
            name="message"
            required
            rows={4}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            className="mt-1.5 w-full rounded-xl border border-[var(--md-outline)] bg-[var(--md-surface-container-low)] p-4 text-sm"
          />
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label htmlFor="sub-name" className="block text-xs font-semibold text-[var(--ink-muted)]">
              {isUr ? "نام (اختیاری)" : "Name (optional)"}
            </label>
            <input
              id="sub-name"
              name="name"
              value={submitterName}
              onChange={(e) => setSubmitterName(e.target.value)}
              className="mt-1.5 min-h-[48px] w-full rounded-xl border border-[var(--md-outline)] bg-[var(--md-surface-container-low)] px-4 text-sm"
            />
          </div>
          <div>
            <label htmlFor="sub-contact" className="block text-xs font-semibold text-[var(--ink-muted)]">
              {isUr ? "ای میل یا فون (اختیاری)" : "Email / Phone (optional)"}
            </label>
            <input
              id="sub-contact"
              name="contact"
              value={submitterContact}
              onChange={(e) => setSubmitterContact(e.target.value)}
              className="mt-1.5 min-h-[48px] w-full rounded-xl border border-[var(--md-outline)] bg-[var(--md-surface-container-low)] px-4 text-sm"
            />
          </div>
        </div>

        <label className="flex min-h-[44px] items-center gap-2 text-xs text-[var(--ink-secondary)]">
          <input
            type="checkbox"
            checked={consentFlag}
            onChange={(e) => setConsentFlag(e.target.checked)}
          />
          <span>
            {isUr
              ? "میں اس بات سے اتفاق کرتا/کرتی ہوں کہ عوامی اطلاع تصدیق کے لیے استعمال کی جا سکتی ہے۔"
              : "I confirm this tip may be reviewed by Civic Innovators and Journalists for verification."}
          </span>
        </label>

        {turnstileSiteKey ? (
          <div className="cf-turnstile" data-sitekey={turnstileSiteKey} />
        ) : (
          <p className="text-xs text-[var(--ink-muted)]">
            {isUr
              ? "پرائیویسی نوٹ: صفر تھرڈ پارٹی ٹریکرز۔ اسپام تحفظ اور ایڈیٹر ان باکس فعال ہیں۔"
              : "Privacy note: Zero third-party trackers. Rate-limiting & Turnstile verification gate ready."}
          </p>
        )}

        <button
          type="submit"
          disabled={busy}
          className="chamak-shimmer min-h-[48px] w-full rounded-full bg-[var(--md-primary)] px-6 text-sm font-semibold text-[var(--md-on-primary)] shadow-sm transition hover:brightness-110 disabled:opacity-60"
        >
          {busy
            ? isUr
              ? "ارسال کیا جا رہا ہے…"
              : "Submitting…"
            : isUr
              ? "اطلاع ارسال کریں"
              : "Submit Evidence Tip"}
        </button>
      </form>
    </div>
  );
}
