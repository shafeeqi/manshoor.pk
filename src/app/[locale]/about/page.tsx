import React from "react";
import type { Metadata } from "next";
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
  return buildLocaleMetadata(locale, "/about", t.nav.about, "About The Enlight Lab and manshoor.pk");
}

export default async function AboutPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const locale = assertLocale((await params).locale);
  const t = PUBLIC_STRINGS[locale];
  const isUr = locale === "ur";

  const orgLd = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "The Enlight Lab",
    url: process.env.APP_URL || "https://manshoor.pk",
    address: {
      "@type": "PostalAddress",
      addressLocality: "Peshawar",
      addressRegion: "Khyber Pakhtunkhwa",
      addressCountry: "PK",
    },
  };

  return (
    <PublicShell locale={locale} currentPath={`/${locale}/about`}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(orgLd) }}
      />
      <div className="space-y-5 rounded-[28px] border border-[var(--md-outline-variant)] bg-[var(--md-surface-container-low)] p-6 shadow-[var(--md-elevation-1)] sm:p-8">
        <h1 className="text-2xl font-bold">{t.nav.about}</h1>
        <p className="text-sm leading-relaxed text-[var(--ink-secondary)]">
          {isUr
            ? "منشور ڈاٹ پی کے پشاور، خیبر پختونخوا میں رجسٹرڈ غیر منافع بخش ادارے دی اینلائٹ لیب کا شہری احتسابی منصوبہ ہے۔"
            : "manshoor.pk is built by The Enlight Lab, a registered non-profit organization in Peshawar, Khyber Pakhtunkhwa, Pakistan."}
        </p>
        <h2 className="text-lg font-bold">
          {isUr ? "تصدیق کا انسانی ڈھانچہ اور تحفظ" : "Verification Team & Contributor Safety"}
        </h2>
        <p className="text-sm leading-relaxed text-[var(--ink-secondary)]">
          {isUr
            ? "تحقیقی ماہرین منشور سے وعدے نکالتے ہیں، سِوک انوویٹرز شواہد اکٹھے کرتے ہیں اور آزاد صحافی حتمی منظوری دیتے ہیں۔ رضاکاروں کے تحفظ کے لیے تمام نام بنیادی طور پر خفیہ رہتے ہیں۔"
            : "Research consultants extract verbatim manifesto commitments, trained Civic Innovators collect dated evidence, and independent Journalists review every status change. Contributor names default to team-only attribution to protect safety."}
        </p>
        <div className="rounded-2xl border border-dashed border-[var(--md-outline)] bg-[var(--md-surface-container-lowest)] p-4 text-xs text-[var(--ink-muted)]">
          {isUr
            ? "رابطہ برائے شکایات و تحفظ (پلیس ہولڈر): safeguarding@manshoor.pk"
            : "Safeguarding & complaints contact [PLACEHOLDER]: safeguarding@manshoor.pk • Partner & funder acknowledgements remain hidden until written consent."}
        </div>
      </div>
    </PublicShell>
  );
}
