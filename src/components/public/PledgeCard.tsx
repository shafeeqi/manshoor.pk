import React from "react";
import Link from "next/link";
import {
  ChamakPatti,
  SectorIcon,
  StatusSeal,
  type SectorIconKey,
} from "@/components/ornaments";
import type { LedgerPledge } from "@/data/pmln-2024-extracted";
import { getGovernmentInfo, getPartyInfo, getSectorInfo } from "@/lib/ledger";
import { PUBLIC_STRINGS, type Locale } from "@/lib/i18n/public-strings";

interface PledgeCardProps {
  pledge: LedgerPledge;
  locale: Locale;
  compact?: boolean;
}

/**
 * Material 3 Outlined/Tonal Card with calm hierarchy and state-layer hover.
 */
export function PledgeCard({ pledge, locale, compact = false }: PledgeCardProps) {
  const t = PUBLIC_STRINGS[locale];
  const gov = getGovernmentInfo(pledge.governmentId);
  const party = getPartyInfo(pledge.partyId);
  const sector = getSectorInfo(pledge.sectorId);

  const summary = locale === "ur" ? pledge.summaryUr : pledge.summaryEn;
  const govName = locale === "ur" ? gov.nameUr : gov.nameEn;
  const sectorName = locale === "ur" ? sector.nameUr : sector.nameEn;
  const showCrossLangQuote = pledge.quoteLanguage !== locale;

  return (
    <article className="group flex flex-col overflow-hidden rounded-[20px] border border-[var(--md-outline-variant)] bg-[var(--md-surface-container-lowest)] shadow-[var(--md-elevation-1)] transition hover:bg-[var(--md-surface-container-low)] hover:shadow-[var(--md-elevation-2)]">
      <ChamakPatti heightClass="h-1" />
      <div className="flex flex-1 flex-col justify-between gap-3.5 p-4 sm:p-5">
        <div className="space-y-2.5">
          {/* Top metadata row */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="tabular-nums rounded-lg bg-[var(--md-primary-container)] px-2 py-0.5 text-[11px] font-bold text-[var(--md-on-primary-container)]">
                <bdi dir="ltr">{pledge.code}</bdi>
              </span>
              <span className="rounded-lg bg-[var(--md-surface-container)] px-2 py-0.5 text-[11px] font-bold text-[var(--ink-primary)]">
                <bdi>{party.monogram}</bdi>
              </span>
              <span className="text-xs font-medium text-[var(--ink-muted)]">
                {govName}
              </span>
              {pledge.isDemo && (
                <span className="rounded-md border border-dashed border-[var(--md-outline)] px-1.5 py-0.5 text-[10px] font-bold uppercase text-[var(--ink-muted)]">
                  DEMO
                </span>
              )}
            </div>

            <StatusSeal
              status={pledge.publicStatus}
              label={t.statuses[pledge.publicStatus]}
              size="sm"
              animateStamp
            />
          </div>

          {/* Primary Promise Summary */}
          <h3 className={`text-base font-bold text-[var(--ink-primary)] ${locale === "ur" ? "leading-[2]" : "leading-snug"}`}>
            <Link
              href={`/${locale}/pledges/${pledge.code}`}
              className="inline-flex min-h-[44px] items-center py-0.5 hover:text-[var(--md-primary)] hover:underline"
            >
              {summary}
            </Link>
          </h3>

          {!compact && (showCrossLangQuote || pledge.evidence.length > 0) && (
            <p
              lang={pledge.quoteLanguage}
              dir={pledge.quoteLanguage === "ur" ? "rtl" : "ltr"}
              className="line-clamp-2 rounded-xl bg-[var(--md-surface-container)] px-3 py-2 text-xs text-[var(--ink-secondary)]"
            >
              &ldquo;{pledge.quoteOriginal}&rdquo;
            </p>
          )}
        </div>

        {/* M3 Footer Row */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--md-outline-variant)]/60 pt-2.5 text-xs">
          <div className="flex flex-wrap items-center gap-2 text-[var(--ink-muted)]">
            <span className="inline-flex items-center gap-1.5 font-semibold text-[var(--ink-secondary)]">
              <SectorIcon sector={sector.iconKey as SectorIconKey} className="h-4 w-4" />
              {sectorName}
            </span>
            <span aria-hidden="true">•</span>
            <span>{pledge.deadlineText}</span>
            <span aria-hidden="true">•</span>
            <span>{locale === "ur" ? `ص ${pledge.page}` : `p. ${pledge.page}`}</span>
            {!pledge.measurable && (
              <span className="rounded-full bg-[var(--status-partial-bg)] px-2.5 py-0.5 font-semibold text-[var(--status-partial)]">
                {t.explore.vagueBadge}
              </span>
            )}
          </div>

          <Link
            href={`/${locale}/pledges/${pledge.code}`}
            className="inline-flex min-h-[44px] items-center gap-1 rounded-full bg-[var(--md-secondary-container)] px-3.5 text-xs font-semibold text-[var(--md-on-secondary-container)] transition hover:brightness-95"
          >
            <span>{locale === "ur" ? "شواہد" : "Evidence"}</span>
            <span aria-hidden="true">{locale === "ur" ? "←" : "→"}</span>
          </Link>
        </div>
      </div>
    </article>
  );
}
