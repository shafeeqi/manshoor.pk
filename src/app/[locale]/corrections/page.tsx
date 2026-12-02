import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { PublicShell } from "@/components/public/PublicShell";
import { StatusSeal } from "@/components/ornaments";
import { formatDateLocalized, PUBLIC_STRINGS } from "@/lib/i18n/public-strings";
import { getCorrectionsLog } from "@/lib/ledger";
import { assertLocale, buildLocaleMetadata } from "@/lib/locale-route";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const locale = assertLocale((await params).locale);
  const t = PUBLIC_STRINGS[locale];
  return buildLocaleMetadata(
    locale,
    "/corrections",
    t.home.trustLinks.corrections,
    "Public append-only log of approved corrections on manshoor.pk"
  );
}

export default async function CorrectionsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const locale = assertLocale((await params).locale);
  const t = PUBLIC_STRINGS[locale];
  const entries = getCorrectionsLog();

  return (
    <PublicShell locale={locale} currentPath={`/${locale}/corrections`}>
      <div className="space-y-6">
        <header className="rounded-[28px] border border-[var(--md-outline-variant)] bg-[var(--md-surface-container-low)] p-6 shadow-[var(--md-elevation-1)]">
          <h1 className="text-2xl font-bold">{t.home.trustLinks.corrections}</h1>
          <p className="mt-1 text-sm text-[var(--ink-secondary)]">
            {locale === "ur"
              ? "ہر تصحیح نیا ریکارڈ بناتی ہے؛ پرانی تاریخ کبھی حذف نہیں کی جاتی۔"
              : "Every approved correction adds a new immutable record; past history is never silently edited."}
          </p>
        </header>

        <div className="space-y-4">
          {entries.map(({ pledge, change }) => (
            <article
              key={change.id}
              className="rounded-[20px] border border-[var(--md-outline-variant)] bg-[var(--md-surface-container-lowest)] p-5 shadow-[var(--md-elevation-1)]"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <Link
                  href={`/${locale}/pledges/${pledge.code}`}
                  className="tabular-nums text-sm font-bold text-[var(--md-primary)] underline"
                >
                  <bdi dir="ltr">{pledge.code}</bdi>
                </Link>
                <span className="text-xs text-[var(--ink-muted)]">
                  {formatDateLocalized(change.reviewedAt, locale)}
                </span>
              </div>
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <StatusSeal status={change.fromStatus} label={t.statuses[change.fromStatus]} size="sm" />
                <span aria-hidden="true" className="font-bold">→</span>
                <StatusSeal status={change.toStatus} label={t.statuses[change.toStatus]} size="sm" />
              </div>
              <p className="mt-3 text-sm text-[var(--ink-primary)]">
                {change.correctionNotePublic}
              </p>
            </article>
          ))}
        </div>
      </div>
    </PublicShell>
  );
}
