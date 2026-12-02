import React from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  ChamakPatti,
  MilestoneStone,
  SectorIcon,
  StatusSeal,
  type SectorIconKey,
} from "@/components/ornaments";
import { PledgeCard } from "@/components/public/PledgeCard";
import { PublicShell } from "@/components/public/PublicShell";
import { formatDateLocalized, PUBLIC_STRINGS } from "@/lib/i18n/public-strings";
import {
  getAllLedgerPledges,
  getGovernmentInfo,
  getPartyInfo,
  getPledgeByCode,
  getSectorInfo,
} from "@/lib/ledger";
import { assertLocale, buildLocaleMetadata } from "@/lib/locale-route";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; code: string }>;
}): Promise<Metadata> {
  const { locale: rawLocale, code } = await params;
  const locale = assertLocale(rawLocale);
  const pledge = getPledgeByCode(code);
  if (!pledge) return {};
  const summary = locale === "ur" ? pledge.summaryUr : pledge.summaryEn;
  return buildLocaleMetadata(
    locale,
    `/pledges/${pledge.code}`,
    `${pledge.code}: ${summary}`,
    pledge.quoteOriginal,
    `/api/og/${locale}/pledge/${pledge.code}`
  );
}

export default async function PledgeDetailPage({
  params,
}: {
  params: Promise<{ locale: string; code: string }>;
}) {
  const { locale: rawLocale, code } = await params;
  const locale = assertLocale(rawLocale);
  const pledge = getPledgeByCode(code);
  if (!pledge) notFound();

  const t = PUBLIC_STRINGS[locale];
  const gov = getGovernmentInfo(pledge.governmentId);
  const party = getPartyInfo(pledge.partyId);
  const sector = getSectorInfo(pledge.sectorId);

  const primarySummary = locale === "ur" ? pledge.summaryUr : pledge.summaryEn;
  const otherSummary = locale === "ur" ? pledge.summaryEn : pledge.summaryUr;
  const latestChange = pledge.statusChanges[pledge.statusChanges.length - 1];
  const shareUrl = `${process.env.APP_URL || "https://manshoor.pk"}/${locale}/pledges/${pledge.code}`;
  const whatsappShareHref = `https://wa.me/?text=${encodeURIComponent(
    `${pledge.code} — ${primarySummary} (${t.statuses[pledge.publicStatus]}) ${shareUrl}`
  )}`;

  const related = getAllLedgerPledges()
    .filter((p) => p.sectorId === pledge.sectorId && p.code !== pledge.code)
    .slice(0, 3);

  return (
    <PublicShell locale={locale} currentPath={`/${locale}/pledges/${pledge.code}`}>
      <div className="space-y-8">
        <div>
          <Link
            href={`/${locale}/pledges`}
            className="inline-flex min-h-[44px] items-center rounded-full px-3 text-sm font-semibold text-[var(--md-primary)] hover:bg-[var(--md-surface-container-high)]"
          >
            <span className="me-1.5" aria-hidden="true">{locale === "ur" ? "→" : "←"}</span>
            {t.detail.backToExplore}
          </Link>
        </div>

        {/* Material 3 Elevated Hero Card */}
        <article className="overflow-hidden rounded-[28px] border border-[var(--md-outline-variant)] bg-[var(--md-surface-container-low)] shadow-[var(--md-elevation-2)]">
          <ChamakPatti heightClass="h-1.5" />
          <div className="space-y-6 p-5 sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <span className="tabular-nums rounded-lg bg-[var(--md-primary-container)] px-3 py-1 text-xs font-bold text-[var(--md-on-primary-container)]">
                  <bdi dir="ltr">{pledge.code}</bdi>
                </span>
                <span className="rounded-lg bg-[var(--md-surface-container-lowest)] px-3 py-1 text-xs font-bold ring-1 ring-[var(--md-outline-variant)]">
                  <bdi>{party.monogram}</bdi> — {locale === "ur" ? party.nameUr : party.nameEn}
                </span>
                <span className="rounded-lg bg-[var(--md-surface-container-lowest)] px-3 py-1 text-xs font-medium text-[var(--ink-secondary)] ring-1 ring-[var(--md-outline-variant)]">
                  {locale === "ur" ? gov.nameUr : gov.nameEn}
                </span>
              </div>

              <StatusSeal
                status={pledge.publicStatus}
                label={t.statuses[pledge.publicStatus]}
                animateStamp
              />
            </div>

            <h1 className="text-xl font-bold leading-snug text-[var(--ink-primary)] sm:text-3xl">
              {primarySummary}
            </h1>

            <details className="rounded-2xl border border-[var(--md-outline-variant)] bg-[var(--md-surface-container-lowest)] px-4 py-1">
              <summary className="flex min-h-[44px] cursor-pointer items-center text-xs font-semibold text-[var(--md-primary)]">
                {t.detail.toggleOtherLang}
              </summary>
              <p
                lang={locale === "ur" ? "en" : "ur"}
                dir={locale === "ur" ? "ltr" : "rtl"}
                className="pb-3 pt-1 text-sm text-[var(--ink-secondary)]"
              >
                {otherSummary}
              </p>
            </details>

            {/* M3 Verbatim Quote Container */}
            <section className="rounded-[20px] border-s-4 border-[var(--md-primary)] bg-[var(--md-surface-container)] p-4 sm:p-5">
              <h2 className="text-xs font-bold uppercase tracking-wider text-[var(--ink-muted)]">
                {t.detail.verbatimHeading}
              </h2>
              <blockquote
                lang={pledge.quoteLanguage}
                dir={pledge.quoteLanguage === "ur" ? "rtl" : "ltr"}
                className="mt-2 text-base leading-relaxed text-[var(--ink-primary)]"
              >
                <bdi>{pledge.quoteOriginal}</bdi>
              </blockquote>
              <p className="mt-2.5 text-xs font-semibold text-[var(--ink-muted)]">
                {locale === "ur" ? party.shortName : party.nameEn} •{" "}
                {locale === "ur" ? `صفحہ ${pledge.page}` : `Manifesto p. ${pledge.page}`}
              </p>
            </section>

            {/* M3 Tonal Metadata Grid */}
            <div className="grid grid-cols-2 gap-3 text-sm sm:grid-cols-4">
              <div className="rounded-2xl border border-[var(--md-outline-variant)] bg-[var(--md-surface-container-lowest)] p-3.5">
                <span className="block text-xs text-[var(--ink-muted)]">
                  {t.explore.filters.sector}
                </span>
                <span className="mt-1 inline-flex items-center gap-1.5 font-bold">
                  <SectorIcon sector={sector.iconKey as SectorIconKey} className="h-4 w-4" />
                  {locale === "ur" ? sector.nameUr : sector.nameEn}
                </span>
              </div>
              <div className="rounded-2xl border border-[var(--md-outline-variant)] bg-[var(--md-surface-container-lowest)] p-3.5">
                <span className="block text-xs text-[var(--ink-muted)]">
                  {t.detail.deadlineLabel}
                </span>
                <span className="mt-1 block font-bold">{pledge.deadlineText}</span>
              </div>
              <div className="rounded-2xl border border-[var(--md-outline-variant)] bg-[var(--md-surface-container-lowest)] p-3.5">
                <span className="block text-xs text-[var(--ink-muted)]">
                  {t.detail.lastReviewed}
                </span>
                <span className="mt-1 block font-bold">
                  {formatDateLocalized(pledge.lastReviewedAt, locale)}
                </span>
              </div>
              <div className="rounded-2xl border border-[var(--md-outline-variant)] bg-[var(--md-surface-container-lowest)] p-3.5">
                <span className="block text-xs text-[var(--ink-muted)]">
                  {t.detail.verifiedBy}
                </span>
                <span className="mt-1 block font-bold">
                  {latestChange
                    ? locale === "ur"
                      ? latestChange.verifiedByUr
                      : latestChange.verifiedByEn
                    : locale === "ur"
                    ? "منشور تصدیقی ٹیم"
                    : "Manshoor Verification Team"}
                </span>
              </div>
            </div>

            {!pledge.measurable && (
              <div className="rounded-2xl bg-[var(--status-partial-bg)] p-3.5 text-xs font-semibold text-[var(--status-partial)]">
                <strong>{t.explore.vagueBadge}:</strong>{" "}
                {locale === "ur" ? pledge.vaguenessNoteUr : pledge.vaguenessNoteEn}
              </div>
            )}

            {/* M3 Pill Actions */}
            <div className="flex flex-wrap gap-3 pt-1">
              <a
                href={whatsappShareHref}
                target="_blank"
                rel="noopener noreferrer"
                className="chamak-shimmer inline-flex min-h-[44px] items-center justify-center rounded-full bg-[var(--md-tertiary)] px-6 text-sm font-semibold text-[var(--md-on-tertiary)] shadow-sm transition hover:brightness-110"
              >
                {t.detail.shareWhatsapp}
              </a>
              <a
                href={`/api/og/${locale}/pledge/${pledge.code}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[44px] items-center justify-center rounded-full border border-[var(--md-outline)] bg-[var(--md-surface-container-lowest)] px-5 text-sm font-semibold text-[var(--ink-primary)] transition hover:bg-[var(--md-surface-container-high)]"
              >
                {locale === "ur" ? "شیئر کارڈ (PNG) ↗" : "Share Plaque (PNG) ↗"}
              </a>
              <Link
                href={`/${locale}/submit?pledge=${pledge.code}`}
                className="inline-flex min-h-[44px] items-center justify-center rounded-full border border-[var(--md-outline)] bg-[var(--md-surface-container-lowest)] px-6 text-sm font-semibold text-[var(--ink-primary)] transition hover:bg-[var(--md-surface-container-high)]"
              >
                {t.detail.reportError}
              </Link>
            </div>
          </div>
        </article>

        {/* Signature Moment #4: The Evidence Road (M3 Connected Timeline) */}
        <section className="rounded-[28px] border border-[var(--md-outline-variant)] bg-[var(--md-surface-container-low)] p-5 shadow-[var(--md-elevation-1)] sm:p-8">
          <h2 className="text-xl font-bold">{t.detail.evidenceRoadTitle}</h2>
          <p className="mt-1 text-sm text-[var(--ink-secondary)]">
            {t.detail.evidenceRoadSub}
          </p>

          <div
            aria-hidden="true"
            className="mt-5 hidden h-4 w-full items-center rounded-full bg-[#2E2925] px-4 lg:flex"
          >
            <div className="h-0.5 w-full border-t-2 border-dashed border-[var(--truck-yellow)]" />
          </div>

          <div className="relative mt-5 space-y-4 border-s-4 border-dashed border-[#2E2925] ps-4 lg:grid lg:grid-cols-3 lg:gap-4 lg:space-y-0 lg:border-s-0 lg:ps-0">
            <MilestoneStone
              title={t.detail.startMile}
              date={`p. ${pledge.page}`}
              note={pledge.quoteOriginal.slice(0, 140)}
              badgeText={party.monogram}
              highlight="official"
            />

            {pledge.evidence.length === 0 ? (
              <MilestoneStone
                title={t.statuses.unverified}
                date="—"
                note={t.detail.noEvidenceYet}
                badgeText="0"
                highlight="default"
              />
            ) : (
              pledge.evidence.map((ev) => (
                <MilestoneStone
                  key={ev.id}
                  title={ev.title}
                  date={`${ev.publishedDate} • ${ev.publisher}`}
                  note={ev.excerpt}
                  badgeText={ev.isPrimaryOfficialSource ? "Official" : "Source"}
                  highlight={ev.isPrimaryOfficialSource ? "official" : "default"}
                />
              ))
            )}

            <MilestoneStone
              title={t.detail.currentStandTitle}
              date={formatDateLocalized(pledge.lastReviewedAt, locale)}
              note={
                latestChange
                  ? locale === "ur"
                    ? latestChange.rationaleUr
                    : latestChange.rationaleEn
                  : t.detail.noEvidenceYet
              }
              badgeText={t.statuses[pledge.publicStatus]}
              highlight={pledge.publicStatus === "unverified" ? "default" : "checkpoint"}
            />
          </div>
        </section>

        {pledge.statusChanges.some((sc) => sc.isCorrection) && (
          <section className="rounded-[24px] border border-[var(--status-partial)]/40 bg-[var(--status-partial-bg)] p-5">
            <h2 className="text-base font-bold text-[var(--status-partial)]">
              {t.detail.correctionsTitle}
            </h2>
            <ul className="mt-2 space-y-2 text-sm">
              {pledge.statusChanges
                .filter((sc) => sc.isCorrection)
                .map((sc) => (
                  <li key={sc.id}>
                    <strong>{formatDateLocalized(sc.reviewedAt, locale)}:</strong>{" "}
                    {sc.correctionNotePublic}
                  </li>
                ))}
            </ul>
          </section>
        )}

        {related.length > 0 && (
          <section className="space-y-4">
            <h2 className="text-lg font-bold">{t.detail.relatedTitle}</h2>
            <div className="grid gap-4 md:grid-cols-3">
              {related.map((item) => (
                <PledgeCard key={item.code} pledge={item} locale={locale} compact />
              ))}
            </div>
          </section>
        )}
      </div>
    </PublicShell>
  );
}
