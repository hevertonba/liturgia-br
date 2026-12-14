import sanitizeHtml from "sanitize-html";

export type BloggerPage = {
  slug: string;
  title: string;
  html: string;
  updated: string | null;
};

type AtomEntry = {
  title?: { $t?: string };
  content?: { $t?: string };
  updated?: { $t?: string };
  link?: Array<{ rel?: string; href?: string }>;
};

export const PAGE_TITLES: Record<string, string> = {
  "musica-sacra_01557338060": "Música Sacra",
  "musicas-para-missa": "Músicas para Missa",
  biblia: "Bíblia",
  "sobre-nos": "Sobre Nós",
  "politica-de-privacidade": "Política de Privacidade",
  "termos-e-condicoes-gerais-de-uso": "Termos e Condições Gerais de Uso",
  "liturgia-das-horas": "Liturgia das Horas",
  apologetica: "Apologética Católica",
  dsi: "Doutrina Social da Igreja",
  "santo-do-dia": "Santo do Dia",
  chat: "Comunidade",
  "rito-tridentino": "Rito Tridentino",
  "lectio-divina": "Lectio Divina",
  home: "Início",
  "igreja-local": "Igreja Local",
  "ministerio-petrino": "Ministério Petrino",
  episcopado: "Episcopado",
  "intencoes-da-missa": "Intenções da Missa",
  oracoes_11: "Orações",
  "vela-virtual": "Vela Virtual",
  confissao: "Guia de Confissão",
  viasacra: "Via Sacra",
  rosario: "Santo Rosário",
  liturgiadiaria: "Liturgia Diária",
  "ritos-iniciais": "Ritos Iniciais",
  "liturgia-da-palavra": "Liturgia da Palavra",
  "liturgia-eucaristica": "Liturgia Eucarística",
  prefacio: "Prefácios",
  "oracao-eucaristica-criancas": "Oração Eucarística para Crianças",
  "oracao-eucaristica-rec-ii": "Oração Eucarística sobre a Reconciliação II",
  "oracao-eucaristica-rec-i": "Oração Eucarística sobre a Reconciliação I",
  "oracao-eucaristica-div-iv": "Oração Eucarística para Diversas Circunstâncias IV",
  "oracao-eucaristica-div-iii": "Oração Eucarística para Diversas Circunstâncias III",
  "oracao-eucaristica-div-ii": "Oração Eucarística para Diversas Circunstâncias II",
  "oracao-eucaristica-div-i": "Oração Eucarística para Diversas Circunstâncias I",
  "oracao-eucaristica-v": "Oração Eucarística V",
  "oracao-eucaristica-iv": "Oração Eucarística IV",
  "oracao-eucaristica-iii": "Oração Eucarística III",
  "oracao-eucaristica-ii": "Oração Eucarística II",
  "oracao-eucaristica-i": "Oração Eucarística I",
  "oracao-eucaristica": "Orações Eucarísticas",
  "missal-romano": "Missal Romano",
  sacramentos: "Os Sacramentos",
  latim: "Latim Litúrgico",
  "santa-missa": "A Santa Missa",
  "livros-liturgicos": "Livros Litúrgicos",
  "conclave-escolha-do-papa": "O Conclave",
  "papa-leao-xiv": "Papa Leão XIV",
  "igreja-catolica": "A Igreja Católica",
  eucaristia: "A Eucaristia",
  "objetos-liturgicos": "Objetos Litúrgicos",
  vestes: "Vestes Litúrgicas",
};

export const FRIENDLY_SLUG_ALIASES: Record<string, string> = {
  "musica-sacra": "musica-sacra_01557338060",
  oracoes: "oracoes_11",
  "via-sacra": "viasacra",
  "santo-do-dia": "santo-do-dia",
  "vela-virtual": "vela-virtual",
  "musicas-para-missa": "musicas-para-missa",
  "liturgia-das-horas": "liturgia-das-horas",
  "ano-liturgico": "ano-liturgico",
  biblia: "biblia",
  "igreja-catolica": "igreja-catolica",
  sacramentos: "sacramentos",
  eucaristia: "eucaristia",
  "santa-missa": "santa-missa",
  rosario: "rosario",
  confissao: "confissao",
  "lectio-divina": "lectio-divina",
  apologetica: "apologetica",
  dsi: "dsi",
  "rito-tridentino": "rito-tridentino",
  "igreja-local": "igreja-local",
  "ministerio-petrino": "ministerio-petrino",
  episcopado: "episcopado",
  "conclave": "conclave-escolha-do-papa",
  "papas": "papas",
};

export const FRIENDLY_SLUGS = Array.from(
  new Set([
    ...Object.keys(FRIENDLY_SLUG_ALIASES),
    ...Object.keys(PAGE_TITLES),
  ]),
);

function slugFromUrl(url: string) {
  const match = url.match(/\/p\/([^/?#]+)\.html(?:$|[?])/);
  return match ? decodeURIComponent(match[1]) : "";
}

export async function getBloggerPages(): Promise<BloggerPage[]> {
  const response = await fetch(
    "https://liturgia-br.blogspot.com/feeds/pages/default?alt=json&max-results=500",
    { cache: "no-store" },
  );
  if (!response.ok) throw new Error("Não foi possível carregar as páginas do Blogger.");

  const data = (await response.json()) as { feed?: { entry?: AtomEntry[] } };
  return (data.feed?.entry ?? []).map((entry) => {
    const alternate = entry.link?.find((link) => link.rel === "alternate");
    const slug = slugFromUrl(alternate?.href ?? "");
    const rawHtml = entry.content?.$t ?? "";
    return {
      slug,
      title: entry.title?.$t?.trim() || PAGE_TITLES[slug] || plainText(rawHtml).slice(0, 80) || "Página",
      html: sanitizePageHtml(rawHtml),
      updated: entry.updated?.$t ?? null,
    };
  }).filter((page) => page.slug);
}

export async function getBloggerPage(slug: string) {
  const pages = await getBloggerPages();
  return pages.find((page) => page.slug === slug) ?? null;
}

export function plainText(html: string) {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/\s+/g, " ")
    .trim();
}

export function sanitizePageHtml(html: string) {
  return sanitizeHtml(html, {
    allowedTags: sanitizeHtml.defaults.allowedTags.concat([
      "img",
      "figure",
      "figcaption",
      "section",
      "article",
      "header",
      "footer",
      "aside",
      "video",
      "source",
      "iframe",
    ]),
    allowedAttributes: {
      "*": ["id", "class", "title", "aria-label", "role", "hidden"],
      a: ["href", "name", "target", "rel", "download", "aria-label"],
      img: ["src", "alt", "title", "width", "height", "loading", "srcset"],
      video: ["src", "controls", "poster", "width", "height", "loop", "muted", "playsinline"],
      source: ["src", "type"],
      iframe: ["src", "title", "width", "height", "loading", "allow", "allowfullscreen", "frameborder"],
      input: ["type", "name", "value", "placeholder", "disabled", "checked"],
      button: ["type", "name", "value", "disabled"],
      select: ["name", "disabled"],
      option: ["value", "selected"],
      table: ["border", "cellpadding", "cellspacing"],
    },
    allowedSchemes: ["http", "https", "mailto", "tel"],
    allowedSchemesByTag: { img: ["http", "https", "data"] },
    allowProtocolRelative: true,
  });
}
