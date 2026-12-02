import type { Metadata } from "next";
import { cookies, headers } from "next/headers";
import "@fontsource/inter/400.css";
import "@fontsource/inter/500.css";
import "@fontsource/inter/600.css";
import "@fontsource/inter/700.css";
import "@fontsource/bungee/400.css";
import "@fontsource/bungee-inline/400.css";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "manshoor.pk — Pakistan's Public Ledger of Political Promises",
    template: "%s | manshoor.pk",
  },
  description:
    "A bilingual, evidence-backed public ledger of 2024 election manifesto promises across Pakistan's Federal and Khyber Pakhtunkhwa governments, by The Enlight Lab.",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const hdrs = await headers();
  const cookieStore = await cookies();
  const locale = hdrs.get("x-manshoor-locale") === "ur" ? "ur" : "en";
  const theme = cookieStore.get("manshoor_theme")?.value === "dark" ? "dark" : "light";
  const lite = cookieStore.get("manshoor_lite")?.value === "true" ? "true" : "false";

  return (
    <html
      lang={locale}
      dir={locale === "ur" ? "rtl" : "ltr"}
      data-theme={theme}
      data-lite={lite}
      suppressHydrationWarning
    >
      <head>
        {/* Intentional conditional stylesheet so Urdu fonts only load on /ur routes */}
        {/* eslint-disable-next-line @next/next/no-css-tags */}
        {locale === "ur" && <link rel="stylesheet" href="/fonts/urdu.css" />}
      </head>
      <body className="min-h-screen antialiased">{children}</body>
    </html>
  );
}
