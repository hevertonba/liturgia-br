import type { MetadataRoute } from "next";
import { FRIENDLY_SLUGS } from "@/lib/blogger";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = "https://liturgia-br.vercel.app";
  const staticRoutes = [
    "",
    "/liturgia",
    "/santo-do-dia",
    "/vela-virtual",
    "/musicas-para-missa",
    "/liturgia-das-horas",
    "/oracoes",
    "/ano-liturgico",
  ];
  const uniqueRoutes = new Set([
    ...staticRoutes,
    ...FRIENDLY_SLUGS.map((slug) => `/${slug}`),
  ]);

  return Array.from(uniqueRoutes).map((path) => ({
    url: `${baseUrl}${path}`,
    changeFrequency: path === "/liturgia" ? "daily" : "weekly",
    priority: path === "" ? 1 : path === "/liturgia" ? 0.9 : 0.7,
  }));
}
