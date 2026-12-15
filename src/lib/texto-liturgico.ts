// Modelo de dados dos textos litúrgicos (Ordinário da Missa, Orações Eucarísticas).
//
// No Blogger esses textos eram HTML copiado do Word/PDF, com a função de cada trecho
// indicada só pela cor (vermelho = rubrica, negrito = assembleia). Aqui a função é explícita,
// e a apresentação fica a cargo de <TextoLiturgico>.
//
// Marcação dentro de `texto`:
//   [[N.]]    trecho em vermelho dentro de uma fala (N., ✠, indicações entre parênteses)
//   __texto__ destaque em itálico (termos citados numa rubrica, aclamações em grego/latim)
//   \n        quebra de verso

/** Quem diz o texto. As siglas seguem o Missal (CP, CC, 1C...) e a página de origem. */
export type Sigla = "CP" | "CC" | "CP ou CC" | "1C" | "2C" | "3C" | "4C" | "AS" | "T" | "℣" | "℟";

export type Bloco =
  /** Subtítulo dentro da seção (ex.: "Primeira fórmula", "Tempo do Advento"). */
  | { t: "titulo"; texto: string; id?: string }
  /** Instrução em vermelho. `n` é o número do parágrafo no Missal. */
  | { t: "rubrica"; texto: string; n?: string }
  /** Texto dito em voz alta. `povo` marca as partes da assembleia (em negrito). */
  | { t: "fala"; texto: string; sigla?: Sigla; povo?: boolean }
  /** Palavras da consagração. */
  | { t: "consagracao"; texto: string }
  /** Nota introdutória (não é rubrica do Missal, é explicação). */
  | { t: "nota"; texto: string }
  /** Separa variantes próprias de um tempo ou celebração. */
  | { t: "separador" };

export type SecaoLiturgica = {
  id: string;
  titulo: string;
  subtitulo?: string;
  /** Referência no Missal Romano. */
  fonte?: string;
  blocos: Bloco[];
};

export const SIGNIFICADO_DAS_SIGLAS: Record<string, string> = {
  CP: "Celebrante principal (presidente)",
  CC: "Concelebrantes",
  "CP ou CC": "Celebrante principal ou concelebrantes",
  "1C": "Primeiro concelebrante",
  "2C": "Segundo concelebrante",
  "3C": "Terceiro concelebrante",
  "4C": "Quarto concelebrante",
  AS: "Toda a assembleia",
  T: "Todos",
  "℣": "Versículo (quem preside ou o ministro)",
  "℟": "Resposta (assembleia)",
};

/** Siglas usadas numa lista de seções, na ordem da legenda. */
export function siglasUsadas(secoes: SecaoLiturgica[]): string[] {
  const usadas = new Set<string>();
  for (const s of secoes) for (const b of s.blocos) if (b.t === "fala" && b.sigla) usadas.add(b.sigla);
  return Object.keys(SIGNIFICADO_DAS_SIGLAS).filter((k) => usadas.has(k));
}
