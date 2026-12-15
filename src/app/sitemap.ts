import type { MetadataRoute } from "next";
import { caminhosPublicos } from "@/lib/rotas";

const BASE = "https://liturgia-br.vercel.app";

export default function sitemap(): MetadataRoute.Sitemap {
  return caminhosPublicos().map((caminho) => ({
    url: `${BASE}${caminho === "/" ? "" : caminho}`,
    changeFrequency: caminho === "/liturgia" || caminho === "/" ? "daily" : "weekly",
    priority: caminho === "/" ? 1 : caminho === "/liturgia" ? 0.9 : 0.7,
  }));
}
