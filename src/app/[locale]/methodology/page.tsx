import React from "react";
import type { Metadata } from "next";
import { StatusSeal } from "@/components/ornaments";
import { PublicShell } from "@/components/public/PublicShell";
import { PUBLIC_STRINGS } from "@/lib/i18n/public-strings";
import { assertLocale, buildLocaleMetadata } from "@/lib/locale-route";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const locale = assertLocale((await params).locale);
  const t = PUBLIC_STRINGS[locale];
  return buildLocaleMetadata(locale, "/methodology", t.nav.methodology, t.home.steps[1].body);
}

export default async function MethodologyPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const locale = assertLocale((await params).locale);
  const t = PUBLIC_STRINGS[locale];
  const isUr = locale === "ur";

  const definitions = [
    {
      status: "fulfilled" as const,
      en: "Substantially delivered as stated, backed by at least one primary official source and one independent source.",
      ur: "وعدہ بنیادی طور پر پورا ہوا، جس کی تصدیق کم از کم ایک سرکاری اور ایک آزاد ذریعے سے ہو۔ (TODO-UR-REVIEW)",
    },
    {
      status: "partially_fulfilled" as const,
      en: "Documented, concrete action towards the commitment (e.g., budget allocated and implementation started, or part of the target met).",
      ur: "وعدے کی جانب دستاویزی عملی پیش رفت شروع ہو چکی ہے یا جزوی ہدف حاصل ہوا ہے۔ (TODO-UR-REVIEW)",
    },
    {
      status: "unfulfilled" as const,
      en: "Deadline passed without meaningful delivery, or the commitment was officially dropped or reversed.",
      ur: "مقررہ مدت گزرنے کے باوجود عمل نہ ہوا یا وعدہ باضابطہ واپس لے لیا گیا۔ (TODO-UR-REVIEW)",
    },
    {
      status: "unverified" as const,
      en: "Not enough public evidence yet to rate. This is an honest default, not a failure.",
      ur: "درجہ بندی کے لیے ابھی کافی عوامی شواہد موجود نہیں؛ یہ دیانتدارانہ بنیادی حیثیت ہے۔ (TODO-UR-REVIEW)",
    },
  ];

  return (
    <PublicShell locale={locale} currentPath={`/${locale}/methodology`}>
      <div className="space-y-6">
        <header className="rounded-[28px] border border-[var(--md-outline-variant)] bg-[var(--md-surface-container-low)] p-6 shadow-[var(--md-elevation-1)]">
          <span className="inline-flex rounded-full bg-[var(--status-partial-bg)] px-3 py-1 text-xs font-semibold text-[var(--status-partial)]">
            {isUr ? "مسودہ — حتمی منظوری زیرِ غور" : "DRAFT — Awaiting Enlight Lab Final Sign-Off"}
          </span>
          <h1 className="mt-3 text-2xl font-bold">{t.nav.methodology}</h1>
          <p className="mt-2 text-sm text-[var(--ink-secondary)]">
            {isUr
              ? "منشور ڈاٹ پی کے پر ہر حیثیت شواہد اور دو سطحی آزاد تصدیق کے بعد شائع ہوتی ہے۔"
              : "Every rating on manshoor.pk follows identical criteria across every party and governing level, enforced by two-tier human verification."}
          </p>
        </header>

        <section className="grid gap-4 sm:grid-cols-2">
          {definitions.map((d) => (
            <div
              key={d.status}
              className="rounded-[24px] border border-[var(--md-outline-variant)] bg-[var(--md-surface-container-lowest)] p-5 shadow-[var(--md-elevation-1)]"
            >
              <StatusSeal status={d.status} label={t.statuses[d.status]} />
              <p className="mt-3 text-sm text-[var(--ink-secondary)]">
                {isUr ? d.ur : d.en}
              </p>
            </div>
          ))}
        </section>

        <section className="space-y-4 rounded-[24px] border border-[var(--md-outline-variant)] bg-[var(--md-surface-container-low)] p-6 text-sm leading-relaxed text-[var(--ink-secondary)]">
          <h2 className="text-lg font-bold text-[var(--ink-primary)]">
            {isUr ? "غیر جانبداری اور تصدیق کے اصول" : "Core Accountability & Neutrality Rules"}
          </h2>
          <ul className="list-disc space-y-2 ps-5">
            <li>
              {isUr
                ? "دو سطحی تصدیق: حیثیت تجویز کرنے والا شخص کبھی خود اس کی منظوری نہیں دے سکتا؛ حتمی منظوری صرف صحافی ریویوئر دیتا ہے۔"
                : "Two-tier verification: the Civic Innovator who proposes a status can never approve it. Only an independent Journalist reviewer can publish a status change."}
            </li>
            <li>
              {isUr
                ? "حکومتی ذمہ داری: جماعتوں کو صرف وہاں جانچا جاتا ہے جہاں وہ اقتدار میں ہیں (وفاق اور خیبر پختونخوا)۔"
                : "Governing responsibility, not party loyalty: each party's manifesto is checked strictly where it holds executive power."}
            </li>
            <li>
              {isUr
                ? "مصنوعی ذہانت کبھی اسٹیٹس طے نہیں کرتی: اے آئی صرف پی ڈی ایف سے عبارت نکالنے میں مدد کر سکتی ہے۔"
                : "AI never assigns a status: automated tools assist only with PDF segmentation and draft translation."}
            </li>
            <li>
              {isUr
                ? "کوئی ادائیگی یا اشتہار کبھی کسی وعدے کی حیثیت پر اثر انداز نہیں ہو سکتا۔"
                : "Editorial independence: no paid feature, sponsorship, or political input ever influences a pledge status."}
            </li>
            <li>
              {isUr
                ? "تصحیح کی پالیسی: شائع شدہ ریکارڈ کبھی خاموشی سے حذف نہیں کیا جاتا؛ ہر تبدیلی کی عوامی وضاحت تصحیح لاگ میں درج ہوتی ہے۔"
                : "Corrections policy: history is append-only. Any correction creates a new ledger entry and appears in the public Corrections Log."}
            </li>
          </ul>
          <p className="rounded-2xl border border-dashed border-[var(--md-outline)] bg-[var(--md-surface-container-lowest)] p-3.5 text-xs">
            {isUr
              ? "مالی معاونت کا بیان (پلیس ہولڈر): منصوبہ عوامی مفاد کی گرانٹ کے تحت دی اینلائٹ لیب چلا رہی ہے۔"
              : "Funding disclosure [PLACEHOLDER]: Operated by The Enlight Lab (Peshawar, KP) under a civic-space grant. Final funder text added only with written consent."}
          </p>
        </section>
      </div>
    </PublicShell>
  );
}
