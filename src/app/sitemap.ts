import type { MetadataRoute } from "next";
import { SEED_SECTORS } from "@/db/seed-data";
import { getAllLedgerPledges } from "@/lib/ledger";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = process.env.APP_URL || "https://manshoor.pk";
  const locales = ["en", "ur"] as const;
  const staticPaths = [
    "",
    "/pledges",
    "/federal",
    "/kp",
    "/compare",
    "/methodology",
    "/data",
    "/submit",
    "/corrections",
    "/about",
    "/privacy",
    "/terms",
  ];

  const entries: MetadataRoute.Sitemap = [];

  for (const locale of locales) {
    for (const sp of staticPaths) {
      entries.push({
        url: `${baseUrl}/${locale}${sp}`,
        lastModified: new Date(),
      });
    }
    for (const sec of SEED_SECTORS) {
      entries.push({
        url: `${baseUrl}/${locale}/sectors/${sec.id}`,
        lastModified: new Date(),
      });
    }
    for (const p of getAllLedgerPledges()) {
      entries.push({
        url: `${baseUrl}/${locale}/pledges/${p.code}`,
        lastModified: p.lastReviewedAt ? new Date(p.lastReviewedAt) : new Date(),
      });
    }
  }

  return entries;
}
