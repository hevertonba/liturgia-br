// Gera src/app/(conteudo)/confissao/exame.ts com as perguntas do exame de consciência da
// página do Blogger (blocos .mandamento-grupo com data-publico). O guia em si é o componente
// GuiaConfissao.tsx, escrito à mão.
import fs from "node:fs";
import { parseDocument } from "htmlparser2";
import { textContent, findAll } from "domutils";

const html = fs.readFileSync("content/blogger-raw/confissao.html", "utf8");
const doc = parseDocument(html, { decodeEntities: true });
const cls = (el, c) => (el.attribs?.class || "").split(/\s+/).includes(c);
const limpo = (s) => s.replace(/\s+/g, " ").trim().replace(/"([^"]*)"/g, "“$1”");

const grupos = findAll((el) => cls(el, "mandamento-grupo"), doc.children).map((g) => ({
  titulo: limpo(textContent(findAll((el) => cls(el, "mandamento-titulo"), [g])[0])),
  publico: g.attribs["data-publico"].split(/\s+/),
  itens: findAll((el) => cls(el, "check-item"), [g]).map((l) => limpo(textContent(l))),
}));

const out = `// Gerado por scripts/migracao/confissao.mjs a partir de liturgia-br.blogspot.com/p/confissao.html.
export type Perfil = "solteiro" | "casado" | "jovem";
export type GrupoExame = { titulo: string; publico: ("todos" | Perfil)[]; itens: string[] };

export const EXAME: GrupoExame[] = ${JSON.stringify(grupos, null, 2)};
`;
fs.writeFileSync("src/app/(conteudo)/confissao/exame.ts", out);
console.log(grupos.map((g) => `${g.titulo} [${g.publico}] ${g.itens.length}`).join("\n"));
