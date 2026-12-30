// Músicas para Missa: tipos e listas fixas, compartilhados pelo servidor e pelo navegador.

export type Musica = {
  id: string;
  titulo: string;
  autor: string;
  subautor: string;
  parte: string;
  tempo: string;
  descricao: string;
  letra: string;
  cifra: string;
  cifraMelodica: string;
  youtube: string;
  parteFixa: boolean;
  solenidade: boolean;
  memoria: boolean;
  antifona: boolean;
  /** Página de onde a música foi indicada, quando a letra não está aqui. */
  fonte: string;
};

export type GrupoDaAgenda = { chave: string; nome: string; ids: string[]; especial?: boolean };
/**
 * Uma celebração da agenda. O mesmo dia pode ter mais de uma (ex.: memória de manhã e vigília à noite):
 * o id é a data, com "_2", "_3"… a partir da segunda.
 */
export type Agenda = {
  id: string;
  /** Quando é celebrada, se o dia tem mais de uma: "Manhã", "Tarde ou noite". */
  momento: string;
  /** Dia cuja liturgia é usada, quando não é o próprio (vigílias e missas vespertinas). */
  liturgiaDe: string;
  data: string; titulo: string; tempo: string; ciclo: string; descricao: string; leituras: string; grupos: GrupoDaAgenda[] };

export const PARTES = [
  "Entrada", "Ato Penitencial", "Senhor, tende piedade", "Glória", "Salmo Responsorial", "Aclamação ao Evangelho", "Ofertório", "Santo",
  "Aclamação Memorial", "Amém", "Pai Nosso", "Cordeiro de Deus", "Comunhão", "Pós-Comunhão", "Final / Envio", "Antífona de Entrada",
  "Antífona da Comunhão", "Antífona de Ofertório", "Outras Antífonas", "Outro",
];
export const TEMPOS = [
  "Comum", "Advento", "Natal", "Quaresma", "Tríduo Pascal", "Páscoa", "Pentecostes", "Tempo Pascal", "Nossa Senhora", "Santos", "Finados", "Outra ocasião",
];
/** Partes que a agenda de cada Missa pode preencher, na ordem da celebração. */
export const PARTES_DA_AGENDA = [
  "Antífona de Entrada", "Entrada", "Ato Penitencial", "Glória", "Salmo Responsorial", "Aclamação ao Evangelho", "Ofertório", "Santo",
  "Aclamação Memorial", "Amém", "Pai Nosso", "Cordeiro de Deus", "Comunhão", "Antífona da Comunhão", "Pós-Comunhão", "Final / Envio", "Outras Antífonas",
];
/** Ordem das partes ao agrupar o catálogo e o repertório. */
export const ORDEM = [
  "Antífona de Entrada", "Entrada", "Ato Penitencial", "Senhor, tende piedade", "Glória", "Salmo Responsorial", "Aclamação ao Evangelho",
  "Antífona de Ofertório", "Ofertório", "Santo", "Aclamação Memorial", "Amém", "Pai Nosso", "Cordeiro de Deus", "Comunhão",
  "Antífona da Comunhão", "Pós-Comunhão", "Final / Envio", "Outras Antífonas", "Outro",
];
export const posicao = (parte: string) => {
  const i = ORDEM.indexOf(parte);
  return i < 0 ? 99 : i;
};

export type Filtros = { q: string; parte: string; tempo: string; marca: "" | "solenidade" | "memoria" | "antifona"; video: "" | "sim" | "nao"; favoritos: "" | "sim" };
export const SEM_FILTROS: Filtros = { q: "", parte: "", tempo: "", marca: "", video: "", favoritos: "" };

export const ATALHOS: { rotulo: string; itens: { t: string; f: Partial<Filtros> }[] }[] = [
  {
    rotulo: "Partes fixas",
    itens: ["Ato Penitencial", "Glória", "Santo", "Aclamação Memorial", "Amém", "Pai Nosso", "Cordeiro de Deus"].map((p) => ({ t: p, f: { parte: p } })),
  },
  {
    rotulo: "Tempos litúrgicos",
    itens: [
      ["Tempo Comum", "Comum"], ["Advento", "Advento"], ["Natal", "Natal"], ["Quaresma", "Quaresma"], ["Tríduo Pascal", "Tríduo Pascal"],
      ["Páscoa", "Páscoa"], ["Tempo Pascal", "Tempo Pascal"], ["Pentecostes", "Pentecostes"],
    ].map(([t, s]) => ({ t, f: { tempo: s } })),
  },
  {
    rotulo: "Solenidades e festas",
    itens: [
      { t: "Solenidades", f: { marca: "solenidade" } },
      { t: "Memórias", f: { marca: "memoria" } },
      { t: "Antífonas", f: { marca: "antifona" } },
      { t: "Nossa Senhora", f: { tempo: "Nossa Senhora" } },
      { t: "Santos", f: { tempo: "Santos" } },
      { t: "Finados", f: { tempo: "Finados" } },
      { t: "Outras ocasiões", f: { tempo: "Outra ocasião" } },
    ],
  },
];
export const NOME_DA_MARCA = { solenidade: "Solenidades", memoria: "Memórias", antifona: "Antífonas" } as const;

