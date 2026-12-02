"use client";

import React, { useEffect, useState } from "react";
import { DESIGN_STRINGS, type Locale } from "@/lib/i18n/design-strings";
import {
  ChakorBird,
  ChamakPatti,
  Jhalar,
  ManshoorLogo,
  MilestoneStone,
  MirrorDots,
  ParrotMark,
  PeacockCorner,
  PhoolBorder,
  SectorIcon,
  StatusSeal,
  TruckLoader,
  type PledgeStatusKey,
  type SectorIconKey,
} from "@/components/ornaments";

interface DesignShowcaseProps {
  initialLocale: Locale;
  initialTheme: "light" | "dark";
  initialLite: boolean;
}

const ORNAMENT_SWATCHES = [
  { name: "Truck Yellow", varName: "--truck-yellow", hex: "#FFC300" },
  { name: "Vermilion", varName: "--truck-vermilion", hex: "#E63B2E" },
  { name: "Royal Blue", varName: "--truck-blue", hex: "#1F4FD1" },
  { name: "Emerald", varName: "--truck-emerald", hex: "#00A86B" },
  { name: "Magenta", varName: "--truck-magenta", hex: "#E0218A" },
  { name: "Turquoise", varName: "--truck-turquoise", hex: "#12B3B3" },
  { name: "Marigold", varName: "--truck-marigold", hex: "#FF8C1A" },
  { name: "Chrome", varName: "--truck-chrome", hex: "#C9CED6" },
];

const SECTOR_LIST: Array<{ key: SectorIconKey; en: string; ur: string }> = [
  { key: "education", en: "Education", ur: "تعلیم" },
  { key: "health", en: "Health", ur: "صحت" },
  { key: "energy", en: "Energy & Power", ur: "توانائی و بجلی" },
  { key: "water", en: "Water & Climate", ur: "پانی اور موسمیات" },
  { key: "agriculture", en: "Agriculture", ur: "زراعت" },
  { key: "infrastructure", en: "Infrastructure", ur: "انفراسٹرکچر" },
  { key: "housing", en: "Housing & Urban", ur: "رہائش و شہری ترقی" },
  { key: "digital", en: "Digital & Tech", ur: "ڈیجیٹل و ٹیکنالوجی" },
  { key: "justice", en: "Justice & Law", ur: "انصاف و قانون" },
  { key: "women", en: "Women & Gender", ur: "خواتین" },
  { key: "youth", en: "Youth & Sports", ur: "نوجوان و کھیل" },
  { key: "merged_districts", en: "Merged Districts", ur: "ضم شدہ اضلاع" },
];

const PARROT_DEMO_CARDS = [
  {
    code: "MNS-KP-0104",
    govEn: "KP Government",
    govUr: "خیبر پختونخوا حکومت",
    textEn: "Solarise 1,000 basic health units across rural districts with uninterrupted backup.",
    textUr: "دیہی اضلاع کے 1,000 بنیادی مراکزِ صحت کو شمسی توانائی پر منتقل کرنا۔",
    status: "partially_fulfilled" as PledgeStatusKey,
  },
  {
    code: "MNS-FED-0042",
    govEn: "Federal Government",
    govUr: "وفاقی حکومت",
    textEn: "Upgrade 200 Rural Health Centres into Model RHCs with 24/7 diagnostics.",
    textUr: "200 دیہی مراکزِ صحت کو 24/7 تشخیصی سہولیات کے ساتھ ماڈل مراکز بنانا۔",
    status: "unverified" as PledgeStatusKey,
  },
  {
    code: "MNS-KP-0018",
    govEn: "KP Government",
    govUr: "خیبر پختونخوا حکومت",
    textEn: "Publish quarterly district procurement data on an open public portal.",
    textUr: "ضلع کی سطح پر خریداری کا سہ ماہی ڈیٹا عوامی پورٹل پر شائع کرنا۔",
    status: "fulfilled" as PledgeStatusKey,
  },
];

