"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ParrotMark, StatusSeal } from "@/components/ornaments";
import type { LedgerPledge } from "@/data/pmln-2024-extracted";
import { PUBLIC_STRINGS, type Locale } from "@/lib/i18n/public-strings";

interface TotaFalWidgetProps {
  locale: Locale;
  cards: LedgerPledge[];
  initialIndex?: number;
}

export function TotaFalWidget({
  locale,
  cards,
  initialIndex = 0,
}: TotaFalWidgetProps) {
  const [index, setIndex] = useState(initialIndex % Math.max(1, cards.length));
  const t = PUBLIC_STRINGS[locale];
  const current = cards[index] ?? cards[0];
  if (!current) return null;

  const drawNext = () => {
    if (cards.length <= 1) return;
    const next = (index + 1 + Math.floor(Math.random() * (cards.length - 1))) % cards.length;
    setIndex(next);
  };

  return (
    <section className="rounded-[24px] border border-[var(--md-outline-variant)] bg-[var(--md-surface-container-low)] p-5 shadow-[var(--md-elevation-1)] sm:p-6">
      <div className="flex flex-wrap items-center gap-4">
        <ParrotMark className="h-16 w-16 shrink-0" />
        <div className="min-w-0 flex-1">
          <h2 className="text-lg font-bold text-[var(--ink-primary)]">
            {t.home.totafalTitle}
          </h2>
          <p className="text-sm text-[var(--ink-muted)]">{t.home.totafalHint}</p>
        </div>
      </div>

      <div className="mt-4 rounded-[16px] border border-[var(--md-outline-variant)] bg-[var(--md-surface-container-lowest)] p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="tabular-nums text-xs font-bold text-[var(--ink-muted)]">
            <bdi dir="ltr">{current.code}</bdi> •{" "}
            {current.governmentId === "kp" ? t.nav.kp : t.nav.federal}
          </span>
          <StatusSeal
            status={current.publicStatus}
            label={t.statuses[current.publicStatus]}
            size="sm"
          />
        </div>
        <p className="mt-2 text-base font-bold text-[var(--ink-primary)]">
          <Link href={`/${locale}/pledges/${current.code}`} className="hover:text-[var(--md-primary)] hover:underline">
            {locale === "ur" ? current.summaryUr : current.summaryEn}
          </Link>
        </p>
      </div>

      <div className="mt-4 flex flex-wrap gap-2.5">
        <button
          type="button"
          onClick={drawNext}
          className="chamak-shimmer inline-flex min-h-[44px] flex-1 items-center justify-center rounded-full bg-[var(--md-tertiary)] px-5 text-sm font-semibold text-[var(--md-on-tertiary)] shadow-sm transition hover:brightness-110"
        >
          {t.home.totafalBtn}
        </button>
        <Link
          href={`/${locale}/pledges/${current.code}`}
          className="inline-flex min-h-[44px] items-center justify-center rounded-full border border-[var(--md-outline)] bg-[var(--md-surface-container-lowest)] px-5 text-sm font-semibold text-[var(--ink-primary)] hover:bg-[var(--md-surface-container-high)]"
        >
          {t.detail.evidenceRoadTitle}
        </Link>
      </div>
    </section>
  );
}
