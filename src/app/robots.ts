import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  const baseUrl = process.env.APP_URL || "https://manshoor.pk";
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/workspace/"],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
