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
    sitemap: "https://liturgia-br.vercel.app/sitemap.xml",
  };
}
