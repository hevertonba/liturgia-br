// Mostra o esqueleto de uma página exportada (tags com classe/id/onclick), para planejar a conversão.
// Uso: node scripts/migracao/esqueleto.mjs <slug> [profundidade]
import { readFileSync } from "node:fs";
import { parseDocument } from "htmlparser2";
const [slug, prof = "6"] = process.argv.slice(2);
const doc = parseDocument(readFileSync(`content/blogger-raw/${slug}.html`, "utf8"));
const visto = new Map();
function andar(n, d, caminho) {
  for (const c of n.children || []) {
    if (c.type !== "tag" || ["script", "style", "br", "b", "strong", "em", "span", "p", "li", "a", "i", "small"].includes(c.name) && !c.attribs.onclick && !c.attribs.id) continue;
    const rot = `${c.name}${c.attribs.id ? "#" + c.attribs.id : ""}${c.attribs.class ? "." + c.attribs.class.trim().split(/\s+/).join(".") : ""}${c.attribs.onclick ? ` [${c.attribs.onclick.slice(0, 40)}]` : ""}`;
    const chave = caminho + ">" + rot.replace(/#[^.\s[]+/, "#…");
    const k = visto.get(chave) || 0;
    visto.set(chave, k + 1);
    if (k < 2) {
      const txt = (c.children || []).filter((x) => x.type === "text").map((x) => x.data.trim()).join(" ").slice(0, 40);
      console.log("  ".repeat(d) + rot + (txt ? `  “${txt}”` : ""));
    } else if (k === 2) console.log("  ".repeat(d) + "…");
    if (d < +prof && k < 2) andar(c, d + 1, chave);
  }
}
andar(doc, 0, "");
