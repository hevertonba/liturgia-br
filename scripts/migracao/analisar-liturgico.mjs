// Extrai o texto de uma página do Blogger como parágrafos com marcação de estilo efetivo:
// {r}vermelho{/r} {b}negrito{/b} {i}itálico{/i} {a}azul{/a}. Uso: node analisar-liturgico.mjs <slug>
import { readFileSync } from "node:fs";
import { parseDocument } from "htmlparser2";
import { Element, Text } from "domhandler";

const BLOCO = new Set(["p", "div", "h1", "h2", "h3", "h4", "h5", "h6", "li", "blockquote", "tr", "td", "th", "table", "ul", "ol", "section", "header", "article", "center"]);
const IGNORAR = new Set(["script", "style", "noscript", "iframe", "button", "svg", "head"]);

function cor(style = "", attrs = {}) {
  const m = /(?:^|;)\s*color\s*:\s*([^;]+)/i.exec(style);
  const c = (m ? m[1] : attrs.color || "").trim().toLowerCase();
  if (!c) return null;
  if (/red|#c00|#cc0000|#ff0000|#f00\b|#b22222|#8a0b0b|#a3201f|#e00|#990000|#c0392b|#b30000|#d00|rgb\(2[0-5]\d,\s*0,\s*0\)|#9e0b0f|#800000|#a52a2a|#cc0000|#e74c3c|#8b0000/.test(c)) return "r";
  if (/blue|#00f|#0000ff|#2980b9|#3498db|#1a5276|navy/.test(c)) return "a";
  return "n";
}

export function extrair(html) {
  const doc = parseDocument(html, { decodeEntities: true });
  const pars = [];
  let atual = [];
  const fechar = () => {
    const t = atual.map((x) => x.t).join("");
    if (t.replace(/\s| /g, "")) pars.push(atual);
    atual = [];
  };
  function andar(n, est) {
    if (n instanceof Text) {
      atual.push({ t: n.data, ...est });
      return;
    }
    if (!(n instanceof Element)) return;
    const tag = n.name.toLowerCase();
    if (IGNORAR.has(tag)) return;
    const cls = n.attribs.class || "";
    if (/wordads|sharedaddy|sd-|jp-relatedposts|adsbygoogle/.test(cls)) return;
    const st = n.attribs.style || "";
    const e = { ...est };
    const c = cor(st, n.attribs);
    if (c) e.c = c;
    if (tag === "b" || tag === "strong" || /font-weight\s*:\s*(bold|[6-9]00)/i.test(st)) e.b = true;
    if (/font-weight\s*:\s*(normal|400)/i.test(st)) e.b = false;
    if (tag === "i" || tag === "em" || /font-style\s*:\s*italic/i.test(st)) e.i = true;
    if (tag === "br") { fechar(); return; }
    const bloco = BLOCO.has(tag);
    if (bloco) fechar();
    for (const f of n.children) andar(f, e);
    if (bloco) fechar();
  }
  for (const f of doc.children) andar(f, { c: "n", b: false, i: false });
  fechar();
  return pars.map((runs) => {
    // junta runs com o mesmo estilo
    const out = [];
    for (const r of runs) {
      const t = r.t.replace(/ /g, " ");
      const u = out[out.length - 1];
      if (u && u.c === r.c && u.b === r.b && u.i === r.i) u.t += t;
      else out.push({ t, c: r.c, b: r.b, i: r.i });
    }
    return out;
  });
}

export function marcar(runs) {
  return runs
    .map((r) => {
      let t = r.t;
      if (!t.trim()) return t.replace(/\s+/g, " ");
      if (r.i) t = `{i}${t}{/i}`;
      if (r.b) t = `{b}${t}{/b}`;
      if (r.c === "r") t = `{r}${t}{/r}`;
      if (r.c === "a") t = `{a}${t}{/a}`;
      return t;
    })
    .join("")
    .replace(/\s+/g, " ")
    .trim();
}

if (process.argv[1] && process.argv[1].endsWith("analisar-liturgico.mjs")) {
  const slug = process.argv[2];
  const html = readFileSync(new URL(`../../content/blogger-raw/${slug}.html`, import.meta.url), "utf8");
  extrair(html).forEach((p, i) => console.log(String(i).padStart(3), marcar(p)));
}
