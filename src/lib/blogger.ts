// Camada TRANSITÓRIA: serve, pela rota genérica src/app/[...slug], as páginas do Blogger
// que ainda não foram convertidas (ROTAS com migrada: false). Cada página migrada ganha
// rota própria em src/app/(conteudo) e deixa de passar por aqui. Quando todas estiverem
// migradas, este arquivo, a rota genérica e a dependência sanitize-html serão removidos.
import { cacheLife } from "next/cache";
import sanitizeHtml from "sanitize-html";
import { ROTAS } from "./rotas";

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

const FEED = "https://liturgia-br.blogspot.com/feeds/pages/default";
const POR_PAGINA = 25; // o Blogger limita o tamanho de cada resposta; é preciso paginar.

/** Caminhos ainda servidos pela rota genérica. */
export function caminhosPendentes() {
  return ROTAS.filter((r) => !r.migrada).map((r) => r.caminho);
}

function slugFromUrl(url: string) {
  const match = url.match(/\/p\/([^/?#]+)\.html(?:$|[?#])/);
  return match ? decodeURIComponent(match[1]) : "";
}

async function getBloggerPages(): Promise<BloggerPage[]> {
  "use cache";
  cacheLife("hours");
  const entries: AtomEntry[] = [];
  for (let inicio = 1; ; inicio += POR_PAGINA) {
    const response = await fetch(`${FEED}?alt=json&start-index=${inicio}&max-results=${POR_PAGINA}`);
    if (!response.ok) throw new Error("Não foi possível carregar as páginas do Blogger.");
    const data = (await response.json()) as {
      feed?: { entry?: AtomEntry[]; openSearch$totalResults?: { $t?: string } };
    };
    const lote = data.feed?.entry ?? [];
    entries.push(...lote);
    const total = Number(data.feed?.openSearch$totalResults?.$t ?? 0);
    if (!lote.length || entries.length >= total) break;
  }
  return entries
    .map((entry) => {
      const alternate = entry.link?.find((link) => link.rel === "alternate");
      const slug = slugFromUrl(alternate?.href ?? "");
      const rawHtml = entry.content?.$t ?? "";
      const rota = ROTAS.find((r) => r.blogger === slug);
      return {
        slug,
        title: rota?.titulo || entry.title?.$t?.trim() || "Página",
        html: sanitizePageHtml(rawHtml),
        updated: entry.updated?.$t ?? null,
      };
    })
    .filter((page) => page.slug);
}

/** Página do Blogger correspondente a um caminho novo (ex.: "/via-sacra" → viasacra). */
export async function getBloggerPageByPath(caminho: string) {
  const rota = ROTAS.find((r) => r.caminho === caminho && !r.migrada);
  if (!rota) return null;
  const pages = await getBloggerPages();
  return pages.find((page) => page.slug === rota.blogger) ?? null;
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
      "img", "figure", "figcaption", "section", "article", "header", "footer", "aside",
      "video", "source", "iframe",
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
