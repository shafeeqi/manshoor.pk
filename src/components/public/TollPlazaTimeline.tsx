import React from "react";
import Link from "next/link";
import { StatusSeal } from "@/components/ornaments";
import type { LedgerPledge } from "@/data/pmln-2024-extracted";
import { PUBLIC_STRINGS, type Locale } from "@/lib/i18n/public-strings";

interface TollPlazaTimelineProps {
  pledges: LedgerPledge[];
  locale: Locale;
}

const REFERENCE_YEAR = 2026;

export function TollPlazaTimeline({ pledges, locale }: TollPlazaTimelineProps) {
  const t = PUBLIC_STRINGS[locale];

  const overdue = pledges.filter(
    (p) => p.deadlineYear !== null && p.deadlineYear < REFERENCE_YEAR && p.publicStatus !== "fulfilled"
  );
  const due2026 = pledges.filter((p) => p.deadlineYear === 2026);
  const dueLater = pledges.filter((p) => p.deadlineYear !== null && p.deadlineYear > 2026);
  const unspecified = pledges.filter((p) => p.deadlineYear === null);

  const buckets = [
    { id: "overdue", title: t.scorecard.overdueLane, isToll: true, items: overdue },
    { id: "2026", title: locale === "ur" ? "2026 کے اہداف" : "Due 2026", isToll: false, items: due2026 },
    { id: "2027-2029", title: locale === "ur" ? "2027–2029 کے اہداف" : "2027–2029 Horizon", isToll: false, items: dueLater },
    { id: "end", title: locale === "ur" ? "مدت کے اختتام تک" : "End of Term", isToll: false, items: unspecified },
  ];

  return (
    <section className="rounded-[24px] border border-[var(--md-outline-variant)] bg-[var(--md-surface-container-low)] p-5 shadow-[var(--md-elevation-1)] sm:p-6">
      <h2 className="text-lg font-bold text-[var(--ink-primary)]">
        {t.scorecard.tollPlazaTitle}
      </h2>
      <p className="mt-1 text-sm text-[var(--ink-secondary)]">
        {t.scorecard.tollPlazaSub}
      </p>

      <div className="mt-5 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {buckets.map((bucket) => (
          <div
            key={bucket.id}
            className={`rounded-[20px] p-4 ${
              bucket.isToll
                ? "border border-[var(--status-unfulfilled)]/40 bg-[var(--status-unfulfilled-bg)]"
                : "border border-[var(--md-outline-variant)] bg-[var(--md-surface-container-lowest)]"
            }`}
          >
            <div className="flex items-center justify-between gap-2 border-b border-[var(--md-outline-variant)]/60 pb-2.5">
              <h3 className="text-xs font-bold uppercase tracking-wide text-[var(--ink-primary)]">
                {bucket.title}
              </h3>
              <span className="tabular-nums rounded-full bg-[var(--md-secondary-container)] px-2.5 py-0.5 text-xs font-bold text-[var(--md-on-secondary-container)]">
                {bucket.items.length}
              </span>
            </div>

            <ul className="mt-3 space-y-2">
              {bucket.items.length === 0 ? (
                <li className="text-xs text-[var(--ink-muted)]">
                  {locale === "ur" ? "کوئی وعدہ نہیں" : "None in this window"}
                </li>
              ) : (
                bucket.items.slice(0, 6).map((p) => (
                  <li key={p.code}>
                    <Link
                      href={`/${locale}/pledges/${p.code}`}
                      className="block rounded-xl border border-[var(--md-outline-variant)]/70 bg-[var(--md-surface-container-low)] p-2.5 text-xs transition hover:bg-[var(--md-surface-container)]"
                    >
                      <div className="flex items-center justify-between gap-1">
                        <span className="tabular-nums font-bold text-[var(--ink-primary)]">
                          <bdi dir="ltr">{p.code}</bdi>
                        </span>
                        <StatusSeal
                          status={p.publicStatus}
                          label={t.statuses[p.publicStatus]}
                          size="sm"
                        />
                      </div>
                      <p className="mt-1.5 line-clamp-2 text-[var(--ink-secondary)]">
                        {locale === "ur" ? p.summaryUr : p.summaryEn}
                      </p>
                    </Link>
                  </li>
                ))
              )}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}
