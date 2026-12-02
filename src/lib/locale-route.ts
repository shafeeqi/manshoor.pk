import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type { Locale } from "@/lib/i18n/public-strings";

export function assertLocale(raw: string): Locale {
  if (raw === "en" || raw === "ur") return raw;
  notFound();
}

export function buildLocaleMetadata(
  locale: Locale,
  subPath: string,
  title: string,
  description: string,
  ogImagePath?: string
): Metadata {
  const baseUrl = process.env.APP_URL || "https://manshoor.pk";
  const cleanSub = subPath.startsWith("/") ? subPath : `/${subPath}`;
  const pathSuffix = cleanSub === "/" ? "" : cleanSub;
  const resolvedOg = ogImagePath
    ? `${baseUrl}${ogImagePath}`
    : `${baseUrl}/api/og/${locale}/home`;

  return {
    title,
    description,
    alternates: {
      canonical: `${baseUrl}/${locale}${pathSuffix}`,
      languages: {
        en: `${baseUrl}/en${pathSuffix}`,
        ur: `${baseUrl}/ur${pathSuffix}`,
      },
    },
    openGraph: {
      title,
      description,
      url: `${baseUrl}/${locale}${pathSuffix}`,
      siteName: "manshoor.pk",
      type: "website",
      images: [{ url: resolvedOg, width: 1200, height: 630, alt: title }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [resolvedOg],
    },
  };
}
