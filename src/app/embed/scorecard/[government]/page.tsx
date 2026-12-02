import React from "react";
import { notFound } from "next/navigation";
import { ChamakPatti } from "@/components/ornaments";
import { PUBLIC_STRINGS, type Locale } from "@/lib/i18n/public-strings";
import { getGovernmentInfo, getLedgerSummary } from "@/lib/ledger";

export default async function EmbedScorecardPage({
  params,
  searchParams,
}: {
  params: Promise<{ government: string }>;
  searchParams: Promise<{ lang?: string }>;
}) {
  const { government } = await params;
  if (government !== "federal" && government !== "kp") {
    notFound();
  }
  const sp = await searchParams;
  const locale: Locale = sp.lang === "ur" ? "ur" : "en";
  const t = PUBLIC_STRINGS[locale];
  const gov = getGovernmentInfo(government);
  const summary = getLedgerSummary(government);
  const appUrl = process.env.APP_URL || "https://manshoor.pk";

  const rows = [
    { key: "fulfilled", count: summary.byStatus.fulfilled, label: t.statuses.fulfilled, fg: "text-[var(--status-fulfilled)]", bg: "bg-[var(--status-fulfilled-bg)]" },
    { key: "partially_fulfilled", count: summary.byStatus.partially_fulfilled, label: t.statuses.partially_fulfilled, fg: "text-[var(--status-partial)]", bg: "bg-[var(--status-partial-bg)]" },
    { key: "unfulfilled", count: summary.byStatus.unfulfilled, label: t.statuses.unfulfilled, fg: "text-[var(--status-unfulfilled)]", bg: "bg-[var(--status-unfulfilled-bg)]" },
    { key: "unverified", count: summary.byStatus.unverified, label: t.statuses.unverified, fg: "text-[var(--status-unverified)]", bg: "bg-[var(--status-unverified-bg)]" },
  ];

  return (
    <div
      dir={locale === "ur" ? "rtl" : "ltr"}
      lang={locale}
      className="min-h-screen bg-[var(--md-surface)] p-3 text-[var(--ink-primary)]"
    >
      <section className="mx-auto max-w-xl overflow-hidden rounded-[22px] border border-[var(--md-outline-variant)] bg-[var(--md-surface-container-low)] shadow-[var(--md-elevation-1)]">
        <ChamakPatti heightClass="h-1.5" />
        <div className="space-y-4 p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="text-[11px] font-bold uppercase text-[var(--ink-muted)]">
                manshoor.pk • {locale === "ur" ? "اسکور کارڈ" : "2024 Ledger Scorecard"}
              </p>
              <h1 className="text-lg font-bold">{locale === "ur" ? gov.nameUr : gov.nameEn}</h1>
            </div>
            <span className="rounded-full bg-[var(--md-primary-container)] px-3 py-1 text-xs font-bold text-[var(--md-on-primary-container)]">
              {summary.total} {locale === "ur" ? "وعدے" : "Pledges"}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2.5 text-xs sm:grid-cols-4">
            {rows.map((r) => (
              <div key={r.key} className={`rounded-2xl p-3 ${r.bg}`}>
                <p className={`text-xl font-bold tabular-nums ${r.fg}`}>{r.count}</p>
                <p className="mt-0.5 font-semibold">{r.label}</p>
              </div>
            ))}
          </div>

          <div className="flex items-center justify-between border-t border-[var(--md-outline-variant)] pt-2.5 text-xs">
            <span className="text-[var(--ink-muted)]">
              {locale === "ur" ? "ذمہ داری پر مبنی غیر جانبدار ریکارڈ" : "Equal evidence criteria across governments"}
            </span>
            <a
              href={`${appUrl}/${locale}/${government}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[38px] items-center rounded-full bg-[var(--md-primary)] px-4 font-semibold text-[var(--md-on-primary)]"
            >
              {locale === "ur" ? "مکمل ریکارڈ ↗" : "Full Scorecard ↗"}
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
