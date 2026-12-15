#!/usr/bin/env node
// Orações (Blogger: /p/oracoes_11.html) → src/app/(conteudo)/oracoes/oracoes.ts
//
// No Blogger cada oração era um <div class="prayer-card filterable"> e a busca escondia os
// cartões com style.display. Aqui as orações viram dados (título, nome latino, rubricas,
// parágrafos, versículos ℣/℟, "Amém") e a página as desenha em React; a busca filtra o estado.
// As seções seguem o menu lateral do original, que agrupava melhor do que os <h2> (no HTML,
// o Angelus, o Magnificat, São Miguel… estavam todos sob "Pelos Defuntos").
import fs from "node:fs";
import { parseDocument } from "htmlparser2";
import * as du from "domutils";

const html = fs.readFileSync("content/blogger-raw/oracoes_11.html", "utf8");
const doc = parseDocument(html);
const main = du.findOne((e) => e.name === "main", doc.children, true);
const nav = du.findOne((e) => e.name === "nav", doc.children, true);
const classe = (e) => (e.attribs?.class || "").split(/\s+/);
const tags = (e) => (e.children || []).filter((c) => c.type === "tag");

// Texto com a marcação mínima aceita por <TextoRico> (strong, em, br).
function rico(no) {
  let s = "";
  for (const c of no.children || []) {
    if (c.type === "text") s += c.data;
    else if (c.name === "br") s += "<br>";
    else if (c.name === "strong" || c.name === "b") s += `<strong>${rico(c)}</strong>`;
    else if (c.name === "em" || c.name === "i") s += `<em>${rico(c)}</em>`;
    else s += rico(c);
  }
  return s;
}
const limpar = (s) => s.replace(/\s+/g, " ").replace(/\s*<br>\s*/g, "<br>").trim();
const paragrafos = (no) =>
  limpar(rico(no))
    .split(/(?:<br>){2,}/)
    .map((p) => p.replace(/^(<br>)+|(<br>)+$/g, "").trim())
    .filter(Boolean);
const texto = (no) => du.textContent(no).replace(/\s+/g, " ").trim();

function blocos(card) {
  const out = [];
  for (const c of tags(card)) {
    const k = classe(c);
    if (k.includes("prayer-title") || k.includes("prayer-latin") || c.name === "summary") continue;
    if (k.includes("rubrica")) out.push({ tipo: "rubrica", texto: texto(c) });
    else if (k.includes("prayer-text")) out.push({ tipo: "texto", paragrafos: paragrafos(c), capitular: k.includes("capitular") });
    else if (k.includes("versiculo")) {
      const v = tags(c).find((x) => classe(x).includes("v"));
      const sigla = texto(v).startsWith("R") ? "R" : "V";
      out.push({ tipo: "versiculo", sigla, texto: texto(c).replace(/^[VR]\.\s*/, "") });
    } else if (k.includes("amen")) out.push({ tipo: "amem" });
    else if (c.name === "details") {
      const resumo = texto(tags(c).find((x) => x.name === "summary"));
      out.push({ tipo: "detalhes", resumo, blocos: blocos(c) });
    } else throw new Error("bloco desconhecido: " + c.name + "." + k.join("."));
  }
  return out;
}

const cards = new Map();
for (const card of du.findAll((e) => classe(e).includes("prayer-card"), main.children)) {
  const filho = (k) => texto(tags(card).find((x) => classe(x).includes(k)));
  cards.set(card.attribs.id, { id: card.attribs.id, titulo: filho("prayer-title"), latim: filho("prayer-latin"), blocos: blocos(card) });
}
const jaculatorias = du
  .findAll((e) => classe(e).includes("jac-card"), main.children)
  .map((j) => ({
    texto: texto(tags(j).find((x) => classe(x).includes("jac-text"))).replace(/^"|"$/g, ""),
    nota: texto(tags(j).find((x) => classe(x).includes("jac-indulgencia"))),
  }));

// Títulos latinos das seções vêm dos <h2> do original.
const LATIM = {
  "Ordinárias": "Orationes Quotidianae",
  "Penitenciais": "Orationes Pænitentiales",
  "Marianas": "Ad Beatam Virginem Mariam",
  "Ao Espírito Santo": "Ad Spiritum Sanctum",
  "Eucarísticas / Missa": "Ad SS. Eucharistiam et Missam",
  "Anjos e Santos": "Ad Angelos et Sanctos",
  "Jaculatórias": "Jaculatoriae",
  "Pelos Defuntos": "Pro Fidelibus Defunctis",
};
const ID = { "Ordinárias": "ordinarias", "Penitenciais": "penitenciais", "Marianas": "marianas", "Ao Espírito Santo": "espirito-santo", "Eucarísticas / Missa": "eucaristicas", "Anjos e Santos": "anjos-e-santos", "Jaculatórias": "jaculatorias", "Pelos Defuntos": "defuntos" };

const secoes = [];
for (const c of tags(nav)) {
  if (classe(c).includes("nav-cat")) {
    const titulo = texto(c);
    secoes.push({ id: ID[titulo], titulo: titulo === "Eucarísticas / Missa" ? "Eucarísticas e da Missa" : titulo, latim: LATIM[titulo], oracoes: [] });
  } else if (c.name === "a") {
    const id = c.attribs.href.slice(1);
    if (cards.has(id)) {
      secoes.at(-1).oracoes.push(cards.get(id));
      cards.delete(id);
    }
  }
}
if (cards.size) throw new Error("orações fora do menu: " + [...cards.keys()]);
const jac = secoes.find((s) => s.id === "jaculatorias");
jac.descricao = "Pequenas elevações da mente a Deus para o decorrer do dia.";
jac.jaculatorias = jaculatorias;

const total = secoes.reduce((n, s) => n + s.oracoes.length, 0);
const saida = `// Gerado por scripts/migracao/oracoes.mjs a partir de content/blogger-raw/oracoes_11.html.
// Os textos podem ser corrigidos aqui diretamente; o script serve para refazer a conversão.

export type BlocoOracao =
  | { tipo: "rubrica"; texto: string }
  | { tipo: "texto"; paragrafos: string[]; capitular: boolean }
  | { tipo: "versiculo"; sigla: "V" | "R"; texto: string }
  | { tipo: "amem" }
  | { tipo: "detalhes"; resumo: string; blocos: BlocoOracao[] };

export type Oracao = { id: string; titulo: string; latim: string; blocos: BlocoOracao[] };
export type Jaculatoria = { texto: string; nota: string };
export type SecaoOracoes = {
  id: string;
  titulo: string;
  latim: string;
  descricao?: string;
  oracoes: Oracao[];
  jaculatorias?: Jaculatoria[];
};

export const SECOES: SecaoOracoes[] = ${JSON.stringify(secoes, null, 2)};
`;
fs.writeFileSync("src/app/(conteudo)/oracoes/oracoes.ts", saida);
console.log(`✓ ${secoes.length} seções, ${total} orações, ${jaculatorias.length} jaculatórias`);
