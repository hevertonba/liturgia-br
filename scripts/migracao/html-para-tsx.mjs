#!/usr/bin/env node
// Conversor de páginas do Blogger (content/blogger-raw/<slug>.html) para TSX.
//
// Gera src/app/(conteudo)/<rota>/conteudo.tsx: um server component com o conteúdo
// convertido para JSX (className, htmlFor, style como objeto, links internos com
// next/link, imagens do Blogger copiadas para public/img/<rota>/). O resultado é o
// ponto de partida da conversão: cada página ainda é revisada à mão (estrutura,
// componentes interativos e CSS próprio em pagina.css).
//
// Uso: node scripts/migracao/html-para-tsx.mjs <slug> [<slug> ...]
//      node scripts/migracao/html-para-tsx.mjs --lote 1
import { mkdir, readFile, writeFile, access } from "node:fs/promises";
import path from "node:path";
import { createHash } from "node:crypto";
import { parseDocument } from "htmlparser2";
import { Element, Text } from "domhandler";
import { ROTAS, caminhoDoLink } from "../../src/lib/rotas.ts";
import { PAGINAS } from "./paginas.mjs";

const RAIZ = process.cwd();
const RAW = path.join(RAIZ, "content", "blogger-raw");

const VOID = new Set(["br", "hr", "img", "input", "source", "col", "wbr"]);
const BLOCO = new Set([
  "address", "article", "aside", "blockquote", "details", "div", "dl", "dd", "dt", "fieldset",
  "figcaption", "figure", "footer", "form", "h1", "h2", "h3", "h4", "h5", "h6", "header", "hr",
  "li", "main", "nav", "ol", "p", "pre", "section", "summary", "table", "tbody", "thead", "tfoot",
  "tr", "td", "th", "ul", "caption", "colgroup",
]);
const SEMPRE_REMOVER = new Set(["script", "style", "link", "meta", "title", "head", "noscript", "o:p", "button"]);
const ATRIBUTOS = {
  class: "className", for: "htmlFor", colspan: "colSpan", rowspan: "rowSpan",
  tabindex: "tabIndex", datetime: "dateTime", srcset: "srcSet", allowfullscreen: "allowFullScreen",
  "accept-charset": "acceptCharset", maxlength: "maxLength", readonly: "readOnly",
};
const ATRIBUTOS_LIVRES = new Set([
  "id", "href", "src", "alt", "title", "target", "rel", "role", "lang", "start", "type",
  "cite", "width", "height", "colspan", "rowspan", "scope", "datetime", "open", "reversed",
]);

