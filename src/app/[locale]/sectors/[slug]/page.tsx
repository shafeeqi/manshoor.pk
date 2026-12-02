import React from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SectorIcon, type SectorIconKey } from "@/components/ornaments";
import { PledgeCard } from "@/components/public/PledgeCard";
import { PromiseGauge } from "@/components/public/PromiseGauge";
import { PublicShell } from "@/components/public/PublicShell";
import { SEED_SECTORS } from "@/db/seed-data";
import { computeTotals, getAllLedgerPledges } from "@/lib/ledger";
import { assertLocale, buildLocaleMetadata } from "@/lib/locale-route";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale: rawLocale, slug } = await params;
  const locale = assertLocale(rawLocale);
  const sector = SEED_SECTORS.find((s) => s.id === slug);
  if (!sector) return {};
  const title = locale === "ur" ? sector.nameUr : sector.nameEn;
  return buildLocaleMetadata(locale, `/sectors/${sector.id}`, title, title);
}

export default async function SectorDetailPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale: rawLocale, slug } = await params;
  const locale = assertLocale(rawLocale);
  const sector = SEED_SECTORS.find((s) => s.id === slug);
  if (!sector) notFound();

  const items = getAllLedgerPledges().filter((p) => p.sectorId === sector.id);
  const totals = computeTotals(items);

  return (
    <PublicShell locale={locale} currentPath={`/${locale}/sectors/${sector.id}`}>
      <div className="space-y-8">
        <header className="flex flex-col gap-6 rounded-[28px] border border-[var(--md-outline-variant)] bg-[var(--md-surface-container-low)] p-6 shadow-[var(--md-elevation-1)] md:flex-row md:items-center md:justify-between">
          <div className="flex items-center gap-4">
            <SectorIcon sector={sector.iconKey as SectorIconKey} className="h-14 w-14" />
            <div>
              <h1 className="text-2xl font-bold sm:text-3xl">
                {locale === "ur" ? sector.nameUr : sector.nameEn}
              </h1>
              <p className="mt-1 text-sm text-[var(--ink-secondary)]">
                {locale === "ur"
                  ? "وفاقی اور خیبر پختونخوا حکومتوں کے اس شعبے کے تمام وعدے"
                  : "All tracked commitments across Federal & KP governments in this sector."}
              </p>
            </div>
          </div>

          <div className="md:w-72">
            <PromiseGauge
              title={locale === "ur" ? sector.nameUr : sector.nameEn}
              totals={totals}
              locale={locale}
            />
          </div>
        </header>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {items.map((p) => (
            <PledgeCard key={p.code} pledge={p} locale={locale} />
          ))}
        </div>
      </div>
    </PublicShell>
  );
}
