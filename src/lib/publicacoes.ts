import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import sanitizeHtml from "sanitize-html";
import { tipoReal } from "@/lib/comunidade-imagens";
import { apagar, atualizar, gravar, ler, novaChave } from "@/lib/firebase-rest";

// Publicações (artigos) do Liturgia.br: substituem as postagens do Blogger.
//
// No banco:
//   publicacoes/indice/<id>  → dados para listas e cartões (sem o texto)
//   publicacoes/textos/<id>  → o HTML do artigo, já limpo
//   publicacoes/imagens/<id> → imagens enviadas pelo editor (base64), servidas por /api/publicacoes/imagem/<id>
// Só administradores gravam (conferido no servidor); o HTML é sempre limpo por uma lista de
// marcas e atributos permitidos antes de ir ao banco e de novo antes de ir à página.

export const TAG_PUBLICACOES = "publicacoes";
const RAIZ = "publicacoes";

export type Estado = "rascunho" | "publicado";
export type Publicacao = {
  id: string;
  titulo: string;
  slug: string;
  resumo: string;
  capa: string;
  marcadores: string[];
  estado: Estado;
  /** Data de publicação (ms). No futuro = agendada. */
  publicadoEm: number;
  atualizadoEm: number;
  autor: string;
  /** Endereço antigo no Blogger (/AAAA/MM/nome.html), para redirecionar. */
  blogger?: string;
};
export type PublicacaoCompleta = Publicacao & { html: string };

/* ---------------- HTML ---------------- */

const VIDEO = /^https:\/\/(www\.)?(youtube\.com|youtube-nocookie\.com)\/embed\/[\w-]{6,20}(\?[\w=&;-]*)?$/;

export function limparHtml(html: string) {
  return sanitizeHtml(html, {
    allowedTags: [
      "p", "br", "h2", "h3", "h4", "strong", "b", "em", "i", "u", "s", "strike", "sub", "sup", "span", "div",
      "a", "ul", "ol", "li", "blockquote", "hr", "img", "figure", "figcaption", "table", "thead", "tbody", "tr", "th", "td", "iframe", "small", "mark",
    ],
    allowedAttributes: {
      a: ["href", "title", "target", "rel"],
      img: ["src", "alt", "title", "width", "height", "loading"],
      iframe: ["src", "width", "height", "title", "allowfullscreen", "allow", "loading"],
      td: ["colspan", "rowspan"],
      th: ["colspan", "rowspan"],
      "*": ["style"],
    },
    // Só estilos de apresentação do texto (como o editor do Blogger produz): cor, alinhamento e tamanho.
    allowedStyles: {
      "*": {
        color: [/^#[0-9a-f]{3,8}$/i, /^rgb\(\s*\d{1,3}\s*,\s*\d{1,3}\s*,\s*\d{1,3}\s*\)$/i],
        "background-color": [/^#[0-9a-f]{3,8}$/i, /^rgb\(\s*\d{1,3}\s*,\s*\d{1,3}\s*,\s*\d{1,3}\s*\)$/i],
        "text-align": [/^(left|right|center|justify)$/],
        "font-size": [/^(\d{1,2}(\.\d)?(px|em|rem)|small|medium|large|x-large|xx-large)$/],
        "font-weight": [/^(bold|bolder|normal|[1-9]00)$/],
        "font-style": [/^(italic|normal)$/],
        "text-decoration": [/^(underline|line-through|none)( (underline|line-through))?$/],
        "text-decoration-line": [/^(underline|line-through|none)( (underline|line-through))?$/],
      },
    },
    allowedSchemes: ["https", "http", "mailto"],
    allowedSchemesByTag: { img: ["https", "http"] },
    allowedIframeHostnames: ["www.youtube.com", "youtube.com", "www.youtube-nocookie.com"],
    exclusiveFilter: (f) => f.tag === "iframe" && !VIDEO.test(f.attribs.src ?? ""),
    transformTags: {
      a: (tag, a) => {
        const externo = /^https?:\/\//.test(a.href ?? "") && !/^https?:\/\/(liturgiabr\.vercel\.app|liturgia\.br)/.test(a.href ?? "");
        const { target: _t, rel: _r, ...resto } = a;
        void _t;
        void _r;
        return { tagName: tag, attribs: externo ? { ...resto, target: "_blank", rel: "noopener noreferrer" } : resto };
      },
      img: (tag, a) => ({ tagName: tag, attribs: { ...a, loading: "lazy" } }),
      iframe: (tag, a) => ({ tagName: tag, attribs: { ...a, loading: "lazy", allowfullscreen: "", title: a.title || "Vídeo" } }),
      h1: "h2",
      font: "span",
    },
  });
}

export const textoPuro = (html: string) =>
  sanitizeHtml(html.replace(/<\/?(p|h[1-6]|li|br|div|blockquote|td|th|tr|figcaption)\b[^>]*>/gi, " "), { allowedTags: [], allowedAttributes: {} }).replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/\s+/g, " ").trim();

export function fazerSlug(titulo: string) {
  return titulo
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80)
    .replace(/-+$/, "");
}

