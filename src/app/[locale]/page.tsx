import React from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { SectorIcon, type SectorIconKey } from "@/components/ornaments";
import { ManshoorTruckHero } from "@/components/public/ManshoorTruckHero";
import { PledgeCard } from "@/components/public/PledgeCard";
import { PromiseGauge } from "@/components/public/PromiseGauge";
import { PublicShell } from "@/components/public/PublicShell";
import { TotaFalWidget } from "@/components/public/TotaFalWidget";
import { SEED_SECTORS } from "@/db/seed-data";
import { PUBLIC_STRINGS } from "@/lib/i18n/public-strings";
import {
  computeTotals,
  getAllLedgerPledges,
  getRecentlyStamped,
} from "@/lib/ledger";
import { assertLocale, buildLocaleMetadata } from "@/lib/locale-route";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const locale = assertLocale((await params).locale);
  const t = PUBLIC_STRINGS[locale];
  return buildLocaleMetadata(locale, "/", t.tagline, t.home.heroSub);
}

const FEATURED_SECTOR_IDS = [
  "education",
  "health",
  "employment",
  "energy",
  "water",
  "women",
  "youth",
  "merged_districts",
];

export default async function LocalizedHomePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const locale = assertLocale((await params).locale);
  const t = PUBLIC_STRINGS[locale];

  const allPledges = getAllLedgerPledges();
  const totalsAll = computeTotals(allPledges);
  const totalsFed = computeTotals(
    allPledges.filter((p) => p.governmentId === "federal")
  );
  const totalsKp = computeTotals(
    allPledges.filter((p) => p.governmentId === "kp")
  );

  const recent = getRecentlyStamped(3);
  const featuredSectors = SEED_SECTORS.filter((s) =>
    FEATURED_SECTOR_IDS.includes(s.id)
  );

  return (
    <PublicShell locale={locale} currentPath={`/${locale}`}>
      <div className="space-y-12">
        <ManshoorTruckHero locale={locale} totals={totalsAll} />

        {/* Federal | KP Equal-Weight Promise Meter */}
        <section aria-labelledby="meter-heading" className="space-y-4">
          <div className="text-center">
            <h2 id="meter-heading" className="text-2xl font-bold text-[var(--ink-primary)]">
              {t.home.meterTitle}
            </h2>
            <p className="mt-1 text-sm text-[var(--ink-secondary)]">
              {t.home.meterSub}
            </p>
          </div>
          <div className="grid gap-6 md:grid-cols-2">
            <div className="space-y-2.5">
              <PromiseGauge
                title={locale === "ur" ? "وفاقی حکومت (مسلم لیگ ن)" : "Federal Government (PML-N-led)"}
                totals={totalsFed}
                locale={locale}
              />
              <Link
                href={`/${locale}/federal`}
                className="inline-flex min-h-[44px] w-full items-center justify-center rounded-full bg-[var(--md-secondary-container)] px-5 text-sm font-semibold text-[var(--md-on-secondary-container)] transition hover:brightness-95"
              >
                {t.nav.federal} Scorecard
              </Link>
            </div>
            <div className="space-y-2.5">
              <PromiseGauge
                title={locale === "ur" ? "حکومتِ خیبر پختونخوا (پی ٹی آئی)" : "KP Government (PTI-led)"}
                totals={totalsKp}
                locale={locale}
              />
              <Link
                href={`/${locale}/kp`}
                className="inline-flex min-h-[44px] w-full items-center justify-center rounded-full bg-[var(--md-secondary-container)] px-5 text-sm font-semibold text-[var(--md-on-secondary-container)] transition hover:brightness-95"
              >
                {t.nav.kp} Scorecard
              </Link>
            </div>
          </div>
        </section>

        {/* Recently Stamped */}
        <section aria-labelledby="stamped-heading" className="space-y-4">
          <div>
            <h2 id="stamped-heading" className="text-xl font-bold">
              {t.home.recentlyStamped}
            </h2>
            <p className="text-sm text-[var(--ink-secondary)]">
              {t.home.recentlyStampedSub}
            </p>
          </div>
          <div className="grid gap-4 md:grid-cols-3">
            {recent.map((pledge) => (
              <PledgeCard key={pledge.code} pledge={pledge} locale={locale} compact />
            ))}
          </div>
        </section>

        {/* What Matters To You? M3 Tonal Sector Tiles */}
        <section aria-labelledby="sectors-heading" className="space-y-4">
          <div>
            <h2 id="sectors-heading" className="text-xl font-bold">
              {t.home.sectorsTitle}
            </h2>
            <p className="text-sm text-[var(--ink-secondary)]">
              {t.home.sectorsSub}
            </p>
          </div>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {featuredSectors.map((sec) => {
              const count = allPledges.filter((p) => p.sectorId === sec.id).length;
              return (
                <Link
                  key={sec.id}
                  href={`/${locale}/sectors/${sec.id}`}
                  className="chamak-shimmer flex min-h-[112px] flex-col items-center justify-center gap-2 rounded-[20px] border border-[var(--md-outline-variant)] bg-[var(--md-surface-container-low)] p-4 text-center shadow-[var(--md-elevation-1)] transition hover:bg-[var(--md-surface-container)]"
                >
                  <SectorIcon sector={sec.iconKey as SectorIconKey} className="h-9 w-9" />
                  <span className="text-sm font-bold text-[var(--ink-primary)]">
                    {locale === "ur" ? sec.nameUr : sec.nameEn}
                  </span>
                  <span className="tabular-nums text-xs font-medium text-[var(--ink-muted)]">
                    {count} {locale === "ur" ? "وعدے" : "pledges"}
                  </span>
                </Link>
              );
            })}
          </div>
        </section>

        {/* Tota Fal + How It Works */}
        <div className="grid gap-6 lg:grid-cols-2">
          <TotaFalWidget locale={locale} cards={allPledges} />

          <section className="rounded-[24px] border border-[var(--md-outline-variant)] bg-[var(--md-surface-container-low)] p-5 shadow-[var(--md-elevation-1)] sm:p-6">
            <h2 className="text-lg font-bold">{t.home.howTitle}</h2>
            <ol className="mt-4 space-y-3">
              {t.home.steps.map((step) => (
                <li
                  key={step.title}
                  className="rounded-[16px] border border-[var(--md-outline-variant)] bg-[var(--md-surface-container-lowest)] p-3.5"
                >
                  <h3 className="text-sm font-bold text-[var(--ink-primary)]">
                    {step.title}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-[var(--ink-secondary)]">
                    {step.body}
                  </p>
                </li>
              ))}
            </ol>
          </section>
        </div>

        {/* M3 Tonal WhatsApp & Trust Banner */}
        <section className="flex flex-col items-start justify-between gap-4 rounded-[24px] bg-[var(--md-primary-container)] p-6 text-[var(--md-on-primary-container)] sm:flex-row sm:items-center">
          <div>
            <h2 className="text-lg font-bold">{t.home.whatsappTitle}</h2>
            <p className="text-sm opacity-90">{t.home.whatsappBody}</p>
            <div className="mt-2 flex flex-wrap gap-3 text-xs font-semibold">
              <Link href={`/${locale}/methodology`} className="inline-flex min-h-[44px] items-center underline">
                {t.home.trustLinks.methodology}
              </Link>
              <Link href={`/${locale}/corrections`} className="inline-flex min-h-[44px] items-center underline">
                {t.home.trustLinks.corrections}
              </Link>
              <Link href={`/${locale}/data`} className="inline-flex min-h-[44px] items-center underline">
                {t.home.trustLinks.openData}
              </Link>
            </div>
          </div>

          <a
            href="https://whatsapp.com/channel/PLACEHOLDER"
            target="_blank"
            rel="noopener noreferrer"
            className="chamak-shimmer inline-flex min-h-[44px] items-center justify-center rounded-full bg-[var(--md-tertiary)] px-6 text-sm font-semibold text-[var(--md-on-tertiary)] shadow-sm transition hover:brightness-110"
          >
            {t.home.whatsappCta}
          </a>
        </section>
      </div>
    </PublicShell>
  );
}
