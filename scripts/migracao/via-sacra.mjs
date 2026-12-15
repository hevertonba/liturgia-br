#!/usr/bin/env node
// Via-Sacra (Blogger: /p/viasacra.html) → src/app/(conteudo)/via-sacra/estacoes.ts
// As 15 etapas estavam num array `stations` do script e o Stabat Mater completo no HTML do modal.
// O array é lido num contexto isolado (node:vm); o HTML dos textos vira parágrafos com a
// marcação mínima de <TextoRico> (em, strong, br) — sem innerHTML na página nova.
import fs from "node:fs";
import vm from "node:vm";
import { parseDocument } from "htmlparser2";
import * as du from "domutils";

const html = fs.readFileSync("content/blogger-raw/viasacra.html", "utf8");
const script = html.slice(html.lastIndexOf("<script>") + 8);
const fim = script.indexOf("];") + 2;
const ctx = {};
vm.runInNewContext(script.slice(0, fim).replace("const stations", "this.stations"), ctx);

const rico = (h) =>
  h
    .replace(/<span class="drop-cap">(\w)<\/span>/g, "$1")
    .replace(/<(\/?)(?:b)>/g, "<$1strong>")
    .replace(/<(\/?)(?:i)>/g, "<$1em>")
    .replace(/\s+/g, " ")
    .replace(/\s*<\/?br\s*\/?>\s*/g, "<br>")
    .trim();
const paragrafos = (h) => rico(h).split(/(?:<br>){2,}/).map((p) => p.trim()).filter(Boolean);

const estacoes = ctx.stations.map((s) => ({
  numero: s.num,
  rotulo: s.label,
  titulo: s.title,
  escritura: s.scripture,
  referencia: s.ref,
  meditacao: paragrafos(s.text),
  oracao: s.prayer ? rico(s.prayer) : "",
  stabat: s.stabat ? rico(s.stabat).split("<br>") : [],
  imagem: s.img,
}));

const doc = parseDocument(html);
const estrofes = du.findAll((e) => e.attribs?.class === "stabat-stanza", doc.children).map((e) => {
  const num = du.textContent(e.children.find((c) => c.name === "strong"));
  const em = e.children.find((c) => c.name === "em");
  const linhas = (nos) => {
    const out = [""];
    for (const c of nos) {
      if (c.name === "br") out.push("");
      else if (c.type === "text") out[out.length - 1] += c.data;
    }
    return out.map((l) => l.replace(/\s+/g, " ").trim()).filter(Boolean);
  };
  const latim = linhas(e.children.filter((c) => c.name !== "strong" && c.name !== "em"));
  const portugues = linhas(em.children);
  return { numero: num, latim, portugues };
});

fs.writeFileSync(
  "src/app/(conteudo)/via-sacra/estacoes.ts",
  `// Gerado por scripts/migracao/via-sacra.mjs a partir de content/blogger-raw/viasacra.html.
// Meditações e orações de Santo Afonso Maria de Ligório; estrofes do Stabat Mater.

export type Estacao = {
  numero: number;
  rotulo: string;
  titulo: string;
  escritura: string;
  referencia: string;
  /** Parágrafos com a marcação mínima aceita por <TextoRico>. */
  meditacao: string[];
  oracao: string;
  /** Estrofe do Stabat Mater cantada nesta estação (versos). */
  stabat: string[];
  imagem: string;
};

export const ESTACOES: Estacao[] = ${JSON.stringify(estacoes, null, 2)};

export const STABAT_MATER: { numero: string; latim: string[]; portugues: string[] }[] = ${JSON.stringify(estrofes, null, 2)};
`,
);
console.log(`✓ ${estacoes.length} etapas, ${estrofes.length} estrofes do Stabat Mater`);
