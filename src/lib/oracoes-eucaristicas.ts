// Catálogo das Orações Eucarísticas: índice (/oracao-eucaristica), navegação entre elas
// e gerador de conteúdo (scripts/migracao/liturgico.mjs). Sem imports, para o Node carregar.

export type OracaoEucaristica = {
  caminho: string;
  titulo: string;
  /** Nome curto usado no índice e na navegação. */
  rotulo: string;
  subtitulo?: string;
  grupo: "Ordinário" | "Reconciliação" | "Diversas Circunstâncias" | "Missas com Crianças";
  /** Página(s) do Missal Romano (3ª ed. típica, 1ª ed. brasileira, 2023). */
  pagina: string;
};

export const ORACOES_EUCARISTICAS: OracaoEucaristica[] = [
  { caminho: "/oracao-eucaristica-i", titulo: "Oração Eucarística I", rotulo: "Oração Eucarística I", subtitulo: "Cânon Romano", grupo: "Ordinário", pagina: "p. 523" },
  { caminho: "/oracao-eucaristica-ii", titulo: "Oração Eucarística II", rotulo: "Oração Eucarística II", subtitulo: "Tradição de Santo Hipólito", grupo: "Ordinário", pagina: "p. 536" },
  { caminho: "/oracao-eucaristica-iii", titulo: "Oração Eucarística III", rotulo: "Oração Eucarística III", subtitulo: "Domingos e festas", grupo: "Ordinário", pagina: "p. 545" },
  { caminho: "/oracao-eucaristica-iv", titulo: "Oração Eucarística IV", rotulo: "Oração Eucarística IV", subtitulo: "A história da salvação", grupo: "Ordinário", pagina: "pp. 554–563" },
  { caminho: "/oracao-eucaristica-v", titulo: "Oração Eucarística V", rotulo: "Oração Eucarística V", subtitulo: "Do Congresso de Manaus", grupo: "Ordinário", pagina: "p. 564" },
  { caminho: "/oracao-eucaristica-rec-i", titulo: "Oração Eucarística sobre a Reconciliação I", rotulo: "Reconciliação I", grupo: "Reconciliação", pagina: "p. 602" },
  { caminho: "/oracao-eucaristica-rec-ii", titulo: "Oração Eucarística sobre a Reconciliação II", rotulo: "Reconciliação II", grupo: "Reconciliação", pagina: "p. 608" },
  { caminho: "/oracao-eucaristica-div-i", titulo: "Oração Eucarística para Diversas Circunstâncias I", rotulo: "Diversas Circunstâncias I", subtitulo: "A Igreja a caminho da unidade", grupo: "Diversas Circunstâncias", pagina: "p. 614" },
  { caminho: "/oracao-eucaristica-div-ii", titulo: "Oração Eucarística para Diversas Circunstâncias II", rotulo: "Diversas Circunstâncias II", subtitulo: "Deus conduz sua Igreja no caminho da salvação", grupo: "Diversas Circunstâncias", pagina: "p. 620" },
  { caminho: "/oracao-eucaristica-div-iii", titulo: "Oração Eucarística para Diversas Circunstâncias III", rotulo: "Diversas Circunstâncias III", subtitulo: "Jesus, caminho para o Pai", grupo: "Diversas Circunstâncias", pagina: "p. 626" },
  { caminho: "/oracao-eucaristica-div-iv", titulo: "Oração Eucarística para Diversas Circunstâncias IV", rotulo: "Diversas Circunstâncias IV", subtitulo: "Jesus que passa fazendo o bem", grupo: "Diversas Circunstâncias", pagina: "p. 632" },
  { caminho: "/oracao-eucaristica-criancas", titulo: "Orações Eucarísticas para Missas com Crianças", rotulo: "Missas com Crianças (I, II e III)", subtitulo: "Três orações para Missas celebradas só com crianças", grupo: "Missas com Crianças", pagina: "a partir da p. 639" },
];

export const FONTE_MISSAL = "Missal Romano, tradução da 3ª edição típica (1ª edição, 2023)";

/** Anterior e seguinte (na ordem do Missal), para a navegação ao pé da página. */
export function vizinhas(caminho: string) {
  const i = ORACOES_EUCARISTICAS.findIndex((o) => o.caminho === caminho);
  return {
    anterior: i > 0 ? ORACOES_EUCARISTICAS[i - 1] : null,
    seguinte: i >= 0 && i < ORACOES_EUCARISTICAS.length - 1 ? ORACOES_EUCARISTICAS[i + 1] : null,
  };
}
