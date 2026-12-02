import React from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { ChakorBird } from "@/components/ornaments";
import { PledgeCard } from "@/components/public/PledgeCard";
import { PublicShell } from "@/components/public/PublicShell";
import { SEED_SECTORS } from "@/db/seed-data";
import { formatNumber, PUBLIC_STRINGS } from "@/lib/i18n/public-strings";
import {
  computeTotals,
  filterAndSortPledges,
  getAllLedgerPledges,
  type PledgeQueryFilters,
} from "@/lib/ledger";
import { assertLocale, buildLocaleMetadata } from "@/lib/locale-route";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const locale = assertLocale((await params).locale);
  const t = PUBLIC_STRINGS[locale];
  return buildLocaleMetadata(locale, "/pledges", t.explore.title, t.explore.subtitle);
}

interface ExplorePageProps {
  params: Promise<{ locale: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

function strParam(v: string | string[] | undefined): string | undefined {
  return typeof v === "string" && v.trim() !== "" ? v.trim() : undefined;
}

function buildFilterUrl(
  locale: string,
  current: PledgeQueryFilters,
  patch: Partial<PledgeQueryFilters>
) {
  const merged = { ...current, ...patch };
  const params = new URLSearchParams();
  if (merged.q) params.set("q", merged.q);
  if (merged.status && merged.status !== "all") params.set("status", merged.status);
  if (merged.government && merged.government !== "all") params.set("government", merged.government);
  if (merged.sector && merged.sector !== "all") params.set("sector", merged.sector);
  if (merged.measurable && merged.measurable !== "all") params.set("measurable", merged.measurable);
  if (merged.deadline && merged.deadline !== "all") params.set("deadline", merged.deadline);
  if (merged.sort && merged.sort !== "newest") params.set("sort", merged.sort);
  if (merged.view && merged.view !== "grid") params.set("view", merged.view);
  const qs = params.toString();
  return qs ? `/${locale}/pledges?${qs}` : `/${locale}/pledges`;
}

export default async function ExplorePledgesPage({
  params,
  searchParams,
}: ExplorePageProps) {
  const locale = assertLocale((await params).locale);
  const raw = await searchParams;
  const t = PUBLIC_STRINGS[locale];

  const filters: PledgeQueryFilters = {
    q: strParam(raw.q),
    status: (strParam(raw.status) as PledgeQueryFilters["status"]) ?? "all",
    government: (strParam(raw.government) as PledgeQueryFilters["government"]) ?? "all",
    party: (strParam(raw.party) as PledgeQueryFilters["party"]) ?? "all",
    sector: strParam(raw.sector) ?? "all",
    measurable: (strParam(raw.measurable) as PledgeQueryFilters["measurable"]) ?? "all",
    deadline: (strParam(raw.deadline) as PledgeQueryFilters["deadline"]) ?? "all",
    sort: (strParam(raw.sort) as PledgeQueryFilters["sort"]) ?? "newest",
    view: (strParam(raw.view) as PledgeQueryFilters["view"]) ?? "grid",
  };

  const allPledges = getAllLedgerPledges();
  const results = filterAndSortPledges(allPledges, filters);
  const totals = computeTotals(allPledges);
  const fedCount = allPledges.filter((p) => p.governmentId === "federal").length;
  const kpCount = allPledges.filter((p) => p.governmentId === "kp").length;

  const hasActiveFilters = Boolean(
    filters.q ||
      (filters.status && filters.status !== "all") ||
      (filters.government && filters.government !== "all") ||
      (filters.sector && filters.sector !== "all") ||
      (filters.measurable && filters.measurable !== "all") ||
      (filters.deadline && filters.deadline !== "all")
  );

  return (
    <PublicShell locale={locale} currentPath={`/${locale}/pledges`}>
      <div className="space-y-5">
        {/* Material 3 Search & Filter Surface */}
        <header className="rounded-[24px] border border-[var(--md-outline-variant)] bg-[var(--md-surface-container-low)] p-4 shadow-[var(--md-elevation-1)] sm:p-6">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h1 className="text-xl font-bold sm:text-2xl">{t.explore.title}</h1>
            <p className="tabular-nums text-xs font-semibold text-[var(--ink-muted)]">
              {formatNumber(results.length, locale)} / {formatNumber(allPledges.length, locale)}{" "}
              {t.explore.resultsLabel}
            </p>
          </div>

          <form method="GET" action={`/${locale}/pledges`} className="mt-4 space-y-3">
            {/* M3 Pill Search Bar */}
            <div className="flex flex-col gap-2 sm:flex-row">
              <label htmlFor="pledge-search" className="sr-only">
                {t.explore.searchPlaceholder}
              </label>
              <input
                id="pledge-search"
                type="search"
                name="q"
                defaultValue={filters.q ?? ""}
                placeholder={t.explore.searchPlaceholder}
                className="min-h-[48px] min-w-0 flex-1 rounded-full bg-[var(--md-surface-container-high)] px-5 py-2.5 text-sm text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:bg-[var(--md-surface-container-lowest)]"
              />
              <button
                type="submit"
                className="chamak-shimmer min-h-[48px] w-full shrink-0 rounded-full bg-[var(--md-primary)] px-6 text-sm font-semibold text-[var(--md-on-primary)] shadow-sm transition hover:brightness-110 sm:w-auto"
              >
                {t.explore.applyFilters}
              </button>
            </div>

            {/* M3 Filter Chips */}
            <div className="flex flex-wrap items-center gap-1.5">
              {(
                [
                  { id: "all", label: `${t.explore.filters.all} (${formatNumber(allPledges.length, locale)})` },
                  { id: "federal", label: `${t.nav.federal} (${formatNumber(fedCount, locale)})` },
                  { id: "kp", label: `${t.nav.kp} (${formatNumber(kpCount, locale)})` },
                ] as const
              ).map((g) => {
                const active = (filters.government ?? "all") === g.id;
                return (
                  <Link
                    key={g.id}
                    href={buildFilterUrl(locale, filters, { government: g.id })}
                    className={`inline-flex min-h-[44px] items-center rounded-lg px-3.5 text-xs font-semibold transition ${
                      active
                        ? "bg-[var(--md-secondary-container)] text-[var(--md-on-secondary-container)]"
                        : "border border-[var(--md-outline-variant)] bg-[var(--md-surface-container-lowest)] text-[var(--ink-secondary)] hover:bg-[var(--md-surface-container-high)]"
                    }`}
                  >
                    {active && <span className="me-1.5" aria-hidden="true">✓</span>}
                    {g.label}
                  </Link>
                );
              })}

              <span aria-hidden="true" className="mx-1 hidden h-5 w-px bg-[var(--md-outline-variant)] sm:inline-block" />

              {(
                [
                  { id: "fulfilled", count: totals.fulfilled },
                  { id: "partially_fulfilled", count: totals.partially_fulfilled },
                  { id: "unfulfilled", count: totals.unfulfilled },
                  { id: "unverified", count: totals.unverified },
                ] as const
              ).map((s) => {
                const active = filters.status === s.id;
                return (
                  <Link
                    key={s.id}
                    href={buildFilterUrl(locale, filters, {
                      status: active ? "all" : s.id,
                    })}
                    className={`inline-flex min-h-[44px] items-center rounded-lg px-3 text-xs font-semibold transition ${
                      active
                        ? "bg-[var(--md-primary-container)] text-[var(--md-on-primary-container)]"
                        : "border border-[var(--md-outline-variant)] bg-[var(--md-surface-container-lowest)] text-[var(--ink-secondary)] hover:bg-[var(--md-surface-container-high)]"
                    }`}
                  >
                    {active && <span className="me-1.5" aria-hidden="true">✓</span>}
                    {t.statuses[s.id]} ({formatNumber(s.count, locale)})
                  </Link>
                );
              })}
            </div>

            {/* M3 Accordion / Collapsible Filter Bar */}
            <details className="rounded-2xl border border-[var(--md-outline-variant)] bg-[var(--md-surface-container-lowest)] px-3 py-1.5 lg:open">
              <summary className="flex min-h-[44px] cursor-pointer list-none items-center justify-between px-1 text-xs font-semibold text-[var(--ink-secondary)]">
                <span>
                  {locale === "ur"
                    ? "مزید فلٹرز (شعبہ، مدت، ترتیب)"
                    : "More filters (Sector, Measurability, Deadline, Sort)"}
                </span>
                <span aria-hidden="true" className="text-[var(--ink-muted)]">▾</span>
              </summary>

              <div className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-5">
                <select
                  name="government"
                  aria-label={t.explore.filters.government}
                  defaultValue={filters.government}
                  className="min-h-[46px] rounded-xl border border-[var(--md-outline-variant)] bg-[var(--md-surface-container-low)] px-3 py-2 text-xs font-semibold"
                >
                  <option value="all">{t.explore.filters.government}: {t.explore.filters.all}</option>
                  <option value="federal">{t.nav.federal}</option>
                  <option value="kp">{t.nav.kp}</option>
                </select>

                <select
                  name="sector"
                  aria-label={t.explore.filters.sector}
                  defaultValue={filters.sector}
                  className="min-h-[46px] rounded-xl border border-[var(--md-outline-variant)] bg-[var(--md-surface-container-low)] px-3 py-2 text-xs font-semibold"
                >
                  <option value="all">{t.explore.filters.sector}: {t.explore.filters.all}</option>
                  {SEED_SECTORS.map((s) => (
                    <option key={s.id} value={s.id}>
                      {locale === "ur" ? s.nameUr : s.nameEn}
                    </option>
                  ))}
                </select>

                <select
                  name="measurable"
                  aria-label={t.explore.filters.measurability}
                  defaultValue={filters.measurable}
                  className="min-h-[46px] rounded-xl border border-[var(--md-outline-variant)] bg-[var(--md-surface-container-low)] px-3 py-2 text-xs font-semibold"
                >
                  <option value="all">{t.explore.filters.measurability}: {t.explore.filters.all}</option>
                  <option value="yes">{t.explore.filters.measurableOnly}</option>
                  <option value="vague">{t.explore.filters.vagueOnly}</option>
                </select>

                <select
                  name="deadline"
                  aria-label={t.explore.filters.deadline}
                  defaultValue={filters.deadline}
                  className="min-h-[46px] rounded-xl border border-[var(--md-outline-variant)] bg-[var(--md-surface-container-low)] px-3 py-2 text-xs font-semibold"
                >
                  <option value="all">{t.explore.filters.deadline}: {t.explore.filters.all}</option>
                  <option value="overdue">{t.explore.filters.overdue}</option>
                  <option value="this_year">{t.explore.filters.thisYear}</option>
                  <option value="2027_2029">{t.explore.filters.later}</option>
                </select>

                <select
                  name="sort"
                  aria-label={t.explore.filters.sort}
                  defaultValue={filters.sort}
                  className="min-h-[46px] rounded-xl border border-[var(--md-outline-variant)] bg-[var(--md-surface-container-low)] px-3 py-2 text-xs font-semibold"
                >
                  <option value="newest">{t.explore.filters.sortNewest}</option>
                  <option value="deadline">{t.explore.filters.sortDeadline}</option>
                  <option value="sector">{t.explore.filters.sortSector}</option>
                  <option value="code">{t.explore.filters.sortCode}</option>
                </select>
              </div>
              <input type="hidden" name="status" value={filters.status ?? "all"} />
              <input type="hidden" name="view" value={filters.view ?? "grid"} />
            </details>
          </form>
        </header>

        {/* Active Filter Bar + M3 Segmented View Toggle */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            {hasActiveFilters && (
              <Link
                href={`/${locale}/pledges`}
                className="inline-flex min-h-[44px] items-center rounded-full bg-[var(--status-unfulfilled-bg)] px-4 text-xs font-semibold text-[var(--status-unfulfilled)]"
              >
                ✕ {t.explore.clearFilters}
              </Link>
            )}
          </div>

          <div className="inline-flex overflow-hidden rounded-full border border-[var(--md-outline)] bg-[var(--md-surface-container-lowest)]">
            <Link
              href={buildFilterUrl(locale, filters, { view: "grid" })}
              className={`inline-flex min-h-[44px] items-center px-4 text-xs font-semibold ${
                filters.view !== "list"
                  ? "bg-[var(--md-secondary-container)] text-[var(--md-on-secondary-container)]"
                  : "text-[var(--ink-secondary)]"
              }`}
            >
              {t.explore.gridView}
            </Link>
            <Link
              href={buildFilterUrl(locale, filters, { view: "list" })}
              className={`inline-flex min-h-[44px] items-center border-s border-[var(--md-outline)] px-4 text-xs font-semibold ${
                filters.view === "list"
                  ? "bg-[var(--md-secondary-container)] text-[var(--md-on-secondary-container)]"
                  : "text-[var(--ink-secondary)]"
              }`}
            >
              {t.explore.listView}
            </Link>
          </div>
        </div>

        {/* Results or Empty State */}
        {results.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-[28px] border border-dashed border-[var(--md-outline)] bg-[var(--md-surface-container-low)] p-10 text-center">
            <ChakorBird className="h-16 w-16" />
            <h2 className="mt-3 text-lg font-bold">{t.explore.emptyTitle}</h2>
            <p className="mt-1 text-sm text-[var(--ink-secondary)]">
              {t.explore.emptyBody}
            </p>
            <Link
              href={`/${locale}/pledges`}
              className="mt-4 inline-flex min-h-[44px] items-center rounded-full bg-[var(--md-primary)] px-6 text-sm font-semibold text-[var(--md-on-primary)]"
            >
              {t.explore.clearFilters}
            </Link>
          </div>
        ) : (
          <div
            className={
              filters.view === "list"
                ? "space-y-3"
                : "grid gap-4 md:grid-cols-2 lg:grid-cols-3"
            }
          >
            {results.map((pledge) => (
              <PledgeCard
                key={pledge.code}
                pledge={pledge}
                locale={locale}
                compact={filters.view === "list"}
              />
            ))}
          </div>
        )}
      </div>
    </PublicShell>
  );
}
