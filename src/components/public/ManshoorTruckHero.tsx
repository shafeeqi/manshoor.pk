import React from "react";
import Link from "next/link";
import {
  ChamakPatti,
  Jhalar,
  MirrorDots,
  PeacockCorner,
  StatusSeal,
} from "@/components/ornaments";
import type { StatusTotals } from "@/lib/ledger";
import { formatNumber, PUBLIC_STRINGS, type Locale } from "@/lib/i18n/public-strings";

interface ManshoorTruckHeroProps {
  locale: Locale;
  totals: StatusTotals;
}

/**
 * Signature Moment #1 (Material 3 Edition):
 * Elevated 28px M3 hero card framed with authentic Pakistani truck-art crown, mirrors,
 * Jhalar tassels, and calm tonal Promise Meter tiles inside.
 */
export function ManshoorTruckHero({ locale, totals }: ManshoorTruckHeroProps) {
  const t = PUBLIC_STRINGS[locale];
  const safeTotal = Math.max(1, totals.total);

  const panels = [
    {
      key: "fulfilled" as const,
      count: totals.fulfilled,
      label: t.statuses.fulfilled,
      barColor: "var(--status-fulfilled)",
      href: `/${locale}/pledges?status=fulfilled`,
    },
    {
      key: "partially_fulfilled" as const,
      count: totals.partially_fulfilled,
      label: t.statuses.partially_fulfilled,
      barColor: "var(--status-partial-accent)",
      href: `/${locale}/pledges?status=partially_fulfilled`,
    },
    {
      key: "unfulfilled" as const,
      count: totals.unfulfilled,
      label: t.statuses.unfulfilled,
      barColor: "var(--status-unfulfilled)",
      href: `/${locale}/pledges?status=unfulfilled`,
    },
    {
      key: "unverified" as const,
      count: totals.unverified,
      label: t.statuses.unverified,
      barColor: "var(--status-unverified)",
      href: `/${locale}/pledges?status=unverified`,
    },
  ];

  return (
    <section aria-label={t.home.meterTitle} className="truck-roll-in mx-auto max-w-5xl">
      {/* Truck Taj Crown */}
      <div className="mx-auto w-11/12 rounded-t-[24px] bg-[var(--truck-vermilion)] px-4 py-2 text-center shadow-sm sm:w-4/5">
        <span className="inline-block text-[11px] font-bold tracking-widest text-[var(--truck-yellow)] sm:text-xs">
          {t.home.heroBadge}
        </span>
      </div>

      <div className="overflow-hidden rounded-[28px] border border-[var(--md-outline-variant)] bg-[var(--md-surface-container-low)] shadow-[var(--md-elevation-2)]">
        {/* Painted Truck Poetry Banner */}
        <div className="relative bg-[var(--truck-blue)] px-8 pb-6 pt-7 text-center text-[#FFFDF7] sm:px-14 sm:py-8">
          <div className="pointer-events-none absolute start-2 top-2 opacity-90">
            <PeacockCorner className="h-9 w-9 sm:h-12 sm:w-12" />
          </div>
          <div className="pointer-events-none absolute end-2 top-2 opacity-90">
            <PeacockCorner flip className="h-9 w-9 sm:h-12 sm:w-12" />
          </div>

          <h1
            className={
              locale === "ur"
                ? "font-ur-display text-3xl font-bold text-[var(--truck-yellow)] sm:text-5xl"
                : "font-en-display text-2xl text-[var(--truck-yellow)] sm:text-4xl"
            }
          >
            {t.tagline}
          </h1>
          <p className="mx-auto mt-2.5 max-w-2xl text-sm text-[#FFFDF7]/95 sm:text-base">
            {t.home.heroSub}
          </p>
          <div className="mt-3 flex justify-center">
            <MirrorDots />
          </div>
        </div>

        <ChamakPatti heightClass="h-1.5" />

        {/* M3 Tonal Promise Meter Grid */}
        <div className="p-4 sm:p-6">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
            {panels.map((p) => {
              const pct = Math.round((p.count / safeTotal) * 100);
              return (
                <Link
                  key={p.key}
                  href={p.href}
                  className="chamak-shimmer flex min-h-[118px] flex-col justify-between rounded-[20px] border border-[var(--md-outline-variant)] bg-[var(--md-surface-container-lowest)] p-3.5 text-start shadow-[var(--md-elevation-1)] transition hover:bg-[var(--md-surface-container)]"
                >
                  <div>
                    <StatusSeal status={p.key} label={p.label} size="sm" animateStamp />
                  </div>

                  <div className="mt-3">
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="tabular-nums text-2xl font-extrabold text-[var(--ink-primary)] sm:text-3xl">
                        <bdi>{formatNumber(p.count, locale)}</bdi>
                      </span>
                      <span className="tabular-nums text-xs font-semibold text-[var(--ink-muted)]">
                        <bdi>{formatNumber(pct, locale)}%</bdi>
                      </span>
                    </div>
                    <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[var(--md-surface-container-high)]">
                      <div
                        className="h-full rounded-full"
                        style={{
                          width: `${Math.max(pct, p.count > 0 ? 6 : 0)}%`,
                          backgroundColor: p.barColor,
                        }}
                      />
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>

          {/* Material 3 Pill CTAs */}
          <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
            <Link
              href={`/${locale}/pledges`}
              className="chamak-shimmer inline-flex min-h-[44px] items-center justify-center rounded-full bg-[var(--md-primary)] px-6 text-sm font-semibold text-[var(--md-on-primary)] shadow-sm transition hover:brightness-110"
            >
              {t.home.exploreCta} ({formatNumber(totals.total, locale)})
            </Link>
            <Link
              href={`/${locale}/methodology`}
              className="inline-flex min-h-[44px] items-center justify-center rounded-full border border-[var(--md-outline)] bg-[var(--md-surface-container-lowest)] px-6 text-sm font-semibold text-[var(--ink-primary)] transition hover:bg-[var(--md-surface-container-high)]"
            >
              {t.home.methodCta}
            </Link>
          </div>
        </div>

        {/* Bumper Strip + Jhalar */}
        <div className="flex flex-wrap items-center justify-between gap-2 bg-[var(--md-surface-container-high)] px-5 py-2 text-xs font-semibold text-[var(--ink-secondary)]">
          <div className="flex items-center gap-2" aria-hidden="true">
            <span className="h-3 w-3 rounded-full bg-[var(--truck-vermilion)]" />
            <span className="h-3 w-3 rounded-full bg-[var(--truck-marigold)]" />
          </div>
          <span className="rounded-full bg-[var(--md-surface-container-lowest)] px-3 py-0.5 text-[11px] font-bold tracking-wider ring-1 ring-[var(--md-outline-variant)]">
            <bdi dir="ltr">PK • MNS-2024</bdi>
          </span>
          <div className="flex items-center gap-2" aria-hidden="true">
            <span className="h-3 w-3 rounded-full bg-[var(--truck-marigold)]" />
            <span className="h-3 w-3 rounded-full bg-[var(--truck-vermilion)]" />
          </div>
        </div>
        <div className="bg-[var(--truck-blue)]">
          <Jhalar />
        </div>
      </div>
    </section>
  );
}
