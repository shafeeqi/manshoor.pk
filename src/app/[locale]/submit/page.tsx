import React from "react";
import type { Metadata } from "next";
import { PublicShell } from "@/components/public/PublicShell";
import { SubmitFormClient } from "@/components/public/SubmitFormClient";
import { PUBLIC_STRINGS } from "@/lib/i18n/public-strings";
import { assertLocale, buildLocaleMetadata } from "@/lib/locale-route";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const locale = assertLocale((await params).locale);
  const t = PUBLIC_STRINGS[locale];
  return buildLocaleMetadata(locale, "/submit", t.nav.submit, t.detail.reportError);
}

export default async function SubmitEvidencePage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ pledge?: string }>;
}) {
  const locale = assertLocale((await params).locale);
  const sp = await searchParams;
  const t = PUBLIC_STRINGS[locale];
  const isUr = locale === "ur";
  const turnstileSiteKey = process.env.TURNSTILE_SITE_KEY?.trim() || null;

  return (
    <PublicShell locale={locale} currentPath={`/${locale}/submit`}>
      <div className="mx-auto max-w-2xl space-y-6">
        <header className="rounded-[28px] border border-[var(--md-outline-variant)] bg-[var(--md-surface-container-low)] p-6 shadow-[var(--md-elevation-1)]">
          <h1 className="text-2xl font-bold">{t.nav.submit}</h1>
          <p className="mt-2 text-sm text-[var(--ink-secondary)]">
            {isUr
              ? "اگر آپ کے پاس کسی وعدے کے حوالے سے سرکاری دستاویز، خبر یا تصحیح کی اطلاع ہے تو نیچے ارسال کریں۔ نام اور رابطہ بالکل اختیاری ہے۔"
              : "Share an official document, news link, or error report for a pledge. Name and contact are completely optional."}
          </p>
        </header>

        <SubmitFormClient
          locale={locale}
          defaultPledge={sp.pledge ?? ""}
          turnstileSiteKey={turnstileSiteKey}
        />
      </div>
    </PublicShell>
  );
}
