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
    "/terms",
    locale === "ur" ? "استعمال کی شرائط" : "Terms of Use",
    "Terms of use and open data license for manshoor.pk"
  );
}

export default async function TermsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const locale = assertLocale((await params).locale);
  const isUr = locale === "ur";

  return (
    <PublicShell locale={locale} currentPath={`/${locale}/terms`}>
      <div className="space-y-4 rounded-[28px] border border-[var(--md-outline-variant)] bg-[var(--md-surface-container-low)] p-6 text-sm leading-relaxed text-[var(--ink-secondary)] shadow-[var(--md-elevation-1)] sm:p-8">
        <h1 className="text-2xl font-bold text-[var(--ink-primary)]">
          {isUr ? "استعمال کی شرائط" : "Terms of Use"}
        </h1>
        <p>
          {isUr
            ? "منشور ڈاٹ پی کے پر موجود کھلا ڈیٹا (CC BY 4.0 عارضی) حوالہ دے کر صحافت، تحقیق اور شہری آگاہی کے لیے استعمال کیا جا سکتا ہے۔"
            : "The manshoor.pk open dataset is published under a CC BY 4.0 placeholder license for research, journalism, and civic education with attribution to The Enlight Lab."}
        </p>
      </div>
    </PublicShell>
  );
}
