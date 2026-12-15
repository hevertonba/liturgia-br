import { batismoDoSenhor, dia, diasEntre, inicioDoAdvento, somarDias } from "@/lib/calendario-liturgico";

// Coroa do Advento: uma vela acesa a cada domingo (roxo, roxo, rosa no Gaudete, roxo);
// na véspera do Natal as quatro ardem juntas, e no Natal acende-se a vela branca do centro,
// que fica acesa até o Batismo do Senhor.

export type CorDaVela = "roxo" | "rosa";
export type Vela = { cor: CorDaVela; nome: string; tema: string; sinal: string; oracao: string };

export const VELAS: Vela[] = [
  {
    cor: "roxo",
    nome: "Vela da Esperança",
    tema: "Os profetas anunciam a vinda do Salvador.",
    sinal: "Recorda os profetas, que mantiveram acesa a esperança do povo de Deus.",
    oracao:
      "Senhor Jesus, acendemos esta primeira vela no início do Advento. Desperta em nós a esperança dos profetas, que esperaram a tua vinda sem desanimar. Que esta luz nos lembre que tu vens, e que nenhuma escuridão é maior que o teu amor. Vem, Senhor Jesus!",
  },
  {
    cor: "roxo",
    nome: "Vela da Paz",
    tema: "João Batista prepara o caminho do Senhor.",
    sinal: "Recorda Belém e o chamado de João Batista à conversão.",
    oracao:
      "Senhor Jesus, com esta segunda vela queremos preparar o teu caminho. Endireita o que está torto em nosso coração, aplaina o orgulho e enche os vales do desânimo. Dá-nos a tua paz, para que sejamos construtores de paz em nossa casa e em nosso mundo. Vem, Senhor Jesus!",
  },
  {
    cor: "rosa",
    nome: "Vela da Alegria",
    tema: "Domingo Gaudete: alegrai-vos, o Senhor está perto.",
    sinal: "A vela rosa marca o Domingo Gaudete: a espera já se enche de alegria.",
    oracao:
      "Senhor Jesus, acendemos a vela rosa porque a tua vinda está próxima. Como os pastores de Belém, queremos nos alegrar com a boa notícia. Afasta de nós a tristeza que fecha o coração e faze de nós mensageiros da tua alegria para quem sofre. Vem, Senhor Jesus!",
  },
  {
    cor: "roxo",
    nome: "Vela do Amor",
    tema: "Maria acolhe o Verbo que se fez carne.",
    sinal: "Recorda Maria e os anjos, que anunciam o amor de Deus feito criança.",
    oracao:
      "Senhor Jesus, com esta quarta vela a coroa está completa. Com Maria, que te esperou com amor inefável, queremos abrir a porta da nossa vida. Que o teu amor nasça em nós, em nossa família e em todos os que esperam um sinal de Deus. Vem, Senhor Jesus!",
  },
];

export const VELA_DE_NATAL = {
  nome: "Vela de Cristo",
  tema: "O Verbo se fez carne e habitou entre nós.",
  oracao:
    "Senhor Jesus, luz do mundo, hoje acendemos a vela branca: tu nasceste para nós! Glória a Deus nas alturas e paz na terra aos que ele ama. Que a tua luz brilhe em nossa casa, ilumine os que estão sozinhos e aqueça os corações frios. Nós te adoramos, Menino Deus. Amém.",
};

export const VESPERA = {
  tema: "Noite santa: a espera chega ao fim.",
  oracao:
    "Senhor Jesus, as quatro velas estão acesas e a noite santa se aproxima. Como Maria e José a caminho de Belém, queremos encontrar lugar para ti. Prepara o nosso coração como uma manjedoura simples, onde possas nascer nesta noite. Vem, Senhor Jesus!",
};

export type Fase = "advento" | "vespera" | "natal" | "fora";
export type EstadoDaCoroa = {
  fase: Fase;
  /** Quantas velas do Advento estão acesas (0 a 4). */
  acesas: number;
  /** Os quatro domingos do Advento corrente (ou do próximo, fora do tempo). */
  domingos: Date[];
  /** Fim do Tempo do Natal (Batismo do Senhor), quando a coroa se apaga. */
  apagaEm: Date;
};

function domingosDoAdvento(ano: number) {
  const primeiro = inicioDoAdvento(ano);
  return [0, 7, 14, 21].map((n) => somarDias(primeiro, n));
}

export function estadoDaCoroa(hoje: Date): EstadoDaCoroa {
  const ano = hoje.getFullYear();
  // De 1º de janeiro ao Batismo do Senhor, ainda é o Natal do ano anterior.
  const fimDoNatalAnterior = batismoDoSenhor(ano);
  if (diasEntre(hoje, fimDoNatalAnterior) >= 0) {
    return { fase: "natal", acesas: 4, domingos: domingosDoAdvento(ano - 1), apagaEm: fimDoNatalAnterior };
  }
  const domingos = domingosDoAdvento(ano);
  const apagaEm = batismoDoSenhor(ano + 1);
  const natal = dia(ano, 12, 25);
  const ateNatal = diasEntre(hoje, natal);
  if (ateNatal <= 0) return { fase: "natal", acesas: 4, domingos, apagaEm };
  if (ateNatal === 1) return { fase: "vespera", acesas: 4, domingos, apagaEm };
  const acesas = domingos.filter((d) => diasEntre(d, hoje) >= 0).length;
  return { fase: acesas ? "advento" : "fora", acesas, domingos, apagaEm };
}

/** Data local de hoje, ou a de ?data=AAAA-MM-DD (para ver a coroa em outro dia). */
export function dataDaBusca(busca: string, agora = new Date()) {
  const d = new URLSearchParams(busca).get("data") ?? "";
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(d);
  return m ? dia(Number(m[1]), Number(m[2]), Number(m[3])) : new Date(agora.getFullYear(), agora.getMonth(), agora.getDate());
}
