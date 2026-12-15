// Gerado por scripts/migracao/confissao.mjs a partir de liturgia-br.blogspot.com/p/confissao.html.
export type Perfil = "solteiro" | "casado" | "jovem";
export type GrupoExame = { titulo: string; publico: ("todos" | Perfil)[]; itens: string[] };

export const EXAME: GrupoExame[] = [
  {
    "titulo": "I, II e III. Relação com Deus e Sua Igreja",
    "publico": [
      "todos"
    ],
    "itens": [
      "Duvidei voluntariamente de dogmas da Fé Católica.",
      "Participei de cultos de outras religiões, espiritismo, umbanda ou maçonaria.",
      "Consultei horóscopos, tarô, búzios ou fiz simpatias.",
      "Comunguei estando em estado de pecado mortal.",
      "Ocultei propositalmente um pecado grave em confissões passadas.",
      "Pronunciei o nome de Deus ou de Santos em vão, com raiva ou desrespeito.",
      "Faltei à Santa Missa aos domingos ou dias de preceito por negligência ou preguiça."
    ]
  },
  {
    "titulo": "IV e V. Relação com o Próximo e a Vida",
    "publico": [
      "todos"
    ],
    "itens": [
      "Faltei com respeito, desobedeci ou abandonei meus pais na velhice/doença.",
      "Nutri ódio, desejo de vingança ou me recusei a perdoar alguém.",
      "Agredi alguém fisicamente ou com palavras graves.",
      "Pratiquei, financiei ou aconselhei o aborto.",
      "Usei drogas ilícitas ou me embriaguei a ponto de perder a razão."
    ]
  },
  {
    "titulo": "VI e IX. A Castidade (Solteiros)",
    "publico": [
      "solteiro",
      "jovem"
    ],
    "itens": [
      "Consumi material pornográfico (fotos, vídeos, textos).",
      "Pratiquei a masturbação.",
      "Tive relações sexuais (fornicação) ou carícias impuras com outra pessoa.",
      "Fui ocasião de pecado para outros (roupas indecentes, conversas maliciosas)."
    ]
  },
  {
    "titulo": "VI e IX. A Castidade e o Matrimônio",
    "publico": [
      "casado"
    ],
    "itens": [
      "Fui infiel ao meu cônjuge (traição física ou online/flertes).",
      "Usei métodos contraceptivos artificiais (pílula, preservativo, DIU, esterilização).",
      "Neguei o débito conjugal sem motivo justo ou busquei a relação apenas por egoísmo.",
      "Consumi material pornográfico ou pratiquei masturbação.",
      "Faltei com paciência, amor e cuidado para com meu cônjuge e filhos."
    ]
  },
  {
    "titulo": "VII, VIII e X. Verdade, Justiça e Cobiça",
    "publico": [
      "todos"
    ],
    "itens": [
      "Roubei, furtei, ou aceitei bens roubados. Não restituí o que devia.",
      "Menti gravemente, causando prejuízo à reputação de alguém (calúnia).",
      "Fiz fofocas ou revelei defeitos ocultos dos outros sem necessidade (detração).",
      "Fui movido pela inveja do sucesso ou dos bens alheios.",
      "Fui ganancioso, apegado ao dinheiro e neguei ajuda aos necessitados ou à Igreja (Dízimo)."
    ]
  }
];
