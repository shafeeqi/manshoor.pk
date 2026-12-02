import React from "react";
import type { Metadata } from "next";
import { GovernmentScorecard } from "@/components/public/GovernmentScorecard";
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
  return buildLocaleMetadata(
    locale,
    "/kp",
    `${t.nav.kp} Scorecard`,
    t.compare.neutralNote,
    `/api/og/${locale}/government/kp`
  );
}

export default async function KpScorecardPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const locale = assertLocale((await params).locale);
  return (
    <PublicShell locale={locale} currentPath={`/${locale}/kp`}>
      <GovernmentScorecard locale={locale} governmentId="kp" />
    </PublicShell>
  );
}
