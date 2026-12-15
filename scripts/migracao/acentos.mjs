// Restaura acentos em textos que foram digitados sem eles (ex.: a página de Símbolos).
// Usa como dicionário as palavras acentuadas de todas as outras páginas exportadas: uma
// palavra sem acento é trocada só quando (1) existe uma única grafia acentuada para ela no
// acervo e (2) a forma sem acento nunca aparece no acervo (assim "e", "esta", "a", "nos",
// "sao"... que existem dos dois jeitos não são tocados automaticamente).
import fs from "node:fs";
import path from "node:path";

const RAW = "content/blogger-raw";
const sem = (s) => s.normalize("NFD").replace(/[̀-ͯ]/g, "");
const PALAVRA = /[A-Za-zÀ-ÖØ-öø-ÿ]+/g;

export function dicionario(excluir = []) {
  const formas = new Map(); // sem acento (minúsculas) → Map(forma acentuada → contagem)
  const crus = new Set(); // formas sem acento que aparecem assim no acervo
  for (const f of fs.readdirSync(RAW)) {
    if (!f.endsWith(".html") || excluir.includes(f)) continue;
    const texto = fs.readFileSync(path.join(RAW, f), "utf8").replace(/<[^>]+>/g, " ");
    for (const p of texto.match(PALAVRA) || []) {
      const min = p.toLowerCase();
      const base = sem(min);
      if (base === min) crus.add(min);
      else {
        if (!formas.has(base)) formas.set(base, new Map());
        formas.get(base).set(min, (formas.get(base).get(min) || 0) + 1);
      }
    }
  }
  const mapa = new Map();
  for (const [base, m] of formas) {
    if (crus.has(base)) continue;
    const [melhor] = [...m.entries()].sort((a, b) => b[1] - a[1]);
    if (m.size === 1 || melhor[1] >= 3 * ([...m.values()].sort((a, b) => b - a)[1] || 0)) mapa.set(base, melhor[0]);
  }
  return mapa;
}

const casar = (orig, nova) =>
  orig === orig.toUpperCase() && orig.length > 1
    ? nova.toUpperCase()
    : orig[0] === orig[0].toUpperCase()
      ? nova[0].toUpperCase() + nova.slice(1)
      : nova;

export function acentuar(texto, mapa, extra = {}) {
  return texto.replace(PALAVRA, (p) => {
    const min = p.toLowerCase();
    if (extra[min] !== undefined) return casar(p, extra[min]);
    if (sem(min) !== min) return p; // já tem acento
    const n = mapa.get(min);
    return n ? casar(p, n) : p;
  });
}
