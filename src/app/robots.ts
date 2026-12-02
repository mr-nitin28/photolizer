import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://photolizer.app";
  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/", "/upload", "/privacy", "/terms"],
        disallow: ["/api/", "/preview", "/print"],
      },
    ],
    sitemap: `${siteUrl}/sitemap.xml`,
  };
}
