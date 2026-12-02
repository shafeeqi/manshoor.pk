import React from "react";
import type { Metadata } from "next";
import { PublicShell } from "@/components/public/PublicShell";
import { assertLocale, buildLocaleMetadata } from "@/lib/locale-route";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const locale = assertLocale((await params).locale);
  return buildLocaleMetadata(
    locale,
    "/privacy",
    locale === "ur" ? "پرائیویسی پالیسی" : "Privacy Policy",
    "Data minimization and privacy policy for manshoor.pk"
  );
}

export default async function PrivacyPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const locale = assertLocale((await params).locale);
  const isUr = locale === "ur";

  return (
    <PublicShell locale={locale} currentPath={`/${locale}/privacy`}>
      <div className="space-y-4 rounded-[28px] border border-[var(--md-outline-variant)] bg-[var(--md-surface-container-low)] p-6 text-sm leading-relaxed text-[var(--ink-secondary)] shadow-[var(--md-elevation-1)] sm:p-8">
        <h1 className="text-2xl font-bold text-[var(--ink-primary)]">
          {isUr ? "پرائیویسی پالیسی" : "Privacy Policy"}
        </h1>
        <p>
          {isUr
            ? "منشور ڈاٹ پی کے کوکی لیس تجزیات استعمال کرتا ہے اور کوئی اشتہاری پکسل یا تھرڈ پارٹی ٹریکر نہیں چلاتا۔"
            : "manshoor.pk collects zero personal data for reading the public ledger, uses no third-party ad pixels or cross-site trackers, and sets only essential language/theme preference cookies."}
        </p>
        <p>
          {isUr
            ? "رضاکار مصدقین کے ذاتی نام عوامی طور پر ظاہر نہیں کیے جاتے جب تک کہ وہ خود رضامندی نہ دیں۔"
            : "Contributor names are never exposed publicly unless explicitly consented; default attribution is 'Manshoor Verification Team'."}
        </p>
      </div>
    </PublicShell>
  );
}