/** Cor litúrgica de cada tempo, para pintar a agenda quando a API do dia não responde. */
export const COR_DO_TEMPO: Record<string, string> = {
  Comum: "verde", Advento: "roxo", Natal: "branco", Quaresma: "roxo", "Tríduo Pascal": "vermelho", Páscoa: "branco", Pentecostes: "vermelho",
  "Tempo Pascal": "branco", "Nossa Senhora": "azul", Santos: "branco", Finados: "roxo", "Outra ocasião": "verde",
};

export const idDoYoutube = (url: string) => /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([\w-]{11})/.exec(url)?.[1] ?? "";

/** Mesma chave que o Blogger usava para guardar os cantos de cada parte na agenda. */
export const chaveDaParte = (v: string) =>
  v.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, "");

/* Transposição de cifras (igual à do original): só mexe nas linhas que contêm apenas acordes. */
const SUSTENIDOS = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];
const BEMOIS = ["C", "Db", "D", "Eb", "E", "F", "Gb", "G", "Ab", "A", "Bb", "B"];
// Aceita também as grafias brasileiras: D7M(9), Bm7(b5), D°, Eº, A7+.
const ACORDE = /^([A-G][#b]?)((?:maj|min|dim|aug|sus|add|[mM°º+\-]|[#b]?\d+|\([^)\s]*\))*)(?:\/([A-G][#b]?))?$/;
function nota(n: string, s: number) {
  let i = SUSTENIDOS.indexOf(n);
  if (i < 0) i = BEMOIS.indexOf(n);
  if (i < 0) return n;
  return (n.includes("b") ? BEMOIS : SUSTENIDOS)[(((i + s) % 12) + 12) % 12];
}
/** Separa o acorde dos parênteses de um trecho instrumental: "(A" ou "D7M(9))". */
function lerAcorde(k: string) {
  for (const [antes, depois] of [["", ""], ["(", ""], ["", ")"], ["(", ")"]]) {
    if (!k.startsWith(antes) || !k.endsWith(depois)) continue;
    const m = ACORDE.exec(k.slice(antes.length, k.length - depois.length));
    if (m) return { antes, depois, raiz: m[1], tipo: m[2], baixo: m[3] };
  }
  return null;
}
/** Rótulo no começo da linha: "[Intro]", "Tom:". */
const ROTULO = /^\s*(?:\[[^\]]*\]|[\p{L}\d]+:)\s*/u;
/** Linha só com acordes (com ou sem rótulo, barras de compasso e parênteses), sem letra. */
export function ehLinhaDeAcordes(linha: string) {
  const partes = linha.replace(ROTULO, "").trim().split(/\s+/).filter(Boolean);
  return partes.some((k) => lerAcorde(k)) && partes.every((k) => lerAcorde(k) || /^[|\-x%.()]+$/.test(k));
}
export function transpor(texto: string, s: number) {
  if (!s) return texto;
  return texto
    .split("\n")
    .map((linha) => {
      if (!ehLinhaDeAcordes(linha)) return linha;
      // Cada acorde fica na mesma coluna: se o nome cresce (C → C#), o espaço seguinte encolhe.
      let sobra = 0;
      const rotulo = ROTULO.exec(linha)?.[0] ?? "";
      return rotulo + linha.slice(rotulo.length).replace(/(\S+)(\s*)/g, (_, k: string, espaco: string) => {
        const m = lerAcorde(k);
        const novo = m ? m.antes + nota(m.raiz, s) + m.tipo + (m.baixo ? "/" + nota(m.baixo, s) : "") + m.depois : k;
        if (!espaco) return novo;
        const livre = espaco.length + k.length - novo.length - sobra;
        sobra = Math.max(0, 1 - livre);
        return novo + " ".repeat(Math.max(1, livre));
      });
    })
    .join("\n");
}

/* ---------- administração ---------- */
export const SITUACOES = { active: "Ativa", draft: "Rascunho", review: "Em revisão", archived: "Arquivada" } as const;
export type Situacao = keyof typeof SITUACOES;

/** Música como o painel a edita (inclui rascunhos e a cifra mesmo quando oculta ao público). */
export type MusicaCompleta = Omit<Musica, "cifra" | "cifraMelodica"> & {
  cifra: string;
  cifraMelodica: string;
  mostrarCifra: boolean;
  situacao: Situacao;
  atualizada: number;
};
export type AgendaCompleta = {
  id: string;
  momento: string;
  liturgiaDe: string;
  data: string;
  titulo: string;
  tempo: string;
  ciclo: string;
  descricao: string;
  leituras: string;
  cantos: Record<string, string[]>;
  especial: { nome: string; cantos: string[] } | null;
  ordem: string[];
};

/** Resumo devolvido pela importação (na prévia e depois de gravar). */
export type ResumoDaImportacao = {
  novas: number;
  existentes: string[];
  problemas: string[];
  agendasNovas: string[];
  agendasMantidas: string[];
};

export const LIMITES_MUSICA = { titulo: 200, autor: 120, subautor: 120, descricao: 2000, letra: 20000, cifra: 20000 } as const;
/** Chave de uma celebração no banco: a data, ou a data com "_2" a "_9". */
export const CHAVE_DA_AGENDA = /^\d{4}-\d{2}-\d{2}(_[2-9])?$/;
export const ORDEM_PADRAO = [...PARTES_DA_AGENDA.map(chaveDaParte), "_especial"];
