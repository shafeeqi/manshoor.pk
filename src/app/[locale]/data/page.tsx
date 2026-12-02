import React from "react";
import type { Metadata } from "next";
import { PublicShell } from "@/components/public/PublicShell";
import { PUBLIC_STRINGS } from "@/lib/i18n/public-strings";
import { getAllLedgerPledges } from "@/lib/ledger";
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
    "/data",
    t.nav.data,
    "Download manshoor.pk pledges dataset in JSON and CSV formats."
  );
}

export default async function OpenDataPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const locale = assertLocale((await params).locale);
  const t = PUBLIC_STRINGS[locale];
  const isUr = locale === "ur";
  const count = getAllLedgerPledges().length;

  const datasetLd = {
    "@context": "https://schema.org",
    "@type": "Dataset",
    name: "manshoor.pk Public Ledger of Political Promises (Pakistan 2024)",
    description:
      "Structured, sourced dataset of 2024 election manifesto promises and verification statuses for Federal and Khyber Pakhtunkhwa governments.",
    license: "https://creativecommons.org/licenses/by/4.0/",
    creator: {
      "@type": "Organization",
      name: "The Enlight Lab",
    },
  };

  return (
    <PublicShell locale={locale} currentPath={`/${locale}/data`}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(datasetLd) }}
      />
      <div className="space-y-6">
        <header className="rounded-[28px] border border-[var(--md-outline-variant)] bg-[var(--md-surface-container-low)] p-6 shadow-[var(--md-elevation-1)]">
          <h1 className="text-2xl font-bold">{t.nav.data}</h1>
          <p className="mt-2 text-sm text-[var(--ink-secondary)]">
            {isUr
              ? `مکمل عوامی ریکارڈ (${count} اندراجات) کھلے لائسنس (CC BY 4.0 عارضی) کے تحت JSON اور CSV فارمیٹ میں ڈاؤن لوڈ کے لیے دستیاب ہے۔`
              : `Download the complete public ledger (${count} records) in JSON or CSV under an open license (CC BY 4.0 placeholder).`}
          </p>

          <div className="mt-5 flex flex-wrap gap-3">
            <a
              href="/api/v1/pledges?format=json"
              download="manshoor-pledges.json"
              className="chamak-shimmer inline-flex min-h-[44px] items-center justify-center rounded-full bg-[var(--md-primary)] px-6 text-sm font-semibold text-[var(--md-on-primary)] shadow-sm transition hover:brightness-110"
            >
              {isUr ? "JSON ڈاؤن لوڈ کریں" : "Download JSON"}
            </a>
            <a
              href="/api/v1/pledges?format=csv"
              download="manshoor-pledges.csv"
              className="inline-flex min-h-[44px] items-center justify-center rounded-full border border-[var(--md-outline)] bg-[var(--md-surface-container-lowest)] px-6 text-sm font-semibold text-[var(--ink-primary)] transition hover:bg-[var(--md-surface-container-high)]"
            >
              {isUr ? "CSV ڈاؤن لوڈ کریں" : "Download CSV"}
            </a>
          </div>
        </header>

        <section className="rounded-[24px] border border-[var(--md-outline-variant)] bg-[var(--md-surface-container-lowest)] p-6 text-sm shadow-[var(--md-elevation-1)]">
          <h2 className="text-lg font-bold">
            {isUr ? "عوامی ریڈ اونلی API" : "Public Read-Only API"}
          </h2>
          <p className="mt-1 text-[var(--ink-secondary)]">
            {isUr
              ? "صحافی اور محققین براہِ راست JSON اور CSV اینڈ پوائنٹس استعمال کر سکتے ہیں:"
              : "Researchers and journalists can query live JSON/CSV endpoints directly:"}
          </p>
          <pre
            dir="ltr"
            className="mt-3 overflow-x-auto rounded-2xl bg-[var(--md-surface-container)] p-4 text-xs"
          >{`GET /api/v1/pledges?format=json&government=federal&status=unverified&limit=50
GET /api/v1/pledges?format=csv
GET /api/v1/pledges/MNS-FED-0001
GET /api/v1/stats
GET /api/v1/governments
GET /api/v1/sectors
GET /api/og/en/pledge/MNS-FED-0001`}</pre>
          <h3 className="mt-5 text-sm font-bold">
            {isUr ? "ایمبیڈ ایبل ویجٹس (Iframes)" : "Embeddable Journalism Widgets (Iframes)"}
          </h3>
          <pre
            dir="ltr"
            className="mt-2 overflow-x-auto rounded-2xl bg-[var(--md-surface-container)] p-4 text-xs"
          >{`<iframe src="https://manshoor.pk/embed/pledge/DEMO-KP-9001?lang=en" width="100%" height="320" loading="lazy"></iframe>
<iframe src="https://manshoor.pk/embed/scorecard/federal?lang=ur" width="100%" height="360" loading="lazy"></iframe>`}</pre>
          <p className="mt-3 text-xs text-[var(--ink-muted)]">
            {isUr
              ? "حوالہ: The Enlight Lab, manshoor.pk Public Ledger (2024–2029)."
              : "Suggested citation: The Enlight Lab, manshoor.pk Public Ledger of Political Promises (2024–2029)."}
          </p>
        </section>
      </div>
    </PublicShell>
  );
}
