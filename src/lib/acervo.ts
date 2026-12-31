// Menu do acervo das páginas internas (mesma organização do menu da página inicial,
// definido em public/liturgia-home.js).
export type GrupoAcervo = { titulo: string; links: [rotulo: string, href: string][] };

export const ACERVO: GrupoAcervo[] = [
  {
    titulo: "Fundamentos",
    links: [
      ["Início", "/"],
      ["Publicações", "/publicacoes"],
      ["A Igreja Católica", "/igreja-catolica"],
      ["Os Sacramentos", "/sacramentos"],
      ["Os Santos", "/santo-do-dia"],
      ["O Ano Litúrgico", "/ano-liturgico"],
      ["Doutrina Social da Igreja", "/dsi"],
      ["Latim Litúrgico", "/latim"],
      ["Apologética", "/apologetica"],
    ],
  },
  {
    titulo: "A Santa Missa",
    links: [
      ["A Eucaristia", "/eucaristia"],
      ["Estrutura da Missa", "/santa-missa"],
      ["Missal Romano", "/missal-romano"],
      ["Livros Litúrgicos", "/livros-liturgicos"],
      ["Objetos Sagrados", "/objetos-liturgicos"],
      ["Vestes Litúrgicas", "/vestes"],
      ["Posições e Gestos", "/posicoes-liturgicas"],
      ["Símbolos", "/simbolos-liturgicos"],
    ],
  },
  {
    titulo: "Espiritualidade",
    links: [
      ["Bíblia", "/biblia"],
      ["Plano de Leitura", "/plano-de-leitura"],
      ["Liturgia Diária", "/liturgia"],
      ["Liturgia das Horas", "/liturgia-das-horas"],
      ["Ordinário das Horas", "/liturgia-das-horas/ordinario"],
      ["Guia de Confissão", "/confissao"],
      ["Lectio Divina", "/lectio-divina"],
      ["Orações", "/oracoes"],
      ["O Santo Rosário", "/rosario"],
      ["Novenas", "/novenas"],
      ["Coroa do Advento", "/coroa-do-advento"],
      ["Indulgências", "/indulgencias"],
      ["Via Sacra", "/via-sacra"],
      ["Lembretes de Oração", "/lembretes"],
    ],
  },
  {
    titulo: "Música",
    links: [
      ["Músicas para Missa", "/musicas-para-missa"],
      ["Música Sacra", "/musica-sacra"],
    ],
  },
  {
    titulo: "Comunidade",
    links: [
      ["Comunidade", "/comunidade"],
      ["Vela Virtual", "/vela-virtual"],
      ["Intenções da Missa", "/intencoes-da-missa"],
      ["Apoie o site", "/apoie"],
    ],
  },
  {
    titulo: "Governo da Igreja",
    links: [
      ["Ministério Petrino", "/ministerio-petrino"],
      ["O Conclave", "/conclave"],
      ["O Episcopado", "/episcopado"],
      ["A Igreja Local", "/igreja-local"],
      ["Papa Leão XIV", "/papa-leao-xiv"],
    ],
  },
];
