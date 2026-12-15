import { semAcento } from "@/lib/texto";

// Os 73 livros na ordem do arquivo da Bíblia Ave Maria (o mesmo JSON que a página do Blogger
// lia), com nome de exibição e abreviações para a busca por referência ("Jo 3,16", "1Cor 13").
export const LIVROS: { nome: string; sigla: string; outras?: string[] }[] = [
  { nome: "Gênesis", sigla: "Gn", outras: ["gen"] },
  { nome: "Êxodo", sigla: "Ex" },
  { nome: "Levítico", sigla: "Lv" },
  { nome: "Números", sigla: "Nm" },
  { nome: "Deuteronômio", sigla: "Dt" },
  { nome: "Josué", sigla: "Js" },
  { nome: "Juízes", sigla: "Jz" },
  { nome: "Rute", sigla: "Rt" },
  { nome: "1 Samuel", sigla: "1Sm" },
  { nome: "2 Samuel", sigla: "2Sm" },
  { nome: "1 Reis", sigla: "1Rs" },
  { nome: "2 Reis", sigla: "2Rs" },
  { nome: "1 Crônicas", sigla: "1Cr" },
  { nome: "2 Crônicas", sigla: "2Cr" },
  { nome: "Esdras", sigla: "Esd" },
  { nome: "Neemias", sigla: "Ne" },
  { nome: "Tobias", sigla: "Tb" },
  { nome: "Judite", sigla: "Jt", outras: ["jdt"] },
  { nome: "Ester", sigla: "Est" },
  { nome: "Jó", sigla: "Jó", outras: ["job"] },
  { nome: "Salmos", sigla: "Sl", outras: ["sal", "salmo"] },
  { nome: "1 Macabeus", sigla: "1Mc" },
  { nome: "2 Macabeus", sigla: "2Mc" },
  { nome: "Provérbios", sigla: "Pr", outras: ["prov"] },
  { nome: "Eclesiastes", sigla: "Ecl", outras: ["coelet"] },
  { nome: "Cântico dos Cânticos", sigla: "Ct", outras: ["cantico", "canticos"] },
  { nome: "Sabedoria", sigla: "Sb" },
  { nome: "Eclesiástico", sigla: "Eclo", outras: ["sir", "sirac"] },
  { nome: "Isaías", sigla: "Is" },
  { nome: "Jeremias", sigla: "Jr" },
  { nome: "Lamentações", sigla: "Lm" },
  { nome: "Baruc", sigla: "Br" },
  { nome: "Ezequiel", sigla: "Ez" },
  { nome: "Daniel", sigla: "Dn" },
  { nome: "Oseias", sigla: "Os" },
  { nome: "Joel", sigla: "Jl" },
  { nome: "Amós", sigla: "Am" },
  { nome: "Abdias", sigla: "Ab" },
  { nome: "Jonas", sigla: "Jn" },
  { nome: "Miqueias", sigla: "Mq" },
  { nome: "Naum", sigla: "Na" },
  { nome: "Habacuc", sigla: "Hab" },
  { nome: "Sofonias", sigla: "Sf" },
  { nome: "Ageu", sigla: "Ag" },
  { nome: "Zacarias", sigla: "Zc" },
  { nome: "Malaquias", sigla: "Ml" },
  { nome: "Mateus", sigla: "Mt", outras: ["sao mateus"] },
  { nome: "Marcos", sigla: "Mc", outras: ["sao marcos"] },
  { nome: "Lucas", sigla: "Lc", outras: ["sao lucas"] },
  { nome: "João", sigla: "Jo", outras: ["sao joao"] },
  { nome: "Atos dos Apóstolos", sigla: "At", outras: ["atos"] },
  { nome: "Romanos", sigla: "Rm" },
  { nome: "1 Coríntios", sigla: "1Cor" },
  { nome: "2 Coríntios", sigla: "2Cor" },
  { nome: "Gálatas", sigla: "Gl" },
  { nome: "Efésios", sigla: "Ef" },
  { nome: "Filipenses", sigla: "Fl", outras: ["fp"] },
  { nome: "Colossenses", sigla: "Cl" },
  { nome: "1 Tessalonicenses", sigla: "1Ts" },
  { nome: "2 Tessalonicenses", sigla: "2Ts" },
  { nome: "1 Timóteo", sigla: "1Tm" },
  { nome: "2 Timóteo", sigla: "2Tm" },
  { nome: "Tito", sigla: "Tt" },
  { nome: "Filêmon", sigla: "Fm" },
  { nome: "Hebreus", sigla: "Hb" },
  { nome: "Tiago", sigla: "Tg", outras: ["sao tiago"] },
  { nome: "1 Pedro", sigla: "1Pd", outras: ["1 sao pedro"] },
  { nome: "2 Pedro", sigla: "2Pd", outras: ["2 sao pedro"] },
  { nome: "1 João", sigla: "1Jo", outras: ["1 sao joao"] },
  { nome: "2 João", sigla: "2Jo", outras: ["2 sao joao"] },
  { nome: "3 João", sigla: "3Jo", outras: ["3 sao joao"] },
  { nome: "Judas", sigla: "Jd", outras: ["sao judas"] },
  { nome: "Apocalipse", sigla: "Ap" },
];
export const AT = 46; // os 46 primeiros são do Antigo Testamento

/** Chave de comparação: sem acentos, sem espaços nem pontos, "I/II/III" iniciais viram 1/2/3. */
export function chaveDoLivro(s: string): string {
  return semAcento(s.trim())
    .replace(/^(iii|ii|i)(?=[\s.])\.?\s*/, (_, r: string) => String(r.length))
    .replace(/[\s.]/g, "");
}

const MAPA = new Map<string, number>();
LIVROS.forEach((l, i) => {
  for (const k of [l.nome, l.sigla, ...(l.outras ?? [])]) {
    const c = chaveDoLivro(k);
    // "Jo" é João; Jó só com acento (tratado em acharLivro) ou "job".
    if (c === "jo" && l.nome === "Jó") continue;
    if (!MAPA.has(c)) MAPA.set(c, i);
  }
});

/** Índice do livro a partir de nome, sigla ou começo do nome ("Jo", "joão", "1 Cor", "apoc"). */
export function acharLivro(consulta: string): number {
  if (consulta.trim().toLowerCase() === "jó") return LIVROS.findIndex((l) => l.nome === "Jó");
  const c = chaveDoLivro(consulta);
  if (!c) return -1;
  const exato = MAPA.get(c);
  if (exato !== undefined) return exato;
  if (c.length < 3) return -1;
  return LIVROS.findIndex((l) => chaveDoLivro(l.nome).startsWith(c));
}

export type Referencia = { livro: number; capitulo: number; inicio: number | null; fim: number | null };

/** "João 3,16", "Jo 3:16-18", "1 Cor 13", "Sl 23.1" → referência; null se não for uma. */
export function lerReferencia(texto: string): Referencia | null {
  const m = texto
    .trim()
    .replace(/[–—]/g, "-")
    .replace(/\s+/g, " ")
    .match(/^(.+?)\s*(\d+)(?:\s*[:.,]\s*(\d+)(?:\s*-\s*(\d+))?)?$/);
  if (!m) return null;
  const livro = acharLivro(m[1]);
  if (livro < 0) return null;
  return { livro, capitulo: Number(m[2]), inicio: m[3] ? Number(m[3]) : null, fim: m[4] ? Number(m[4]) : m[3] ? Number(m[3]) : null };
}