const capaValida = (u: string) => /^(https:\/\/|\/api\/publicacoes\/imagem\/)[^\s"'<>]+$/.test(u);
const primeiraImagem = (html: string) => [...html.matchAll(/<img[^>]+src="([^"]+)"/gi)].map((m) => m[1].replace(/^http:\/\//, "https://")).find(capaValida) ?? "";

/* ---------------- leitura ---------------- */

async function lerIndice(): Promise<Publicacao[]> {
  const bruto = (await ler<Record<string, Omit<Publicacao, "id">>>(`${RAIZ}/indice`)) ?? {};
  return Object.entries(bruto)
    .map(([id, p]) => ({ ...p, id, marcadores: p.marcadores ?? [] }))
    .sort((a, b) => b.publicadoEm - a.publicadoEm);
}

/** Publicadas e com data já chegada (as agendadas aparecem quando chega a hora). */
export async function publicacoesVisiveis(): Promise<Publicacao[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag(TAG_PUBLICACOES);
  const agora = Date.now();
  return (await lerIndice()).filter((p) => p.estado === "publicado" && p.publicadoEm <= agora);
}

export async function publicacaoPorSlug(slug: string): Promise<PublicacaoCompleta | null> {
  "use cache";
  cacheLife("minutes");
  cacheTag(TAG_PUBLICACOES);
  const p = (await publicacoesVisiveis()).find((x) => x.slug === slug);
  if (!p) return null;
  const html = (await ler<string>(`${RAIZ}/textos/${p.id}`)) ?? "";
  return { ...p, html: limparHtml(html) };
}

/** Para o painel: todas, inclusive rascunhos e agendadas. */
export const todasAsPublicacoes = () => lerIndice();
export async function publicacaoParaEditar(id: string): Promise<PublicacaoCompleta | null> {
  if (!/^[\w-]{10,40}$/.test(id)) return null;
  const [p, html] = await Promise.all([ler<Omit<Publicacao, "id">>(`${RAIZ}/indice/${id}`), ler<string>(`${RAIZ}/textos/${id}`)]);
  return p ? { ...p, id, marcadores: p.marcadores ?? [], html: html ?? "" } : null;
}

/* ---------------- gravação ---------------- */

type Bruto = Record<string, unknown>;

export function validarPublicacao(c: Bruto): { ok: true; p: Omit<PublicacaoCompleta, "id" | "atualizadoEm" | "autor"> } | { ok: false; erros: string[] } {
  const erros: string[] = [];
  const titulo = String(c.titulo ?? "").replace(/\s+/g, " ").trim().slice(0, 200);
  if (!titulo) erros.push("Dê um título à publicação.");
  const html = limparHtml(String(c.html ?? "")).slice(0, 900_000);
  const estado: Estado = c.estado === "publicado" ? "publicado" : "rascunho";
  if (estado === "publicado" && !textoPuro(html)) erros.push("O texto da publicação está vazio.");
  const slug = fazerSlug(String(c.slug ?? "") || titulo);
  if (!slug) erros.push("O link permanente ficou vazio; ajuste o título ou o link.");
  const marcadores = [...new Set((Array.isArray(c.marcadores) ? c.marcadores : String(c.marcadores ?? "").split(","))
    .map((m) => String(m).replace(/\s+/g, " ").trim().slice(0, 40))
    .filter(Boolean))].slice(0, 12);
  const publicadoEm = Number(c.publicadoEm) > 0 ? Math.round(Number(c.publicadoEm)) : Date.now();
  const capaPedida = String(c.capa ?? "").trim();
  const capa = capaValida(capaPedida) ? capaPedida : primeiraImagem(html);
  const resumo = (String(c.resumo ?? "").trim() || textoPuro(html)).replace(/\s+/g, " ").slice(0, 300);
  if (erros.length) return { ok: false, erros };
  return { ok: true, p: { titulo, slug, html, estado, marcadores, publicadoEm, capa, resumo } };
}

/** Garante link único (acrescenta -2, -3… se outro artigo já usa). */
export function slugLivre(slug: string, id: string, todas: Publicacao[]) {
  const usados = new Set(todas.filter((p) => p.id !== id).map((p) => p.slug));
  let s = slug, n = 2;
  while (usados.has(s)) s = `${slug}-${n++}`;
  return s;
}

export async function salvarPublicacao(id: string | null, p: Omit<PublicacaoCompleta, "id" | "atualizadoEm" | "autor">, autor: string, token: string, extra: Partial<Publicacao> = {}) {
  const chave = id ?? novaChave();
  const { html, ...dados } = p;
  await Promise.all([
    gravar(`${RAIZ}/textos/${chave}`, html, token),
    gravar(`${RAIZ}/indice/${chave}`, { ...dados, ...extra, autor, atualizadoEm: Date.now() }, token),
  ]);
  return chave;
}

export const mudarEstado = (id: string, estado: Estado, token: string) => atualizar(`${RAIZ}/indice/${id}`, { estado, atualizadoEm: Date.now() }, token);

export async function excluirPublicacao(id: string, token: string) {
  await Promise.all([apagar(`${RAIZ}/indice/${id}`, token), apagar(`${RAIZ}/textos/${id}`, token)]);
}

/* ---------------- imagens do editor ---------------- */

export function validarImagemDoArtigo(c: Bruto): { ok: true; tipo: string; dados: string; w: number; h: number } | { ok: false; erro: string } {
  const dados = String(c.dados ?? "").replace(/^data:[^,]*,/, "");
  if (!/^[A-Za-z0-9+/]+={0,2}$/.test(dados)) return { ok: false, erro: "Imagem inválida." };
  const bytes = Buffer.from(dados, "base64");
  const tipo = tipoReal(bytes);
  if (!tipo) return { ok: false, erro: "Envie uma imagem JPG, PNG ou WebP." };
  if (bytes.length > 700 * 1024) return { ok: false, erro: "A imagem ficou grande demais. Tente outra." };
  const w = Math.round(Number(c.w)), h = Math.round(Number(c.h));
  if (!(w > 0 && h > 0 && w <= 2000 && h <= 2000)) return { ok: false, erro: "Dimensões da imagem inválidas." };
  return { ok: true, tipo, dados: bytes.toString("base64"), w, h };
}

export async function salvarImagemDoArtigo(v: { tipo: string; dados: string; w: number; h: number }, dono: string, token: string) {
  const id = novaChave();
  await gravar(`${RAIZ}/imagens/${id}`, { ...v, dono, ts: Date.now() }, token);
  return id;
}

export async function lerImagemDoArtigo(id: string) {
  if (!/^[\w-]{10,40}$/.test(id)) return null;
  return ler<{ tipo: string; dados: string }>(`${RAIZ}/imagens/${id}`);
}

/* ---------------- importação do Blogger ---------------- */

type EntradaDoBlogger = {
  id: { $t: string };
  title: { $t: string };
  content?: { $t: string };
  published: { $t: string };
  updated: { $t: string };
  category?: { term: string }[];
  link?: { rel: string; href: string }[];
  media$thumbnail?: { url: string };
};

/** Lê todas as postagens do Blogger (texto completo) para importar. */
export async function postagensDoBlogger() {
  const lista: EntradaDoBlogger[] = [];
  for (let inicio = 1; inicio < 2000; inicio += 150) {
    const r = await fetch(`https://liturgia-br.blogspot.com/feeds/posts/default?alt=json&max-results=150&start-index=${inicio}`, { cache: "no-store" });
    if (!r.ok) throw new Error(`Blogger respondeu ${r.status}`);
    const j = (await r.json()) as { feed: { entry?: EntradaDoBlogger[] } };
    const e = j.feed.entry ?? [];
    lista.push(...e);
    if (e.length < 150) break;
  }
  return lista.map((e) => {
    const link = e.link?.find((l) => l.rel === "alternate")?.href ?? "";
    const html = limparHtml(e.content?.$t ?? "");
    const capa = e.media$thumbnail?.url?.replace(/\/s\d+(-c)?\//, "/s1600/").replace(/=s\d+(-c)?$/, "=s1600") ?? primeiraImagem(html);
    return {
      idBlogger: e.id.$t,
      blogger: link ? new URL(link).pathname : "",
      p: {
        titulo: e.title.$t.trim(),
        slug: fazerSlug(link ? new URL(link).pathname.split("/").pop()!.replace(/\.html$/, "") : e.title.$t),
        html,
        estado: "publicado" as Estado,
        marcadores: (e.category ?? []).map((c) => c.term).slice(0, 12),
        publicadoEm: Date.parse(e.published.$t),
        capa,
        resumo: textoPuro(html).slice(0, 300),
      },
    };
  });
}
