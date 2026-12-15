// Gera src/data/santos-do-ano.json: os nomes dos santos de cada dia do ano segundo o Vatican News,
// usados pela busca do site ("Teresinha" → 1º de outubro). Só os nomes; o texto continua sendo lido
// na página do Santo do Dia. Uso: node scripts/santos-do-ano.mjs
import { writeFileSync } from "node:fs";
import { parseDocument } from "htmlparser2";
import { findAll, findOne, getAttributeValue, textContent } from "domutils";

const limpar = (s) => s.replace(/ /g, " ").replace(/\s+/g, " ").trim();
const temClasse = (el, c) => (getAttributeValue(el, "class") ?? "").split(/\s+/).includes(c);
const dias = [];
for (let m = 1; m <= 12; m++) for (let d = 1; d <= new Date(2024, m, 0).getDate(); d++) dias.push([m, d]);

async function nomes(m, d) {
  const url = `https://www.vaticannews.va/pt/santo-do-dia/${String(m).padStart(2, "0")}/${String(d).padStart(2, "0")}.html`;
  for (let tentativa = 0; tentativa < 3; tentativa++) {
    const r = await fetch(url, { headers: { "User-Agent": "Mozilla/5.0 (compatible; Liturgia.br indice)" } });
    if (r.ok) {
      const doc = parseDocument(await r.text());
      return findAll((el) => el.name === "section" && temClasse(el, "section--isStatic"), doc.children)
        .map((s) => findOne((el) => el.name === "h2", s.children))
        .filter(Boolean)
        .map((h) => limpar(textContent(h)))
        .filter(Boolean);
    }
    await new Promise((ok) => setTimeout(ok, 1500));
  }
  throw new Error(`${url} falhou`);
}

const saida = {};
let i = 0;
async function trabalhador() {
  while (i < dias.length) {
    const [m, d] = dias[i++];
    const chave = `${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
    saida[chave] = await nomes(m, d);
    await new Promise((ok) => setTimeout(ok, 150));
  }
}
await Promise.all(Array.from({ length: 4 }, trabalhador));
const ordenado = Object.fromEntries(Object.entries(saida).sort(([a], [b]) => a.localeCompare(b)));
writeFileSync("src/data/santos-do-ano.json", JSON.stringify(ordenado, null, 0).replace(/\],"/g, '],\n"') + "\n");
const total = Object.values(ordenado).reduce((n, l) => n + l.length, 0);
console.log(`${Object.keys(ordenado).length} dias, ${total} nomes`);
