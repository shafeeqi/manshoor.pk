import React from "react";
import type { StatusTotals } from "@/lib/ledger";
import { formatNumber, PUBLIC_STRINGS, type Locale } from "@/lib/i18n/public-strings";

interface PromiseGaugeProps {
  title: string;
  totals: StatusTotals;
  locale: Locale;
}

export function PromiseGauge({ title, totals, locale }: PromiseGaugeProps) {
  const t = PUBLIC_STRINGS[locale];
  const safeTotal = Math.max(1, totals.total);

  const segments = [
    { key: "fulfilled" as const, count: totals.fulfilled, color: "var(--status-fulfilled)", label: t.statuses.fulfilled },
    { key: "partially_fulfilled" as const, count: totals.partially_fulfilled, color: "var(--status-partial-accent)", label: t.statuses.partially_fulfilled },
    { key: "unfulfilled" as const, count: totals.unfulfilled, color: "var(--status-unfulfilled)", label: t.statuses.unfulfilled },
    { key: "unverified" as const, count: totals.unverified, color: "var(--status-unverified)", label: t.statuses.unverified },
  ];

  const arcLen = Math.PI * 80;
  let offset = 0;

  return (
    <div className="rounded-[24px] border border-[var(--md-outline-variant)] bg-[var(--md-surface-container-lowest)] p-5 shadow-[var(--md-elevation-1)]">
      <h3 className="text-center text-base font-bold text-[var(--ink-primary)]">
        {title}
      </h3>

      <div className="mt-3 flex justify-center">
        <svg
          role="img"
          aria-label={`${title}: ${totals.fulfilled} ${t.statuses.fulfilled}, ${totals.partially_fulfilled} ${t.statuses.partially_fulfilled}, ${totals.unfulfilled} ${t.statuses.unfulfilled}, ${totals.unverified} ${t.statuses.unverified}`}
          viewBox="0 0 220 125"
          className="h-36 w-56"
        >
          <path
            d="M 30 110 A 80 80 0 0 1 190 110"
            fill="none"
            stroke="var(--md-surface-container-high)"
            strokeWidth="18"
            strokeLinecap="butt"
          />
          {segments.map((seg) => {
            const len = (seg.count / safeTotal) * arcLen;
            const el = (
              <path
                key={seg.key}
                d="M 30 110 A 80 80 0 0 1 190 110"
                fill="none"
                stroke={seg.color}
                strokeWidth="18"
                strokeDasharray={`${len} ${arcLen}`}
                strokeDashoffset={-offset}
              />
            );
            offset += len;
            return el;
          })}
          <text
            x="110"
            y="95"
            textAnchor="middle"
            className="fill-[var(--ink-primary)] text-2xl font-extrabold"
          >
            {formatNumber(totals.total, locale)}
          </text>
          <text
            x="110"
            y="114"
            textAnchor="middle"
            className="fill-[var(--ink-muted)] text-[11px] font-semibold"
          >
            {t.scorecard.pledgesTracked}
          </text>
        </svg>
      </div>

      <table className="mt-3 w-full text-sm">
        <caption className="sr-only">{title}</caption>
        <tbody>
          {segments.map((seg) => {
            const pct = Math.round((seg.count / safeTotal) * 100);
            return (
              <tr key={seg.key} className="border-t border-[var(--md-outline-variant)]/60">
                <th scope="row" className="py-2 text-start font-medium text-[var(--ink-secondary)]">
                  <span className="inline-flex items-center gap-2">
                    <span
                      aria-hidden="true"
                      className="inline-block h-3 w-3 rounded-full"
                      style={{ backgroundColor: seg.color }}
                    />
                    {seg.label}
                  </span>
                </th>
                <td className="tabular-nums py-2 text-end font-bold">
                  <bdi>{formatNumber(seg.count, locale)}</bdi> ({formatNumber(pct, locale)}%)
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
