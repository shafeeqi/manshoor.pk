"use client";

import React, { useEffect, useState } from "react";
import { PUBLIC_STRINGS, type Locale } from "@/lib/i18n/public-strings";

interface ModeToggleIslandProps {
  locale: Locale;
  alternateHref: string;
  initialTheme: "light" | "dark";
  initialLite: boolean;
}

export function ModeToggleIsland({
  locale,
  alternateHref,
  initialTheme,
  initialLite,
}: ModeToggleIslandProps) {
  const [theme, setTheme] = useState<"light" | "dark">(initialTheme);
  const [lite, setLite] = useState<boolean>(initialLite);
  const t = PUBLIC_STRINGS[locale].modes;

  useEffect(() => {
    const nav = navigator as Navigator & {
      connection?: { saveData?: boolean; effectiveType?: string };
    };
    if (
      !initialLite &&
      (nav.connection?.saveData ||
        nav.connection?.effectiveType === "2g" ||
        nav.connection?.effectiveType === "slow-2g")
    ) {
      setLite(true);
      document.documentElement.setAttribute("data-lite", "true");
    }
  }, [initialLite]);

  const toggleTheme = () => {
    const next = theme === "light" ? "dark" : "light";
    setTheme(next);
    document.documentElement.setAttribute("data-theme", next);
    document.cookie = `manshoor_theme=${next}; path=/; max-age=31536000; SameSite=Lax`;
  };

  const toggleLite = () => {
    const next = !lite;
    setLite(next);
    document.documentElement.setAttribute("data-lite", next ? "true" : "false");
    document.cookie = `manshoor_lite=${next ? "true" : "false"}; path=/; max-age=31536000; SameSite=Lax`;
  };

  return (
    <div className="flex items-center gap-1.5">
      <a
        href={alternateHref}
        hrefLang={locale === "en" ? "ur" : "en"}
        className="inline-flex min-h-[44px] items-center justify-center rounded-full bg-[var(--md-secondary-container)] px-3.5 text-sm font-semibold text-[var(--md-on-secondary-container)] transition hover:brightness-95"
      >
        {t.switchLang}
      </a>
      <button
        type="button"
        onClick={toggleTheme}
        aria-pressed={theme === "dark"}
        title={theme === "light" ? t.nightTruck : t.dayPanel}
        aria-label={theme === "light" ? t.nightTruck : t.dayPanel}
        className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full border border-[var(--md-outline-variant)] bg-[var(--md-surface-container-lowest)] px-3 text-xs font-semibold text-[var(--ink-primary)] transition hover:bg-[var(--md-surface-container-high)]"
      >
        <span aria-hidden="true">{theme === "light" ? "🌙" : "☀️"}</span>
        <span className="ms-1.5 hidden md:inline">
          {theme === "light" ? t.nightTruck : t.dayPanel}
        </span>
      </button>
      <button
        type="button"
        onClick={toggleLite}
        aria-pressed={lite}
        title={lite ? t.liteOn : t.liteOff}
        aria-label={lite ? t.liteOn : t.liteOff}
        className={`hidden min-h-[44px] items-center justify-center rounded-full px-3 text-xs font-semibold transition sm:inline-flex ${
          lite
            ? "bg-[var(--md-tertiary-container)] text-[var(--md-on-tertiary-container)]"
            : "border border-[var(--md-outline-variant)] bg-[var(--md-surface-container-lowest)] text-[var(--ink-secondary)] hover:bg-[var(--md-surface-container-high)]"
        }`}
      >
        {lite ? t.liteOn : t.liteOff}
      </button>
    </div>
  );
}
