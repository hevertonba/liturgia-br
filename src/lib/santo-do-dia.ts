import { cacheLife } from "next/cache";
import { parseDocument } from "htmlparser2";
import { findAll, findOne, getAttributeValue, textContent } from "domutils";
import type { Element } from "domhandler";

// Santos do dia segundo o Vatican News. No Blogger, a página embutia uma ponte em Google Apps
// Script que montava um HTML num iframe; aqui o servidor do site lê a página oficial, extrai só
// texto (nome, resumo, imagem, link) e guarda o resultado em cache por um dia.

const ORIGEM = "https://www.vaticannews.va";

export type Santo = { nome: string; resumo: string[]; imagem: string | null; link: string | null };
export type SantosDoDia = { santos: Santo[]; fonte: string };

const limpar = (s: string) => s.replace(/ /g, " ").replace(/\s+/g, " ").trim();
const temClasse = (el: Element, c: string) => (getAttributeValue(el, "class") ?? "").split(/\s+/).includes(c);

export function enderecoOficial(mes: number, dia: number) {
  return `${ORIGEM}/pt/santo-do-dia/${String(mes).padStart(2, "0")}/${String(dia).padStart(2, "0")}.html`;
}

export async function buscarSantos(mes: number, dia: number): Promise<SantosDoDia> {
  "use cache";
  cacheLife("days");
  const fonte = enderecoOficial(mes, dia);
  const resposta = await fetch(fonte, { headers: { "User-Agent": "Mozilla/5.0 (compatible; Liturgia.br)" } });
  if (!resposta.ok) throw new Error(`Vatican News respondeu ${resposta.status}`);
  const doc = parseDocument(await resposta.text());
  const secoes = findAll((el) => el.name === "section" && temClasse(el, "section--isStatic"), doc.children);
  const santos = secoes.flatMap((secao): Santo[] => {
    const titulo = findOne((el) => el.name === "h2", secao.children);
    const conteudo = findOne((el) => temClasse(el, "section__content"), secao.children);
    if (!titulo) return [];
    const nome = limpar(textContent(titulo));
    // Alguns santos vêm só com o nome, sem resumo nem imagem.
    if (!conteudo) return nome ? [{ nome, resumo: [], imagem: null, link: null }] : [];
    const resumo = findAll((el) => el.name === "p", conteudo.children)
      .map((p) => limpar(textContent(p)))
      .filter(Boolean);
    const img = findOne((el) => el.name === "img", conteudo.children);
    const original = img ? (getAttributeValue(img, "data-original") ?? getAttributeValue(img, "src")) : null;
    // A miniatura oficial vem em 250×141; a mesma imagem existe em 750×422.
    const imagem =
      original && original.startsWith("/content/dam/") ? ORIGEM + original.replace(/cq5dam\.thumbnail\.cropped\.\d+\.\d+\.jpeg$/, "cq5dam.thumbnail.cropped.750.422.jpeg") : null;
    const leia = findOne((el) => el.name === "a" && temClasse(el, "saintReadMore"), conteudo.children);
    const href = leia ? getAttributeValue(leia, "href") : null;
    return nome ? [{ nome, resumo, imagem, link: href?.startsWith("/pt/") ? ORIGEM + href : null }] : [];
  });
  return { santos, fonte };
}