export function DesignShowcase({
  initialLocale,
  initialTheme,
  initialLite,
}: DesignShowcaseProps) {
  const [locale, setLocale] = useState<Locale>(initialLocale);
  const [theme, setTheme] = useState<"light" | "dark">(initialTheme);
  const [lite, setLite] = useState<boolean>(initialLite);
  const [autoLiteDetected, setAutoLiteDetected] = useState(false);
  const [stampKey, setStampKey] = useState(0);
  const [parrotIdx, setParrotIdx] = useState(0);

  const t = DESIGN_STRINGS[locale];
  const dir = locale === "ur" ? "rtl" : "ltr";

  useEffect(() => {
    document.documentElement.lang = locale;
    document.documentElement.dir = dir;
  }, [locale, dir]);

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
  }, [theme]);

  useEffect(() => {
    document.documentElement.setAttribute("data-lite", lite ? "true" : "false");
  }, [lite]);

  useEffect(() => {
    // Detect Save-Data or slow-2g/2g automatically if not explicitly overridden by URL
    const nav = navigator as Navigator & {
      connection?: { saveData?: boolean; effectiveType?: string };
    };
    if (
      nav.connection?.saveData ||
      nav.connection?.effectiveType === "2g" ||
      nav.connection?.effectiveType === "slow-2g"
    ) {
      setAutoLiteDetected(true);
      setLite(true);
    }
  }, []);

  const currentParrotCard = PARROT_DEMO_CARDS[parrotIdx];

  return (
    <div
      lang={locale}
      dir={dir}
      className="min-h-screen bg-[var(--surface-canvas)] text-[var(--ink-primary)] transition-colors duration-200"
    >
      {/* Top Truck-Art Frame */}
      <header className="border-b-4 border-[#15110F] bg-[var(--truck-blue)] text-[#FFFDF7]">
        <PhoolBorder />
        <div className="mx-auto max-w-6xl px-4 py-5 sm:px-6">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div className="space-y-2">
              <span className="inline-block rounded-full border border-[var(--truck-yellow)] bg-[#15110F]/60 px-3 py-1 text-xs font-bold tracking-wider text-[var(--truck-yellow)]">
                {t.badgePhase}
              </span>
              <ManshoorLogo />
              <p
                className={
                  locale === "ur"
                    ? "font-ur-display text-xl text-[var(--truck-yellow)]"
                    : "font-en-display text-lg text-[var(--truck-yellow)] sm:text-xl"
                }
              >
                {t.tagline}
              </p>
            </div>

            {/* Mode Controls — all >= 44px touch targets */}
            <div className="rounded-xl border-2 border-[var(--truck-yellow)] bg-[var(--surface-panel)] p-3 text-[var(--ink-primary)] shadow-md">
              <div className="flex flex-wrap items-center gap-2">
                <div role="group" aria-label={t.controls.language} className="flex gap-1.5">
                  <button
                    type="button"
                    onClick={() => setLocale("en")}
                    className={`min-h-[44px] rounded-lg border-2 px-3 text-sm font-bold transition ${
                      locale === "en"
                        ? "border-[#15110F] bg-[var(--truck-yellow)] text-[#15110F]"
                        : "border-[var(--surface-border)] bg-[var(--surface-panel-elevated)] text-[var(--ink-primary)]"
                    }`}
                  >
                    {t.controls.english}
                  </button>
                  <button
                    type="button"
                    onClick={() => setLocale("ur")}
                    className={`min-h-[44px] rounded-lg border-2 px-3 text-sm font-bold transition ${
                      locale === "ur"
                        ? "border-[#15110F] bg-[var(--truck-yellow)] text-[#15110F]"
                        : "border-[var(--surface-border)] bg-[var(--surface-panel-elevated)] text-[var(--ink-primary)]"
                    }`}
                  >
                    {t.controls.urdu}
                  </button>
                </div>

                <div role="group" aria-label={t.controls.theme} className="flex gap-1.5">
                  <button
                    type="button"
                    onClick={() => setTheme(theme === "light" ? "dark" : "light")}
                    className="min-h-[44px] rounded-lg border-2 border-[var(--surface-border)] bg-[var(--surface-panel-elevated)] px-3 text-sm font-semibold text-[var(--ink-primary)]"
                  >
                    {theme === "light" ? `🌙 ${t.controls.dark}` : `☀️ ${t.controls.light}`}
                  </button>
                  <button
                    type="button"
                    onClick={() => setLite((prev) => !prev)}
                    aria-pressed={lite}
                    className={`min-h-[44px] rounded-lg border-2 px-3 text-sm font-semibold ${
                      lite
                        ? "border-[var(--truck-emerald)] bg-[var(--status-fulfilled-bg)] text-[var(--status-fulfilled)]"
                        : "border-[var(--surface-border)] bg-[var(--surface-panel-elevated)] text-[var(--ink-primary)]"
                    }`}
                  >
                    {lite ? t.controls.liteOn : t.controls.liteOff}
                  </button>
                </div>
              </div>
              <p className="mt-1.5 text-xs text-[var(--ink-muted)]">
                {t.controls.connectionNote}
                {autoLiteDetected ? " (Save-Data / 2G detected)" : ""}
              </p>
            </div>
          </div>
        </div>
        <ChamakPatti />
        <Jhalar />
      </header>

      {/* Main Calm Painted Panels */}
      <main className="mx-auto max-w-6xl space-y-8 px-4 py-8 sm:px-6">
        {/* Intro Hero Card */}
        <section className="relative overflow-hidden rounded-2xl border-2 border-[var(--surface-border)] bg-[var(--surface-panel)] p-6 shadow-sm sm:p-8">
          <div className="pointer-events-none absolute top-1 start-1 opacity-85">
            <PeacockCorner className="h-10 w-10 sm:h-14 sm:w-14" />
          </div>
          <div className="pointer-events-none absolute top-1 end-1 opacity-85">
            <PeacockCorner flip className="h-10 w-10 sm:h-14 sm:w-14" />
          </div>

          <div className="relative z-10 mx-auto max-w-3xl px-4 pt-4 text-center sm:px-8 sm:pt-2">
            <h1
              className={
                locale === "ur"
                  ? "font-ur-display text-3xl font-bold sm:text-4xl"
                  : "font-en-display text-2xl tracking-wide sm:text-4xl"
              }
            >
              {t.title}
            </h1>
            <p className="mt-3 text-base text-[var(--ink-secondary)] sm:text-lg">
              {t.subtitle}
            </p>
            <div className="mt-4 flex justify-center">
              <MirrorDots />
            </div>
          </div>
        </section>

        {/* 1. Wordmark & Neutral Party Badges */}
        <section className="rounded-2xl border-2 border-[var(--surface-border)] bg-[var(--surface-panel)] p-5 sm:p-6">
          <h2 className="text-lg font-bold">{t.sections.brand}</h2>
          <p className="mt-1 text-sm text-[var(--ink-secondary)]">
            {t.sections.brandDesc}
          </p>

          <div className="mt-4 flex flex-wrap items-center gap-4">
            <ManshoorLogo compact />
            <div className="flex flex-wrap gap-3">
              {[
                {
                  mono: "PML-N",
                  en: "Pakistan Muslim League (N)",
                  ur: "پاکستان مسلم لیگ (ن)",
                },
                {
                  mono: "PTI",
                  en: "Pakistan Tehreek-e-Insaf",
                  ur: "پاکستان تحریکِ انصاف",
                },
              ].map((party) => (
                <div
                  key={party.mono}
                  className="inline-flex min-h-[44px] items-center gap-2.5 rounded-lg border-2 border-[var(--surface-border)] bg-[var(--surface-panel-elevated)] px-3 py-1.5"
                >
                  <span className="inline-flex h-8 min-w-[44px] items-center justify-center rounded bg-[var(--ink-primary)] px-2 text-xs font-extrabold tracking-wider text-[var(--surface-panel)]">
                    <bdi>{party.mono}</bdi>
                  </span>
                  <span className="text-sm font-semibold text-[var(--ink-primary)]">
                    {locale === "ur" ? party.ur : party.en}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 2. Colour Tokens */}
        <section className="rounded-2xl border-2 border-[var(--surface-border)] bg-[var(--surface-panel)] p-5 sm:p-6">
          <h2 className="text-lg font-bold">{t.sections.palette}</h2>
          <p className="mt-1 text-sm text-[var(--ink-secondary)]">
            {t.sections.paletteDesc}
          </p>

          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {ORNAMENT_SWATCHES.map((sw) => (
              <div
                key={sw.varName}
                className="overflow-hidden rounded-xl border border-[var(--surface-border)] bg-[var(--surface-panel-elevated)]"
              >
                <div
                  className="h-12 w-full"
                  style={{ backgroundColor: `var(${sw.varName})` }}
                />
                <div className="p-2.5">
                  <p className="text-xs font-bold text-[var(--ink-primary)]">
                    {sw.name}
                  </p>
                  <p className="tabular-nums text-xs text-[var(--ink-muted)]">
                    <bdi>{sw.hex}</bdi>
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* 3. Typography Scale */}
        <section className="rounded-2xl border-2 border-[var(--surface-border)] bg-[var(--surface-panel)] p-5 sm:p-6">
          <h2 className="text-lg font-bold">{t.sections.typography}</h2>
          <p className="mt-1 text-sm text-[var(--ink-secondary)]">
            {t.sections.typographyDesc}
          </p>

          <div className="mt-4 grid gap-4 md:grid-cols-2">
            <div
              dir="ltr"
              lang="en"
              className="rounded-xl border border-[var(--surface-border)] bg-[var(--surface-panel-elevated)] p-4"
            >
              <span className="text-xs font-bold uppercase tracking-wider text-[var(--ink-muted)]">
                English • Bungee + Inter
              </span>
              <p className="font-en-display mt-2 text-2xl text-[var(--ink-primary)]">
                PROMISES, ON THE RECORD
              </p>
              <p className="font-en-display-inline mt-1 text-lg text-[var(--truck-blue)]">
                150+ PLEDGES VERIFIED
              </p>
              <p className="mt-2 text-base text-[var(--ink-secondary)]">
                Body Inter 16px: Each status is checked against dated primary
                official documents and independent news sources.
              </p>
              <p className="tabular-nums mt-2 text-sm font-semibold text-[var(--ink-primary)]">
                Tabular Numerals: 0123456789 • 42.8% • Rs. 500M
              </p>
            </div>

            <div
              dir="rtl"
              lang="ur"
              className="rounded-xl border border-[var(--surface-border)] bg-[var(--surface-panel-elevated)] p-4"
            >
              <span className="text-xs font-bold text-[var(--ink-muted)]">
                اردو • Gulzar + Noto Nastaliq Urdu
              </span>
              <p className="font-ur-display mt-2 text-2xl text-[var(--ink-primary)]">
                کیا وعدہ کیا، کتنا نبھایا؟
              </p>
              <p className="font-ur-body mt-2 text-base text-[var(--ink-secondary)]">
                وعدہ نمبر <bdi dir="ltr">MNS-KP-0142</bdi> کی تصدیق دو آزاد
                مراحل سے گزرنے کے بعد ہی عوامی ریکارڈ پر شائع ہوتی ہے۔
              </p>
            </div>
          </div>
        </section>

        {/* 4. Modular SVG Ornament Library */}
        <section className="rounded-2xl border-2 border-[var(--surface-border)] bg-[var(--surface-panel)] p-5 sm:p-6">
          <h2 className="text-lg font-bold">{t.sections.ornaments}</h2>
          <p className="mt-1 text-sm text-[var(--ink-secondary)]">
            {t.sections.ornamentsDesc}
          </p>

          <div className="mt-4 space-y-4">
            <PhoolBorder className="rounded-lg" />
            <ChamakPatti heightClass="h-4" />
            <div className="rounded-lg bg-[#1F4FD1] p-2">
              <Jhalar bells={8} />
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div className="flex flex-col items-center justify-center rounded-xl border border-[var(--surface-border)] bg-[var(--surface-panel-elevated)] p-3">
                <PeacockCorner />
                <span className="mt-1 text-xs font-semibold">PeacockCorner</span>
              </div>
              <div className="flex flex-col items-center justify-center rounded-xl border border-[var(--surface-border)] bg-[var(--surface-panel-elevated)] p-3">
                <ParrotMark />
                <span className="mt-1 text-xs font-semibold">ParrotMark</span>
              </div>
              <div className="flex flex-col items-center justify-center rounded-xl border border-[var(--surface-border)] bg-[var(--surface-panel-elevated)] p-3">
                <ChakorBird />
                <span className="mt-1 text-xs font-semibold">ChakorBird</span>
              </div>
              <div className="flex flex-col items-center justify-center rounded-xl border border-[var(--surface-border)] bg-[var(--surface-panel-elevated)] p-3">
                <MirrorDots />
                <span className="mt-3 text-xs font-semibold">MirrorDots</span>
              </div>
            </div>
          </div>
        </section>

        {/* 5. Status Seals */}
        <section className="rounded-2xl border-2 border-[var(--surface-border)] bg-[var(--surface-panel)] p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold">{t.sections.seals}</h2>
              <p className="mt-1 text-sm text-[var(--ink-secondary)]">
                {t.sections.sealsDesc}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setStampKey((k) => k + 1)}
              className="chamak-shimmer min-h-[44px] rounded-lg border-2 border-[#15110F] bg-[var(--truck-yellow)] px-4 text-sm font-bold text-[#15110F]"
            >
              {locale === "ur" ? "مہر اینیمیشن دوبارہ دیکھیں" : "Replay Stamp Reveal"}
            </button>
          </div>

          <div key={stampKey} className="mt-4 grid gap-3 sm:grid-cols-2">
            {(
              [
                "fulfilled",
                "partially_fulfilled",
                "unfulfilled",
                "unverified",
              ] as PledgeStatusKey[]
            ).map((status) => (
              <div
                key={status}
                className="flex flex-col items-start gap-2 rounded-xl border border-[var(--surface-border)] bg-[var(--surface-panel-elevated)] p-4"
              >
                <StatusSeal
                  status={status}
                  label={t.statuses[status].label}
                  animateStamp
                />
                <p className="text-sm text-[var(--ink-secondary)]">
                  {t.statuses[status].desc}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* 6. Hand-Painted Sector Icons */}
        <section className="rounded-2xl border-2 border-[var(--surface-border)] bg-[var(--surface-panel)] p-5 sm:p-6">
          <h2 className="text-lg font-bold">{t.sections.sectors}</h2>
          <p className="mt-1 text-sm text-[var(--ink-secondary)]">
            {t.sections.sectorsDesc}
          </p>

          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4 md:grid-cols-6">
            {SECTOR_LIST.map((sec) => (
              <div
                key={sec.key}
                className="flex min-h-[88px] flex-col items-center justify-center gap-2 rounded-xl border border-[var(--surface-border)] bg-[var(--surface-panel-elevated)] p-3 text-center"
              >
                <SectorIcon sector={sec.key} className="h-9 w-9" />
                <span className="text-xs font-bold text-[var(--ink-primary)]">
                  {locale === "ur" ? sec.ur : sec.en}
                </span>
              </div>
            ))}
          </div>
        </section>

        {/* 7. Sample Pledge Card, Evidence Milestones & Tota Fal */}
        <section className="rounded-2xl border-2 border-[var(--surface-border)] bg-[var(--surface-panel)] p-5 sm:p-6">
          <h2 className="text-lg font-bold">{t.sections.components}</h2>
          <p className="mt-1 text-sm text-[var(--ink-secondary)]">
            {t.sections.componentsDesc}
          </p>

          <div className="mt-4 rounded-lg border border-dashed border-[var(--status-partial)] bg-[var(--status-partial-bg)] px-3 py-2 text-xs font-semibold text-[var(--status-partial)]">
            {t.neutralityNote}
          </div>

          <div className="mt-5 grid gap-6 lg:grid-cols-2">
            {/* Sample Pledge Card */}
            <article className="overflow-hidden rounded-2xl border-2 border-[#15110F] bg-[var(--surface-panel-elevated)] shadow-sm">
              <ChamakPatti heightClass="h-2.5" />
              <div className="space-y-4 p-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="tabular-nums rounded bg-[var(--ink-primary)] px-2 py-0.5 text-xs font-bold text-[var(--surface-panel)]">
                      <bdi>{t.sampleCard.code}</bdi>
                    </span>
                    <span className="rounded border border-[var(--surface-border)] bg-[var(--surface-panel)] px-2 py-0.5 text-xs font-semibold">
                      {t.sampleCard.govLabel}
                    </span>
                  </div>
                  <StatusSeal
                    status="unverified"
                    label={t.statuses.unverified.label}
                    size="sm"
                  />
                </div>

                <h3 className="text-base font-bold leading-snug text-[var(--ink-primary)]">
                  {t.sampleCard.summary}
                </h3>

                <blockquote
                  lang="en"
                  dir="ltr"
                  className="rounded-lg border-s-4 border-[var(--truck-blue)] bg-[var(--surface-panel)] p-3 text-sm italic text-[var(--ink-secondary)]"
                >
                  &ldquo;{t.sampleCard.quote}&rdquo;
                  <footer className="mt-1 text-xs font-semibold not-italic text-[var(--ink-muted)]">
                    {t.sampleCard.quotePage}
                  </footer>
                </blockquote>

                <div className="flex flex-wrap items-center gap-3 text-xs text-[var(--ink-muted)]">
                  <span>{t.sampleCard.sector}</span>
                  <span>•</span>
                  <span>{t.sampleCard.deadline}</span>
                  <span>•</span>
                  <span>{t.sampleCard.verifiedBy}</span>
                </div>

                {/* >=44px Touch Target Buttons */}
                <div className="flex flex-wrap gap-2.5 pt-1">
                  <button
                    type="button"
                    className="chamak-shimmer min-h-[44px] rounded-xl border-2 border-[#15110F] bg-[var(--truck-yellow)] px-4 text-sm font-bold text-[#15110F]"
                  >
                    {t.sampleCard.primaryBtn}
                  </button>
                  <button
                    type="button"
                    className="min-h-[44px] rounded-xl border-2 border-[var(--status-fulfilled)] bg-[var(--status-fulfilled-bg)] px-4 text-sm font-bold text-[var(--status-fulfilled)]"
                  >
                    {t.sampleCard.whatsappBtn}
                  </button>
                </div>
              </div>
            </article>

            {/* Evidence Milestones + Tota Fal */}
            <div className="space-y-4">
              <MilestoneStone
                title={t.milestoneSample.step1Title}
                date={t.milestoneSample.step1Date}
                note={t.milestoneSample.step1Note}
                badgeText="PSDP"
                highlight="official"
              />
              <MilestoneStone
                title={t.milestoneSample.step2Title}
                date={t.milestoneSample.step2Date}
                note={t.milestoneSample.step2Note}
                badgeText="2FA"
                highlight="checkpoint"
              />

              {/* Interactive Tota Fal Preview */}
              <div className="rounded-2xl border-2 border-[var(--truck-emerald)] bg-[var(--surface-panel-elevated)] p-4">
                <div className="flex flex-wrap items-center gap-3">
                  <ParrotMark className="h-16 w-16 shrink-0" />
                  <div className="min-w-0 flex-1">
                    <h3 className="text-sm font-bold text-[var(--ink-primary)]">
                      {t.parrotSample.title}
                    </h3>
                    <p className="text-xs text-[var(--ink-muted)]">
                      {t.parrotSample.hint}
                    </p>
                  </div>
                </div>
                <div className="mt-3 rounded-xl border border-[var(--surface-border)] bg-[var(--surface-panel)] p-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="tabular-nums text-xs font-bold text-[var(--ink-muted)]">
                      <bdi>{currentParrotCard.code}</bdi> •{" "}
                      {locale === "ur"
                        ? currentParrotCard.govUr
                        : currentParrotCard.govEn}
                    </span>
                    <StatusSeal
                      status={currentParrotCard.status}
                      label={t.statuses[currentParrotCard.status].label}
                      size="sm"
                    />
                  </div>
                  <p className="mt-1.5 text-sm font-semibold text-[var(--ink-primary)]">
                    {locale === "ur"
                      ? currentParrotCard.textUr
                      : currentParrotCard.textEn}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    setParrotIdx((idx) => (idx + 1) % PARROT_DEMO_CARDS.length)
                  }
                  className="chamak-shimmer mt-3 min-h-[44px] w-full rounded-xl border-2 border-[#15110F] bg-[var(--truck-emerald)] px-4 text-sm font-bold text-[#FFFDF7]"
                >
                  {t.parrotSample.button}
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* 8. Loading State */}
        <section className="rounded-2xl border-2 border-[var(--surface-border)] bg-[var(--surface-panel)] p-5 sm:p-6">
          <h2 className="mb-3 text-lg font-bold">{t.sections.loaders}</h2>
          <TruckLoader
            label={
              locale === "ur"
                ? "شواہد لوڈ ہو رہے ہیں..."
                : "Loading verified ledger entries..."
            }
          />
        </section>
      </main>

      {/* Footer Wink */}
      <footer className="mt-10 border-t-4 border-[#15110F] bg-[var(--truck-blue)] text-[#FFFDF7]">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 px-4 py-6 text-center sm:flex-row sm:px-6 sm:text-start">
          <p className="text-sm font-bold text-[var(--truck-yellow)]">
            {t.footerWink}
          </p>
          <p className="text-xs text-[#FFFDF7]/90">
            The Enlight Lab • manshoor.pk • Phase 0 Visual Review
          </p>
        </div>
        <PhoolBorder />
      </footer>
    </div>
  );
}
