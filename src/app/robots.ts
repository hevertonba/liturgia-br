import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/api/", "/search", "/share-widget"],
      },
    ],
    sitemap: "https://liturgiabr.vercel.app/sitemap.xml",
  };
}
