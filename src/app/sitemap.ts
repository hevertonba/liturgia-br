import type { MetadataRoute } from "next";
import { publicacoesVisiveis } from "@/lib/publicacoes";
import { caminhosPublicos } from "@/lib/rotas";

const BASE = "https://liturgiabr.vercel.app";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const paginas: MetadataRoute.Sitemap = caminhosPublicos().map((caminho) => ({
    url: `${BASE}${caminho === "/" ? "" : caminho}`,
    changeFrequency: caminho === "/liturgia" || caminho === "/" ? "daily" : "weekly",
    priority: caminho === "/" ? 1 : caminho === "/liturgia" ? 0.9 : 0.7,
  }));
  const artigos = (await publicacoesVisiveis().catch(() => [])).map((p) => ({
    url: `${BASE}/publicacoes/${p.slug}`,
    lastModified: new Date(p.atualizadoEm || p.publicadoEm),
    changeFrequency: "monthly" as const,
    priority: 0.6,
  }));
  return [...paginas, ...artigos];
}
