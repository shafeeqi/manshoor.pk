import React from "react";
import { notFound } from "next/navigation";
import { ChamakPatti, StatusSeal } from "@/components/ornaments";
import { PUBLIC_STRINGS, type Locale } from "@/lib/i18n/public-strings";
import { getGovernmentInfo, getPartyInfo, getPledgeByCode, getSectorInfo } from "@/lib/ledger";

export default async function EmbedPledgePage({
  params,
  searchParams,
}: {
  params: Promise<{ code: string }>;
  searchParams: Promise<{ lang?: string }>;
}) {
  const { code } = await params;
  const sp = await searchParams;
  const locale: Locale = sp.lang === "ur" ? "ur" : "en";
  const pledge = getPledgeByCode(code);
  if (!pledge) notFound();

  const t = PUBLIC_STRINGS[locale];
  const party = getPartyInfo(pledge.partyId);
  const gov = getGovernmentInfo(pledge.governmentId);
  const sector = getSectorInfo(pledge.sectorId);
  const appUrl = process.env.APP_URL || "https://manshoor.pk";
  const summary = locale === "ur" ? pledge.summaryUr : pledge.summaryEn;

  return (
    <div
      dir={locale === "ur" ? "rtl" : "ltr"}
      lang={locale}
      className="min-h-screen bg-[var(--md-surface)] p-3 text-[var(--ink-primary)]"
    >
      <article className="mx-auto max-w-xl overflow-hidden rounded-[22px] border border-[var(--md-outline-variant)] bg-[var(--md-surface-container-low)] shadow-[var(--md-elevation-1)]">
        <ChamakPatti heightClass="h-1.5" />
        <div className="space-y-3 p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5 text-xs">
              <span className="rounded-lg bg-[var(--md-primary-container)] px-2 py-0.5 font-mono font-bold text-[var(--md-on-primary-container)]">
                {pledge.code}
              </span>
              <span className="rounded-lg bg-[var(--md-surface-container)] px-2 py-0.5 font-bold">
                {party.monogram}
              </span>
              <span className="text-[var(--ink-muted)]">
                {locale === "ur" ? gov.nameUr : gov.nameEn}
              </span>
            </div>
            <StatusSeal
              status={pledge.publicStatus}
              label={t.statuses[pledge.publicStatus]}
              size="sm"
            />
          </div>

          <h1 className="text-base font-bold leading-snug">{summary}</h1>

          <p className="rounded-xl bg-[var(--md-surface-container)] p-2.5 text-xs text-[var(--ink-secondary)]">
            &ldquo;{pledge.quoteOriginal}&rdquo; — {locale === "ur" ? `صفحہ ${pledge.page}` : `p. ${pledge.page}`}
          </p>

          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--md-outline-variant)] pt-2.5 text-xs">
            <span className="text-[var(--ink-muted)]">
              {locale === "ur" ? sector.nameUr : sector.nameEn} • {pledge.evidence.length}{" "}
              {locale === "ur" ? "شواہد" : "source(s)"}
            </span>
            <a
              href={`${appUrl}/${locale}/pledges/${pledge.code}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[38px] items-center rounded-full bg-[var(--md-primary)] px-4 font-semibold text-[var(--md-on-primary)]"
            >
              {locale === "ur" ? "manshoor.pk پر دیکھیں ↗" : "Inspect on manshoor.pk ↗"}
            </a>
          </div>
        </div>
      </article>
    </div>
  );
}
