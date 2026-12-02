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
    "/federal",
    `${t.nav.federal} Scorecard`,
    t.compare.neutralNote,
    `/api/og/${locale}/government/federal`
  );
}

export default async function FederalScorecardPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const locale = assertLocale((await params).locale);
  return (
    <PublicShell locale={locale} currentPath={`/${locale}/federal`}>
      <GovernmentScorecard locale={locale} governmentId="federal" />
    </PublicShell>
  );
}
