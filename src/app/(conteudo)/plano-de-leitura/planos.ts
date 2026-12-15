import { LIVROS } from "../biblia/livros";

// Planos de leitura da Bíblia (tradução Ave Maria, 73 livros, 1.334 capítulos).
// Número de capítulos de cada livro, na ordem de LIVROS (contado do mesmo arquivo que /biblia lê).
export const CAPITULOS = [
  50, 40, 27, 36, 34, 24, 21, 4, 31, 24, 22, 25, 29, 36, 10, 13, 14, 16, 16, 42, 150, 16, 15, 31, 12, 8, 19, 51, 66, 52, 5, 6, 48, 14, 14, 4, 9, 1, 4,
  7, 3, 3, 3, 2, 14, 3, 28, 16, 24, 21, 28, 16, 16, 13, 6, 6, 4, 4, 5, 3, 6, 4, 3, 1, 13, 5, 5, 3, 5, 1, 1, 1, 22,
];
const SALMOS = 20, MATEUS = 46, MARCOS = 47, LUCAS = 48, JOAO = 49, ATOS = 50, PROVERBIOS = 23;

export type Capitulo = { livro: number; capitulo: number };
/** Um trecho contínuo de um livro: "Gn 1–3". */
export type Trecho = { livro: number; de: number; ate: number };
export type DiaDoPlano = Trecho[];
export type Plano = { id: string; nome: string; resumo: string; dias: number; montar: () => DiaDoPlano[] };

const capitulosDe = (livros: number[]): Capitulo[] => livros.flatMap((livro) => Array.from({ length: CAPITULOS[livro] }, (_, i) => ({ livro, capitulo: i + 1 })));

/** Reparte capítulos em `dias` partes quase iguais, sem mudar a ordem. */
function repartir(caps: Capitulo[], dias: number): Capitulo[][] {
  const partes: Capitulo[][] = [];
  for (let d = 0; d < dias; d++) partes.push(caps.slice(Math.round((d * caps.length) / dias), Math.round(((d + 1) * caps.length) / dias)));
  return partes;
}
/** Junta capítulos seguidos do mesmo livro em trechos. */
function emTrechos(caps: Capitulo[]): Trecho[] {
  const t: Trecho[] = [];
  for (const c of caps) {
    const u = t.at(-1);
    if (u && u.livro === c.livro && u.ate === c.capitulo - 1) u.ate = c.capitulo;
    else t.push({ livro: c.livro, de: c.capitulo, ate: c.capitulo });
  }
  return t;
}
/** Vários "trilhos" lidos em paralelo (ex.: AT + Salmos + NT), cada um repartido pelos dias. */
function emTrilhos(trilhos: Capitulo[][], dias: number): DiaDoPlano[] {
  const repartidos = trilhos.map((t) => repartir(t, dias));
  return Array.from({ length: dias }, (_, d) => repartidos.flatMap((r) => emTrechos(r[d])));
}

const AT = Array.from({ length: 46 }, (_, i) => i);
const NT = Array.from({ length: 27 }, (_, i) => 46 + i);

export const PLANOS: Plano[] = [
  {
    id: "biblia-um-ano",
    nome: "Bíblia em um ano",
    resumo: "Os 73 livros em 365 dias: todo dia um trecho do Antigo Testamento, do Novo Testamento e, em dias alternados, Salmos ou Provérbios. Cerca de 15 minutos por dia.",
    dias: 365,
    montar: () =>
      emTrilhos(
        [capitulosDe(AT.filter((l) => l !== SALMOS && l !== PROVERBIOS)), capitulosDe([SALMOS, PROVERBIOS]), capitulosDe(NT)],
        365,
      ),
  },
  {
    id: "evangelhos-90-dias",
    nome: "Evangelhos em 90 dias",
    resumo: "Mateus, Marcos, Lucas e João, um capítulo por dia, terminando com a Ascensão e Pentecostes nos Atos dos Apóstolos. Cerca de 5 minutos por dia.",
    dias: 90,
    montar: () => repartir([...capitulosDe([MATEUS, MARCOS, LUCAS, JOAO]), { livro: ATOS, capitulo: 1 }, { livro: ATOS, capitulo: 2 }], 90).map(emTrechos),
  },
  {
    id: "salmos-30-dias",
    nome: "Salmos em 30 dias",
    resumo: "Os 150 salmos, cinco por dia: um mês rezando com a oração de Israel e da Igreja.",
    dias: 30,
    montar: () => repartir(capitulosDe([SALMOS]), 30).map(emTrechos),
  },
];

export const nomeDoTrecho = (t: Trecho) => `${LIVROS[t.livro].nome} ${t.de}${t.ate !== t.de ? `–${t.ate}` : ""}`;
export const linkDoTrecho = (t: Trecho) => `/biblia?livro=${encodeURIComponent(LIVROS[t.livro].sigla)}&capitulo=${t.de}`;