// ---------- seletores simples: tag, .classe, #id, tag.classe, tag#id ----------
function casa(el, seletor) {
  return seletor.split(",").some((s) => {
    const m = s.trim().match(/^([a-z0-9:-]*)(?:#([\w-]+))?((?:\.[\w-]+)*)$/i);
    if (!m) throw new Error(`Seletor não suportado: ${s}`);
    const [, tag, id, classes] = m;
    if (tag && el.name !== tag) return false;
    if (id && el.attribs.id !== id) return false;
    const cls = (el.attribs.class || "").split(/\s+/);
    return classes.split(".").filter(Boolean).every((c) => cls.includes(c));
  });
}
const casaAlgum = (el, lista = []) => lista.some((s) => casa(el, s));

function primeiro(no, seletor) {
  for (const c of no.children || []) {
    if (c.type === "tag") {
      if (casa(c, seletor)) return c;
      const r = primeiro(c, seletor);
      if (r) return r;
    }
  }
  return null;
}

// ---------- utilidades ----------
const camel = (p) => p.trim().toLowerCase().replace(/^-ms-/, "ms-").replace(/-([a-z])/g, (_, l) => l.toUpperCase());
const texto = (s) => s.replace(/ /g, " ").replace(/[\t\r\n ]+/g, " ");

// Aspas e apóstrofos retos → tipográficos (“ ” ‘ ’). Abrem após espaço, início ou ( [ — ; fecham nos demais casos.
function tipografia(s) {
  return s
    .replace(/(^|[\s([{—–-])"/g, "$1“").replace(/"/g, "”")
    .replace(/(^|[\s([{—–-])'/g, "$1‘").replace(/'/g, "’");
}

function jsxTexto(s) {
  if (!s) return "";
  if (/[{}<>&]/.test(s)) return `{${JSON.stringify(s)}}`;
  return s;
}

function estiloObjeto(css, permitido, relatorio) {
  const out = {};
  for (const decl of css.split(";")) {
    const i = decl.indexOf(":");
    if (i < 0) continue;
    const prop = decl.slice(0, i).trim().toLowerCase();
    const val = decl.slice(i + 1).trim();
    if (!prop || !val) continue;
    if (permitido === true || (Array.isArray(permitido) && permitido.includes(prop))) out[camel(prop)] = val;
    else relatorio.estilos.add(`${prop}: ${val}`.slice(0, 80));
  }
  return Object.keys(out).length ? out : null;
}

async function existe(p) {
  try { await access(p); return true; } catch { return false; }
}

async function baixarImagem(src, pasta, relatorio) {
  const url = src.startsWith("//") ? `https:${src}` : src;
  const nome = createHash("sha1").update(url).digest("hex").slice(0, 12);
  const destinoDir = path.join(RAIZ, "public", "img", pasta);
  await mkdir(destinoDir, { recursive: true });
  for (const ext of ["jpg", "png", "webp", "gif", "svg"]) {
    if (await existe(path.join(destinoDir, `${nome}.${ext}`))) return `/img/${pasta}/${nome}.${ext}`;
  }
  const res = await fetch(url);
  if (!res.ok) { relatorio.avisos.push(`imagem não baixada (${res.status}): ${url}`); return url; }
  const tipo = res.headers.get("content-type") || "";
  const ext = tipo.includes("png") ? "png" : tipo.includes("webp") ? "webp" : tipo.includes("gif") ? "gif" : tipo.includes("svg") ? "svg" : "jpg";
  await writeFile(path.join(destinoDir, `${nome}.${ext}`), Buffer.from(await res.arrayBuffer()));
  relatorio.imagens.push(`${url.slice(0, 70)}… → /img/${pasta}/${nome}.${ext}`);
  return `/img/${pasta}/${nome}.${ext}`;
}

const DO_BLOGGER = /^(https?:)?\/\/(blogger\.googleusercontent\.com|\d\.bp\.blogspot\.com)\//;

// ---------- conversão ----------
async function converter(slug) {
  const cfg = PAGINAS[slug];
  if (!cfg) throw new Error(`Sem configuração para ${slug} em scripts/migracao/paginas.mjs`);
  const rota = ROTAS.find((r) => r.blogger === slug);
  const pasta = rota.caminho.replace(/^\//, "");
  const html = await readFile(path.join(RAW, `${slug}.html`), "utf8");
  const doc = parseDocument(html, { decodeEntities: true, lowerCaseAttributeNames: true });
  const raiz = (cfg.raiz && primeiro(doc, cfg.raiz)) || primeiro(doc, "body") || doc;
  if (cfg.documento) estruturarDocumento(raiz, cfg);
  const indiceAuto = cfg.indiceAutomatico ? ancorarTitulos(raiz) : null;
  corrigirTabelas(raiz);
  const relatorio = { estilos: new Set(), eventos: new Set(), avisos: [], imagens: [], terceiros: new Set() };
  const usa = { link: false };
  const importsExtra = new Set();

  async function atributos(el) {
    const partes = [];
    const extra = Object.entries(cfg.adicionarClasse ?? {}).filter(([sel]) => casa(el, sel)).map(([, c]) => c);
    if (extra.length) el.attribs.class = [el.attribs.class, ...extra].filter(Boolean).join(" ");
    for (const [nome, valorBruto] of Object.entries(el.attribs)) {
      let valor = valorBruto;
      if (nome.startsWith("on")) { relatorio.eventos.add(`${el.name}[${nome}]=${valor.slice(0, 60)}`); continue; }
      if (nome === "style") {
        const obj = estiloObjeto(valor, cfg.estilos?.[el.attribs.class?.split(/\s+/)[0]] ?? cfg.estilosGerais ?? [], relatorio);
        if (obj) partes.push(`style={${JSON.stringify(obj)}}`);
        continue;
      }
      if (nome === "class") {
        const classes = valor.split(/\s+/).filter(Boolean).map((c) => cfg.renomear?.[c] ?? c).filter(Boolean);
        if (classes.length) partes.push(`className=${JSON.stringify(classes.join(" "))}`);
        continue;
      }
      if (nome.startsWith("aria-")) { partes.push(`${nome}=${JSON.stringify(valor)}`); continue; }
      if (!ATRIBUTOS_LIVRES.has(nome) && !ATRIBUTOS[nome]) continue;
      if (nome === "href") {
        const interno = caminhoDoLink(valor.trim());
        if (interno !== null) valor = interno;
      }
      if (nome === "src" && el.name === "img") {
        if (DO_BLOGGER.test(valor)) valor = await baixarImagem(valor, pasta, relatorio);
        else if (/^(https?:)?\/\//.test(valor)) relatorio.terceiros.add(valor.replace(/^(https?:)?\/\//, "").split("/")[0]);
      }
      if ((nome === "width" || nome === "height") && el.name !== "img") continue;
      if ((nome === "width" || nome === "height") && /^\d+$/.test(valor)) { partes.push(`${nome}={${valor}}`); continue; }
      if (["start", "colspan", "rowspan"].includes(nome) && /^\d+$/.test(valor)) { partes.push(`${ATRIBUTOS[nome] ?? nome}={${valor}}`); continue; }
      if (nome === "open" || nome === "reversed" || nome === "allowfullscreen") { partes.push(ATRIBUTOS[nome] ?? nome); continue; }
      partes.push(`${ATRIBUTOS[nome] ?? nome}=${JSON.stringify(valor)}`);
    }
    if (el.name === "a" && el.attribs.target === "_blank") partes.push(`rel="noopener noreferrer"`);
    if (el.name === "img") {
      if (!("alt" in el.attribs)) partes.push(`alt=""`);
      partes.push(`loading="lazy"`, `decoding="async"`);
      if (!el.attribs.src?.startsWith("/") && !DO_BLOGGER.test(el.attribs.src || "")) partes.push(`referrerPolicy="no-referrer"`);
    }
    if (el.name === "i" && /\bfa[srb]?\b|\bfa-/.test(el.attribs.class || "")) partes.push(`aria-hidden="true"`);
    return partes.filter((p, i, a) => !(p.startsWith("rel=") && a.findIndex((q) => q.startsWith("rel=")) !== i));
  }

  function vazio(el) {
    if (el.type === "text") return el.data.replace(/[\s ]+/g, "") === "";
    if (el.type !== "tag") return true;
    if (["img", "hr", "iframe", "i", "input", "video", "audio", "td", "th"].includes(el.name)) return false;
    if (el.name === "br") return true;
    return (el.children || []).every(vazio);
  }

  async function filhos(no, nivel) {
    // achata desembrulhos
    const lista = [];
    const achatar = (nos) => {
      for (const c of nos) {
        if (c.type === "comment" || c.type === "directive") continue;
        if (c.type === "tag" || c.type === "script" || c.type === "style") {
          if (SEMPRE_REMOVER.has(c.name) || casaAlgum(c, cfg.remover)) continue;
          if (c.name === "iframe" && /doubleclick|googlesyndication|safeframe/.test(c.attribs.src || "")) continue;
          const semAtributos = !c.attribs.class && !c.attribs.id;
          if (["font", "center"].includes(c.name) || (c.name === "span" && semAtributos && !c.attribs.lang)
              || casaAlgum(c, cfg.desembrulhar)) { achatar(c.children || []); continue; }
          if (["p", "div", "li", "h1", "h2", "h3", "h4", "section", "span", "strong", "b", "em", "i"].includes(c.name)
              && c.name !== "i" && vazio(c) && semAtributos) continue;
        }
        lista.push(c);
      }
    };
    achatar(no.children || []);
    // remove <br> nas bordas
    while (lista.length && lista[0].type === "tag" && lista[0].name === "br") lista.shift();
    while (lista.length && lista.at(-1).type === "tag" && lista.at(-1).name === "br") lista.pop();

    const temBloco = lista.some((c) => c.type === "tag" && (BLOCO.has(c.name) || casaAlgum(c, cfg.indice ? [cfg.indice] : [])));
    const ind = "  ".repeat(nivel);
    if (!temBloco) {
      const partes = [];
      for (const c of lista) partes.push(await no2jsx(c, nivel));
      const linha = partes.join("");
      return linha.trim() ? { inline: true, codigo: linha.replace(/^ +| +$/g, (m) => m) } : { inline: true, codigo: "" };
    }
    const linhas = [];
    let corrida = [];
    const fecharCorrida = async () => {
      if (!corrida.length) return;
      const partes = [];
      for (const c of corrida) partes.push(await no2jsx(c, nivel));
      const linha = partes.join("").trim();
      if (linha) linhas.push(ind + linha);
      corrida = [];
    };
    for (const c of lista) {
      if (c.type === "tag" && BLOCO.has(c.name)) {
        await fecharCorrida();
        linhas.push(ind + (await no2jsx(c, nivel)));
      } else corrida.push(c);
    }
    await fecharCorrida();
    return { inline: false, codigo: linhas.join("\n") };
  }

  async function no2jsx(no, nivel) {
    if (no.type === "text") return jsxTexto(tipografia(texto(no.data)));
    if (no.type !== "tag") return "";
    if (cfg.indice && casa(no, cfg.indice)) return indice(no);
    const comp = cfg.componentes?.find((c) => casa(no, c.seletor));
    if (comp) {
      return comp.jsx(no, {
        nivel,
        filhos: async (n = no, nv = nivel + 1) => (await filhos(n, nv)).codigo,
        texto: (n) => tipografia(texto(textoDe(n))).trim(),
        importar: (linha) => importsExtra.add(linha),
        jsxTexto: (s) => jsxTexto(tipografia(texto(s))),
      });
    }
    const troca = Object.entries(cfg.trocarTag ?? {}).find(([sel]) => casa(no, sel));
    const tag = troca ? troca[1] : no.name === "b" ? "strong" : no.name;
    const attrs = await atributos(no);
    const abre = `<${tag}${attrs.length ? " " + attrs.join(" ") : ""}`;
    if (VOID.has(tag)) return `${abre} />`;
    if (tag === "a" && no.attribs.href && caminhoDoLink(no.attribs.href.trim())?.startsWith("/")) usa.link = true;
    const nomeJsx = tag === "a" && usa.link && caminhoDoLink((no.attribs.href || "").trim())?.startsWith("/") ? "Link" : tag;
    const abreFinal = nomeJsx === "Link" ? abre.replace(/^<a/, "<Link") : abre;
    const f = await filhos(no, nivel + 1);
    if (!f.codigo) return `${abreFinal} />`.replace(/^<(\w+)([^>]*) \/>$/, (m, t, a) => (["td", "th", "i", "div", "span", "p"].includes(t) ? `<${t}${a}></${t}>` : m));
    if (f.inline) return `${abreFinal}>${f.codigo.trim()}</${nomeJsx}>`;
    return `${abreFinal}>\n${f.codigo}\n${"  ".repeat(nivel)}</${nomeJsx}>`;
  }

  // Índice lateral (menu de âncoras) → componente <Indice>
  const indices = [];
  function indice(no) {
    const grupos = [];
    let atual = { titulo: null, itens: [] };
    const visitar = (n) => {
      for (const c of n.children || []) {
        if (c.type !== "tag") continue;
        if (c.name === "a" && (c.attribs.href || "").startsWith("#")) {
          atual.itens.push({ href: c.attribs.href, rotulo: texto(textoDe(c)).trim() });
        } else if (cfg.indiceGrupo && casa(c, cfg.indiceGrupo)) {
          if (atual.itens.length || atual.titulo) grupos.push(atual);
          atual = { titulo: texto(textoDe(c)).trim(), itens: [] };
        } else visitar(c);
      }
    };
    visitar(no);
    grupos.push(atual);
    indices.push(1);
    return `<Indice grupos={${JSON.stringify(grupos.filter((g) => g.itens.length))}} />`;
  }

  let corpo = await filhos(raiz, indiceAuto ? 4 : 3);
  if (indiceAuto) {
    indices.push(1);
    corpo = { codigo: `      <Indice grupos={${JSON.stringify([{ titulo: null, itens: indiceAuto }])}} />\n      <div className="ed-corpo">\n${corpo.codigo}\n      </div>` };
  }
  const imports = [];
  if (usa.link) imports.push(`import Link from "@/components/site/LinkInterno";`);
  if (indices.length) imports.push(`import { Indice } from "@/components/editorial/Indice";`);
  imports.push(...importsExtra);
  const codigo = `${imports.join("\n")}${imports.length ? "\n\n" : ""}// Conteúdo convertido de liturgia-br.blogspot.com/p/${slug}.html
// (scripts/migracao/html-para-tsx.mjs) e revisado manualmente.
export default function Conteudo() {
  return (
    <>
${corpo.codigo}
    </>
  );
}
`;
  const destino = path.join(RAIZ, "src", "app", "(conteudo)", pasta);
  await mkdir(destino, { recursive: true });
  const arquivo = path.join(destino, cfg.saida ?? "conteudo.tsx");
  await writeFile(arquivo, cfg.ajustar ? cfg.ajustar(codigo) : codigo, "utf8");
  console.log(`✓ ${slug} → ${path.relative(RAIZ, arquivo)}`);
  if (relatorio.eventos.size) console.log("  eventos removidos:", [...relatorio.eventos]);
  if (relatorio.estilos.size) console.log(`  estilos inline descartados (${relatorio.estilos.size}):`, [...relatorio.estilos].slice(0, 12));
  if (relatorio.terceiros.size) console.log("  imagens de terceiros:", [...relatorio.terceiros]);
  for (const i of relatorio.imagens) console.log("  imagem:", i);
  for (const a of relatorio.avisos) console.log("  ⚠", a);
}

// Páginas escritas no editor do Blogger/Google Docs: as quebras de linha digitadas
// dentro de um parágrafo separam itens (o Blogger as mostrava como <br>). Aqui viram
// parágrafos próprios, e um parágrafo que é só negrito vira título (h2).
function estruturarDocumento(raiz, cfg) {
  const desembrulhar = (nos) =>
    nos.flatMap((n) =>
      n.type === "tag" && ["span", "font"].includes(n.name) && !n.attribs.class
        ? desembrulhar(n.children || [])
        : [n],
    );
  const paragrafos = [];
  const coletar = (n) => {
    for (const c of n.children || []) {
      if (c.type !== "tag") continue;
      if (c.name === "p") paragrafos.push(c);
      else coletar(c);
    }
  };
  coletar(raiz);
  for (const p of paragrafos) {
    const grupos = [[]];
    for (const n of desembrulhar(p.children || [])) {
      if (n.type === "text" && n.data.includes("\n")) {
        n.data.split("\n").forEach((parte, i) => {
          if (i > 0) grupos.push([]);
          if (parte) grupos.at(-1).push(new Text(parte));
        });
      } else if (n.type === "tag" && n.name === "br") grupos.push([]);
      else grupos.at(-1).push(n);
    }
    const novos = grupos
      .filter((g) => g.some((n) => (n.type === "text" ? n.data.trim() : true)))
      .map((g) => {
        const uteis = g.filter((n) => !(n.type === "text" && !n.data.trim()));
        const titulo = uteis.length === 1 && uteis[0].type === "tag" && ["b", "strong"].includes(uteis[0].name);
        return titulo ? new Element(cfg.nivelTitulo ?? "h2", {}, uteis[0].children) : new Element("p", {}, g);
      });
    const pai = p.parent;
    const i = pai.children.indexOf(p);
    pai.children.splice(i, 1, ...novos);
    novos.forEach((n) => (n.parent = pai));
  }
  if (cfg.removerTitulo) {
    const h = (function achar(n) {
      for (const c of n.children || []) {
        if (c.type === "tag" && (c.name === "h2" || c.name === "h1")) return c;
        const r = c.type === "tag" && achar(c);
        if (r) return r;
      }
      return null;
    })(raiz);
    if (h) h.parent.children.splice(h.parent.children.indexOf(h), 1);
  }
}

// React exige <tbody> entre <table> e <tr>.
function corrigirTabelas(raiz) {
  (function visitar(n) {
    for (const c of n.children || []) {
      if (c.type !== "tag") continue;
      if (c.name === "table" && c.children.some((f) => f.type === "tag" && f.name === "tr")) {
        const novos = [];
        let corpo = null;
        for (const f of c.children) {
          if (f.type === "tag" && f.name === "tr") {
            if (!corpo) { corpo = new Element("tbody", {}, []); corpo.parent = c; novos.push(corpo); }
            corpo.children.push(f); f.parent = corpo;
          } else { if (f.type === "tag") corpo = null; novos.push(f); }
        }
        c.children = novos;
      }
      visitar(c);
    }
  })(raiz);
}

// Dá id aos <h2> (para links diretos) e devolve os itens do índice automático.
function ancorarTitulos(raiz) {
  const itens = [];
  const usados = new Set();
  (function visitar(n) {
    for (const c of n.children || []) {
      if (c.type !== "tag") continue;
      if (c.name === "h2") {
        const rotulo = texto(textoDe(c)).trim();
        let id = c.attribs.id || rotulo.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase()
          .replace(/^[ivxlc]+\.\s*/, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 48).replace(/-$/, "");
        while (usados.has(id)) id += "-2";
        usados.add(id);
        c.attribs.id = id;
        itens.push({ href: "#" + id, rotulo });
      } else visitar(c);
    }
  })(raiz);
  return itens;
}

function textoDe(n) {
  if (n.type === "text") return n.data;
  return (n.children || []).map(textoDe).join("");
}

const args = process.argv.slice(2);
const slugs = args[0] === "--lote"
  ? Object.entries(PAGINAS).filter(([, c]) => String(c.lote) === args[1]).map(([s]) => s)
  : args;
if (!slugs.length) {
  console.error("Uso: node scripts/migracao/html-para-tsx.mjs <slug>... | --lote <n>");
  process.exit(1);
}
for (const s of slugs) await converter(s);
