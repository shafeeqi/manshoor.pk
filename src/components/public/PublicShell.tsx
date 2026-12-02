import React from "react";
import Link from "next/link";
import { cookies } from "next/headers";
import { ChamakPatti, ManshoorLogo, PhoolBorder } from "@/components/ornaments";
import { PUBLIC_STRINGS, type Locale } from "@/lib/i18n/public-strings";
import { ModeToggleIsland } from "./ModeToggleIsland";

interface PublicShellProps {
  locale: Locale;
  currentPath: string;
  children: React.ReactNode;
}

/**
 * Material 3 Top App Bar + Calm Surface Canvas + Tonal Truck-Art Footer.
 */
export async function PublicShell({
  locale,
  currentPath,
  children,
}: PublicShellProps) {
  const cookieStore = await cookies();
  const initialTheme =
    cookieStore.get("manshoor_theme")?.value === "dark" ? "dark" : "light";
  const initialLite = cookieStore.get("manshoor_lite")?.value === "true";

  const t = PUBLIC_STRINGS[locale];
  const otherLocale: Locale = locale === "en" ? "ur" : "en";
  const cleanSubPath = currentPath.replace(/^\/(en|ur)/, "");
  const alternateHref = `/${otherLocale}${cleanSubPath}`;
  const isPreview = process.env.APP_ENV !== "production";

  const primaryNav = [
    { href: `/${locale}/pledges`, label: t.nav.pledges },
    { href: `/${locale}/federal`, label: t.nav.federal },
    { href: `/${locale}/kp`, label: t.nav.kp },
    { href: `/${locale}/compare`, label: t.nav.compare },
    { href: `/${locale}/methodology`, label: t.nav.methodology },
    { href: `/${locale}/data`, label: t.nav.data },
  ];

  const secondaryNav = [
    { href: `/${locale}/submit`, label: t.nav.submit },
    { href: `/${locale}/corrections`, label: t.home.trustLinks.corrections },
    { href: `/${locale}/about`, label: t.nav.about },
  ];

  return (
    <div className="flex min-h-screen flex-col bg-[var(--md-surface)] text-[var(--ink-primary)]">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:start-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-[var(--md-primary)] focus:px-5 focus:py-2.5 focus:text-sm focus:font-semibold focus:text-[var(--md-on-primary)] focus:shadow-lg"
      >
        {t.skipToContent}
      </a>

      {/* Material 3 Top App Bar */}
      <header className="sticky top-0 z-30 border-b border-[var(--md-outline-variant)] bg-[var(--md-surface-container)]/95 backdrop-blur-md">
        <PhoolBorder />
        <div className="mx-auto max-w-6xl px-3 py-2 sm:px-6">
          <div className="flex items-center justify-between gap-2">
            <Link
              href={`/${locale}`}
              className="inline-flex min-h-[44px] items-center rounded-2xl focus-visible:outline-none"
            >
              <ManshoorLogo compact showPlaceholderBadge={false} />
            </Link>

            {/* M3 Pill Navigation Bar */}
            <nav
              aria-label="Primary navigation"
              className="hidden items-center gap-1 lg:flex"
            >
              {primaryNav.map((item) => {
                const active = currentPath.startsWith(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    className={`inline-flex min-h-[44px] items-center rounded-full px-3.5 text-sm font-semibold transition ${
                      active
                        ? "bg-[var(--md-secondary-container)] text-[var(--md-on-secondary-container)]"
                        : "text-[var(--ink-secondary)] hover:bg-[var(--md-surface-container-high)] hover:text-[var(--ink-primary)]"
                    }`}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </nav>

            <div className="flex items-center gap-1.5">
              <ModeToggleIsland
                locale={locale}
                alternateHref={alternateHref}
                initialTheme={initialTheme}
                initialLite={initialLite}
              />

              {/* Zero-JS M3 Mobile Drawer Menu */}
              <details className="relative lg:hidden">
                <summary className="inline-flex min-h-[44px] min-w-[44px] cursor-pointer list-none items-center justify-center rounded-full border border-[var(--md-outline-variant)] bg-[var(--md-surface-container-lowest)] px-3 text-sm font-semibold text-[var(--ink-primary)]">
                  <span aria-hidden="true">☰</span>
                  <span className="sr-only">{locale === "ur" ? "مینیو" : "Menu"}</span>
                </summary>
                <div className="absolute end-0 top-12 z-40 w-64 rounded-3xl border border-[var(--md-outline-variant)] bg-[var(--md-surface-container-lowest)] p-2.5 text-[var(--ink-primary)] shadow-xl">
                  <nav aria-label="Mobile navigation" className="flex flex-col gap-1">
                    <Link
                      href={`/${locale}`}
                      className="inline-flex min-h-[44px] w-full min-w-[44px] items-center rounded-full px-4 text-sm font-semibold hover:bg-[var(--md-surface-container-high)]"
                    >
                      {t.nav.home}
                    </Link>
                    {[...primaryNav, ...secondaryNav].map((item) => {
                      const active = currentPath.startsWith(item.href);
                      return (
                        <Link
                          key={item.href}
                          href={item.href}
                          className={`inline-flex min-h-[44px] w-full min-w-[44px] items-center rounded-full px-4 text-sm font-semibold ${
                            active
                              ? "bg-[var(--md-secondary-container)] text-[var(--md-on-secondary-container)]"
                              : "hover:bg-[var(--md-surface-container-high)]"
                          }`}
                        >
                          {item.label}
                        </Link>
                      );
                    })}
                  </nav>
                </div>
              </details>
            </div>
          </div>
        </div>
      </header>

      <main
        id="main-content"
        className="mx-auto w-full max-w-6xl flex-1 px-3 py-6 sm:px-6 sm:py-8"
      >
        {children}
      </main>

      {/* Material 3 Tonal Footer */}
      <footer className="mt-14 border-t border-[var(--md-outline-variant)] bg-[var(--md-surface-container)] text-[var(--ink-primary)]">
        <ChamakPatti heightClass="h-1.5" />
        <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
          {isPreview && (
            <p
              className={`mb-5 rounded-2xl border border-[var(--md-outline-variant)] bg-[var(--md-surface-container-lowest)] px-4 py-2.5 text-xs text-[var(--ink-secondary)] ${
                locale === "ur" ? "leading-[2]" : "leading-relaxed"
              }`}
            >
              {t.demoBanner}
            </p>
          )}

          <div className="flex flex-col items-start justify-between gap-5 md:flex-row md:items-center">
            <div>
              <p
                className={
                  locale === "ur"
                    ? "font-ur-display text-2xl text-[var(--md-primary)]"
                    : "font-en-display text-lg text-[var(--md-primary)]"
                }
              >
                {t.footerWink}
              </p>
              <p className="mt-1 text-xs text-[var(--ink-muted)]">
                {t.siteName} • {t.orgName} (Peshawar, KP) • Open Data (CC BY 4.0 placeholder)
              </p>
            </div>

            <div className="flex flex-wrap gap-1">
              {[
                ...secondaryNav,
                { href: `/${locale}/methodology`, label: t.nav.methodology },
                { href: `/${locale}/data`, label: t.nav.data },
                { href: `/${locale}/privacy`, label: locale === "ur" ? "پرائیویسی" : "Privacy" },
                { href: `/${locale}/terms`, label: locale === "ur" ? "شرائط" : "Terms" },
                { href: "/workspace/login", label: locale === "ur" ? "عملہ لاگ ان" : "Workspace" },
              ].map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="inline-flex min-h-[44px] items-center rounded-full px-3 text-sm font-medium text-[var(--ink-secondary)] hover:bg-[var(--md-surface-container-high)] hover:text-[var(--ink-primary)]"
                >
                  {link.label}
                </Link>
              ))}
            </div>
          </div>
        </div>
        <PhoolBorder />
      </footer>
    </div>
  );
}
