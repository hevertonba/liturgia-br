import type { Metadata } from "next";
import { permanentRedirect } from "next/navigation";

export const instant = false;

const LEGACY_ALIASES: Record<string, string> = {
  "musica-sacra_01557338060": "/musica-sacra",
  "oracoes_11": "/oracoes",
  viasacra: "/via-sacra",
  "santo-do-dia": "/santo-do-dia",
  "vela-virtual": "/vela-virtual",
  "musicas-para-missa": "/musicas-para-missa",
  "liturgia-das-horas": "/liturgia-das-horas",
  biblia: "/biblia",
  "igreja-catolica": "/igreja-catolica",
  sacramentos: "/sacramentos",
  eucaristia: "/eucaristia",
  "santa-missa": "/santa-missa",
  rosario: "/rosario",
  confissao: "/confissao",
  "lectio-divina": "/lectio-divina",
  apologetica: "/apologetica",
  dsi: "/dsi",
  "rito-tridentino": "/rito-tridentino",
  "igreja-local": "/igreja-local",
  "ministerio-petrino": "/ministerio-petrino",
  episcopado: "/episcopado",
  "conclave-escolha-do-papa": "/conclave",
};

export function generateMetadata({ params }: { params: Promise<{ slug: string[] }> }): Promise<Metadata> {
  return params.then(({ slug }) => {
    const raw = (slug[0] ?? "").replace(/\.html$/, "");
    const destination = LEGACY_ALIASES[raw] ?? `/${raw}`;
    return { alternates: { canonical: destination } };
  });
}

export default async function LegacyPageRedirect({
  params,
}: {
  params: Promise<{ slug: string[] }>;
}) {
  const { slug } = await params;
  const raw = (slug[0] ?? "").replace(/\.html$/, "");
  permanentRedirect(LEGACY_ALIASES[raw] ?? `/${raw}`);
}
