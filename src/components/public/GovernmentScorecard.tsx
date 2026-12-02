import React from "react";
import Link from "next/link";
import { SEED_SECTORS } from "@/db/seed-data";
import { formatNumber, PUBLIC_STRINGS, type Locale } from "@/lib/i18n/public-strings";
import { computeTotals, getAllLedgerPledges, getGovernmentInfo } from "@/lib/ledger";
import { PledgeCard } from "./PledgeCard";
import { PromiseGauge } from "./PromiseGauge";
import { TollPlazaTimeline } from "./TollPlazaTimeline";

interface GovernmentScorecardProps {
  locale: Locale;
  governmentId: "federal" | "kp";
}

export function GovernmentScorecard({
  locale,
  governmentId,
}: GovernmentScorecardProps) {
  const t = PUBLIC_STRINGS[locale];
  const gov = getGovernmentInfo(governmentId);
  const pledges = getAllLedgerPledges().filter(
    (p) => p.governmentId === governmentId
  );
  const totals = computeTotals(pledges);

  const sectorRows = SEED_SECTORS.map((sec) => {
    const items = pledges.filter((p) => p.sectorId === sec.id);
    return {
      sector: sec,
      totals: computeTotals(items),
    };
  }).filter((row) => row.totals.total > 0);

  const recent = pledges
    .filter((p) => p.lastReviewedAt !== null)
    .slice(0, 3);

  return (
    <div className="space-y-8">
      <header className="rounded-[28px] border border-[var(--md-outline-variant)] bg-[var(--md-surface-container-low)] p-6 shadow-[var(--md-elevation-1)] sm:p-8">
        <div className="grid gap-6 md:grid-cols-2 md:items-center">
          <div>
            <span className="inline-flex rounded-full bg-[var(--md-secondary-container)] px-3 py-1 text-xs font-bold uppercase tracking-wider text-[var(--md-on-secondary-container)]">
              {governmentId === "federal" ? "PML-N-led" : "PTI-led"} • {gov.termStart} – {gov.termEnd}
            </span>
            <h1 className="mt-3 text-2xl font-extrabold sm:text-3xl">
              {locale === "ur" ? gov.nameUr : gov.nameEn}
            </h1>
            <p className="mt-2 text-sm text-[var(--ink-secondary)]">
              {t.compare.neutralNote}
            </p>
            <Link
              href={`/${locale}/pledges?government=${governmentId}`}
              className="chamak-shimmer mt-5 inline-flex min-h-[44px] items-center rounded-full bg-[var(--md-primary)] px-6 text-sm font-semibold text-[var(--md-on-primary)] shadow-sm transition hover:brightness-110"
            >
              {t.home.exploreCta} ({formatNumber(totals.total, locale)})
            </Link>
          </div>

          <PromiseGauge
            title={locale === "ur" ? gov.nameUr : gov.nameEn}
            totals={totals}
            locale={locale}
          />
        </div>
      </header>

      <section className="rounded-[24px] border border-[var(--md-outline-variant)] bg-[var(--md-surface-container-lowest)] p-5 shadow-[var(--md-elevation-1)] sm:p-6">
        <h2 className="text-lg font-bold">{t.scorecard.sectorBreakdown}</h2>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-sm">
            <caption className="sr-only">{t.scorecard.sectorTableTitle}</caption>
            <thead>
              <tr className="border-b border-[var(--md-outline-variant)] text-start text-xs uppercase text-[var(--ink-muted)]">
                <th className="py-2.5 text-start">{t.scorecard.tableHeaders.sector}</th>
                <th className="py-2.5 text-end">{t.scorecard.tableHeaders.total}</th>
                <th className="py-2.5 text-end">{t.scorecard.tableHeaders.fulfilled}</th>
                <th className="py-2.5 text-end">{t.scorecard.tableHeaders.partial}</th>
                <th className="py-2.5 text-end">{t.scorecard.tableHeaders.unfulfilled}</th>
                <th className="py-2.5 text-end">{t.scorecard.tableHeaders.unverified}</th>
              </tr>
            </thead>
            <tbody>
              {sectorRows.map((row) => (
                <tr key={row.sector.id} className="border-b border-[var(--md-outline-variant)]/50 hover:bg-[var(--md-surface-container-low)]">
                  <td className="py-3 font-semibold">
                    <Link
                      href={`/${locale}/sectors/${row.sector.id}`}
                      className="text-[var(--md-primary)] hover:underline"
                    >
                      {locale === "ur" ? row.sector.nameUr : row.sector.nameEn}
                    </Link>
                  </td>
                  <td className="tabular-nums py-3 text-end font-bold">
                    {formatNumber(row.totals.total, locale)}
                  </td>
                  <td className="tabular-nums py-3 text-end text-[var(--status-fulfilled)]">
                    {formatNumber(row.totals.fulfilled, locale)}
                  </td>
                  <td className="tabular-nums py-3 text-end text-[var(--status-partial)]">
                    {formatNumber(row.totals.partially_fulfilled, locale)}
                  </td>
                  <td className="tabular-nums py-3 text-end text-[var(--status-unfulfilled)]">
                    {formatNumber(row.totals.unfulfilled, locale)}
                  </td>
                  <td className="tabular-nums py-3 text-end text-[var(--status-unverified)]">
                    {formatNumber(row.totals.unverified, locale)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <TollPlazaTimeline pledges={pledges} locale={locale} />

      {recent.length > 0 && (
        <section className="space-y-4">
          <h2 className="text-lg font-bold">{t.scorecard.recentUpdates}</h2>
          <div className="grid gap-4 md:grid-cols-3">
            {recent.map((p) => (
              <PledgeCard key={p.code} pledge={p} locale={locale} compact />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
