import React from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { PromiseGauge } from "@/components/public/PromiseGauge";
import { PublicShell } from "@/components/public/PublicShell";
import { SEED_SECTORS } from "@/db/seed-data";
import { formatNumber, PUBLIC_STRINGS } from "@/lib/i18n/public-strings";
import { computeTotals, getAllLedgerPledges } from "@/lib/ledger";
import { assertLocale, buildLocaleMetadata } from "@/lib/locale-route";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const locale = assertLocale((await params).locale);
  const t = PUBLIC_STRINGS[locale];
  return buildLocaleMetadata(locale, "/compare", t.compare.title, t.compare.subtitle);
}

export default async function ComparePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const locale = assertLocale((await params).locale);
  const t = PUBLIC_STRINGS[locale];
  const all = getAllLedgerPledges();
  const fed = all.filter((p) => p.governmentId === "federal");
  const kp = all.filter((p) => p.governmentId === "kp");

  const fedTotals = computeTotals(fed);
  const kpTotals = computeTotals(kp);

  const sectorComparison = SEED_SECTORS.map((sec) => ({
    sector: sec,
    fed: computeTotals(fed.filter((p) => p.sectorId === sec.id)),
    kp: computeTotals(kp.filter((p) => p.sectorId === sec.id)),
  })).filter((r) => r.fed.total > 0 || r.kp.total > 0);

  return (
    <PublicShell locale={locale} currentPath={`/${locale}/compare`}>
      <div className="space-y-8">
        <header className="rounded-[28px] border border-[var(--md-outline-variant)] bg-[var(--md-surface-container-low)] p-6 shadow-[var(--md-elevation-1)]">
          <h1 className="text-2xl font-bold">{t.compare.title}</h1>
          <p className="mt-1 text-sm text-[var(--ink-secondary)]">
            {t.compare.subtitle}
          </p>
          <p className="mt-2 text-xs font-semibold text-[var(--ink-muted)]">
            {t.compare.neutralNote}
          </p>
        </header>

        <div className="grid gap-6 md:grid-cols-2">
          <PromiseGauge
            title={locale === "ur" ? "وفاقی حکومت (مسلم لیگ ن)" : "Federal Government (PML-N-led)"}
            totals={fedTotals}
            locale={locale}
          />
          <PromiseGauge
            title={locale === "ur" ? "حکومتِ خیبر پختونخوا (پی ٹی آئی)" : "KP Government (PTI-led)"}
            totals={kpTotals}
            locale={locale}
          />
        </div>

        <section className="rounded-[24px] border border-[var(--md-outline-variant)] bg-[var(--md-surface-container-lowest)] p-5 shadow-[var(--md-elevation-1)] sm:p-6">
          <h2 className="text-lg font-bold">{t.scorecard.sectorBreakdown}</h2>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-[var(--md-outline-variant)] text-xs uppercase text-[var(--ink-muted)]">
                  <th className="py-2.5 text-start">{t.scorecard.tableHeaders.sector}</th>
                  <th className="py-2.5 text-end">{t.nav.federal} ({t.scorecard.tableHeaders.total})</th>
                  <th className="py-2.5 text-end">{t.nav.federal} ({t.statuses.fulfilled})</th>
                  <th className="py-2.5 text-end">{t.nav.kp} ({t.scorecard.tableHeaders.total})</th>
                  <th className="py-2.5 text-end">{t.nav.kp} ({t.statuses.fulfilled})</th>
                </tr>
              </thead>
              <tbody>
                {sectorComparison.map((r) => (
                  <tr key={r.sector.id} className="border-b border-[var(--md-outline-variant)]/50 hover:bg-[var(--md-surface-container-low)]">
                    <td className="py-3 font-semibold">
                      <Link href={`/${locale}/sectors/${r.sector.id}`} className="text-[var(--md-primary)] hover:underline">
                        {locale === "ur" ? r.sector.nameUr : r.sector.nameEn}
                      </Link>
                    </td>
                    <td className="tabular-nums py-3 text-end font-semibold">
                      {formatNumber(r.fed.total, locale)}
                    </td>
                    <td className="tabular-nums py-3 text-end text-[var(--status-fulfilled)]">
                      {formatNumber(r.fed.fulfilled, locale)}
                    </td>
                    <td className="tabular-nums py-3 text-end font-semibold">
                      {formatNumber(r.kp.total, locale)}
                    </td>
                    <td className="tabular-nums py-3 text-end text-[var(--status-fulfilled)]">
                      {formatNumber(r.kp.fulfilled, locale)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </PublicShell>
  );
}
