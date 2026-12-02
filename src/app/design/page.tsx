import React from "react";
import { DesignShowcase } from "@/components/design/DesignShowcase";
import type { Locale } from "@/lib/i18n/design-strings";

interface DesignPageProps {
  searchParams: Promise<{
    lang?: string;
    theme?: string;
    lite?: string;
  }>;
}

export default async function DesignPage({ searchParams }: DesignPageProps) {
  const params = await searchParams;
  const initialLocale: Locale = params.lang === "ur" ? "ur" : "en";
  const initialTheme = params.theme === "dark" ? "dark" : "light";
  const initialLite = params.lite === "1" || params.lite === "true";

  return (
    <DesignShowcase
      initialLocale={initialLocale}
      initialTheme={initialTheme}
      initialLite={initialLite}
    />
  );
}
