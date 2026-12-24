import type { InfoDoDia } from "./liturgia-diaria";
import { datasMoveis, diasEntre, inicioDoDia } from "./calendario-liturgico";

// Sugestão de prefácio e de Oração Eucarística para o dia, pelo tempo litúrgico e pelo nome da
// celebração. É indicativa: a escolha é sempre do celebrante, conforme o Missal.

export type OracaoSugerida = { id: string; nome: string; subtitulo: string; uso: string; desc: string; caracteristicas: string[]; quando: string; href: string };

export const ORACOES: OracaoSugerida[] = [
  {
    "id": "OE1",
    "nome": "Oração Eucarística I",
    "subtitulo": "Cânon Romano",
    "uso": "Domingos, solenidades, festas do Senhor e dos Apóstolos",
    "desc": "O mais antigo dos cânones, com raízes nos primeiros séculos do cristianismo. Sua solenidade e amplitude a tornam própria dos grandes dias litúrgicos. Contém intercesões próprias para festas específicas e o longo díptico dos santos do calendário romano.",
    "caracteristicas": [
      "A mais solene",
      "Variações para festas",
      "Rica referência ao santoral"
    ],
    "quando": "Solenidades e festas maiores",
    "href": "/oracao-eucaristica-i"
  },
  {
    "id": "OE2",
    "nome": "Oração Eucarística II",
    "subtitulo": "Baseada em Hipólito de Roma",
    "uso": "Dias feriais, missas cotidianas e grupos menores",
    "desc": "A mais breve das orações eucarísticas e uma das mais antigas. Sua concisão a torna indicada para dias feriais ou grupos pequenos. Possui prefácio próprio que pode ser substituído por prefácios do Tempo.",
    "caracteristicas": [
      "A mais breve",
      "Tom íntimo",
      "Excelente para feriais"
    ],
    "quando": "Feriais e dias comuns",
    "href": "/oracao-eucaristica-ii"
  },
  {
    "id": "OE3",
    "nome": "Oração Eucarística III",
    "subtitulo": "Equilíbrio pastoral",
    "uso": "Qualquer dia, especialmente domingos do Tempo Comum",
    "desc": "Composta após o Vaticano II, combina solenidade e fluidez. Não tem prefácio próprio, sendo altamente adaptável. É a escolha padrão mais equilibrada para o domingo.",
    "caracteristicas": [
      "Extensão moderada",
      "Alta adaptabilidade",
      "Ideal para domingos"
    ],
    "quando": "Domingos e festas",
    "href": "/oracao-eucaristica-iii"
  },
  {
    "id": "OE4",
    "nome": "Oração Eucarística IV",
    "subtitulo": "Síntese da história da salvação",
    "uso": "Missas catequéticas e aprofundamento teológico",
    "desc": "A mais extensa e doutrinalmente rica. Narra toda a história da salvação. Exige prefácio próprio inseparável. Própria para celebrações catequéticas e retiros.",
    "caracteristicas": [
      "História da salvação",
      "Prefácio obrigatório",
      "Tom contemplativo"
    ],
    "quando": "Celebrações catequéticas",
    "href": "/oracao-eucaristica-iv"
  },
  {
    "id": "OEMC1",
    "nome": "OE da Reconciliação I",
    "subtitulo": "Para celebrações penitenciais",
    "uso": "Quaresma, Missas penitenciais, retiros",
    "desc": "Centra-se no perdão e reconciliação. Muito indicada para a Quaresma, Sextas-Feiras e celebrações com tonalidade penitencial.",
    "caracteristicas": [
      "Foco na reconciliação",
      "Tom penitencial",
      "Indicada na Quaresma"
    ],
    "quando": "Quaresma e Missas penitenciais",
    "href": "/oracao-eucaristica-rec-i"
  },
  {
    "id": "OEMC2",
    "nome": "OE da Reconciliação II",
    "subtitulo": "Unidade e fraternidade",
    "uso": "Missas pela paz e reconciliação social",
    "desc": "Ênfase na unidade dos cristãos e na paz social. Adequada para encontros ecuménicos e pastoral social.",
    "caracteristicas": [
      "Foco na unidade",
      "Tom fraterno",
      "Vocabulário eclesial"
    ],
    "quando": "Missas pela paz",
    "href": "/oracao-eucaristica-rec-ii"
  },
  {
    "id": "OEMV",
    "nome": "OE para Várias Necessidades",
    "subtitulo": "Variantes pastorais (I–IV)",
    "uso": "Necessidades pastorais específicas",
    "desc": "Oferece quatro variantes temáticas: I - A Igreja em caminho; II - Deus guia a humanidade; III - pela unidade dos cristãos; IV - a Igreja no mundo.",
    "caracteristicas": [
      "Quatro variantes",
      "Adaptabilidade pastoral"
    ],
    "quando": "Missas temáticas",
    "href": "/oracao-eucaristica"
  }
];

const PREFACIOS = {
  "comum": [
    "Comum I — A restauração universal em Cristo",
    "Comum II — A salvação por Cristo",
    "Comum III — Louvor a Deus pela criação e salvação do gênero humano",
    "Comum IV — O louvor, dom de Deus",
    "Comum V — Proclamação do mistério de Cristo",
    "Comum VI — O mistério da salvação em Cristo",
    "Comum VII — Cristo, hóspede e peregrino no meio de nós",
    "Comum VIII — Jesus, o bom samaritano",
    "Comum IX — A glória de Deus é o homem vivo"
  ],
  "advento": [
    "Do Advento I — As duas vindas de Cristo",
    "Do Advento II — A dupla espera de Cristo"
  ],
  "adventoDomingo": [
    "Do Advento IA — Cristo, Senhor e Juiz da História",
    "Do Advento IIA — Maria, a nova Eva"
  ],
  "natal": [
    "Do Natal do Senhor I — Cristo Luz",
    "Do Natal do Senhor II — A restauração universal na Encarnação",
    "Do Natal do Senhor III — Intercâmbio no mistério da Encarnação do Verbo"
  ],
  "epifania": [
    "Da Epifania do Senhor — Cristo, luz dos povos"
  ],
  "quaresma": [
    "Da Quaresma I — O sentido espiritual da Quaresma",
    "Da Quaresma II — A penitência espiritual",
    "Da Quaresma III — Os frutos da abstinência",
    "Da Quaresma IV — Os frutos do jejum",
    "Da Quaresma V — O êxodo no deserto quaresmal"
  ],
  "paixao": [
    "Da Paixão do Senhor I — O poder da Cruz",
    "Da Paixão do Senhor II — A vitória da Paixão"
  ],
  "pascoa": [
    "Da Páscoa I — O mistério pascal",
    "Da Páscoa II — A vida nova em Cristo",
    "Da Páscoa III — O Cristo vivo, que sempre intercede por nós",
    "Da Páscoa IV — A restauração do universo pelo mistério pascal",
    "Da Páscoa V — O Cristo sacerdote e vítima"
  ],
  "ascensao": [
    "Da Ascensão do Senhor I — O mistério da Ascensão",
    "Da Ascensão do Senhor II — O mistério da Ascensão"
  ],
  "depoisAscensao": [
    "Depois da Ascensão do Senhor — Na espera da vinda do Espírito"
  ],
  "domingosComuns": [
    "Dos Domingos do Tempo Comum I — O mistério pascal e o povo de Deus",
    "Dos Domingos do Tempo Comum II — O mistério da salvação",
    "Dos Domingos do Tempo Comum III — A salvação da humanidade por Jesus Cristo feito homem",
    "Dos Domingos do Tempo Comum IV — A história da salvação",
    "Dos Domingos do Tempo Comum V — A criação",
    "Dos Domingos do Tempo Comum VI — O penhor da Páscoa eterna",
    "Dos Domingos do Tempo Comum VII — A salvação pela obediência de Cristo",
    "Dos Domingos do Tempo Comum VIII — A Igreja reunida na unidade da Santíssima Trindade",
    "Dos Domingos do Tempo Comum IX — O Dia do Senhor",
    "Dos Domingos do Tempo Comum X — A ação do Espírito Santo na Igreja"
  ],
  "maria": [
    "Da Bem-Aventurada Virgem Maria I — A Maternidade da Bem-aventurada Virgem Maria",
    "Da Bem-Aventurada Virgem Maria II — A Igreja louva a Deus com as palavras de Maria",
    "Da Bem-Aventurada Virgem Maria III — Maria, imagem e Mãe da Igreja",
    "Da Bem-Aventurada Virgem Maria IV — Maria, sinal de consolação e esperança",
    "Da Bem-Aventurada Virgem Maria V — Maria, imagem da nova humanidade",
    "Da Assunção da Bem-Aventurada Virgem Maria — A glória de Maria"
  ],
  "batismo": [
    "Do Sacramento do Batismo — Batismo, começo da vida nova"
  ],
  "crisma": [
    "Do Sacramento da Crisma — Confirmados com o selo do Espírito"
  ],
  "eucaristia": [
    "Da Santíssima Eucaristia I — Sacrifício e sacramento de Cristo",
    "Da Santíssima Eucaristia II — Os frutos da Santíssima Eucaristia",
    "Da Santíssima Eucaristia III — A Eucaristia, viático para a Páscoa eterna"
  ],
  "reconciliacao": [
    "Da Reconciliação — A Reconciliação no Espírito"
  ],
  "uncao": [
    "Do Sacramento da Unção dos Enfermos — O sofrimento, participação na Páscoa de Cristo"
  ],
  "ordem": [
    "Do Sacramento da Ordem — Cristo, fonte dos ministérios da Igreja"
  ],
  "matrimonio": [
    "Do Sacramento do Matrimônio — A dignidade da Aliança matrimonial"
  ],
  "apostolos": [
    "Dos Apóstolos I — Os Apóstolos, pastores do povo de Deus",
    "Dos Apóstolos II — A Igreja fundada sobre os Apóstolos e seu testemunho"
  ],
  "santos": [
    "Dos Santos I — A glória dos Santos",
    "Dos Santos II — O exemplo e a intercessão dos Santos"
  ],
  "martires": [
    "Dos Santos Mártires I — O testemunho do martírio",
    "Dos Santos Mártires II — As maravilhas de Deus na vida dos Mártires"
  ],
  "pastores": [
    "Dos Santos Pastores I — A presença dos Santos Pastores na Igreja",
    "Dos Santos Pastores II — Os pastores da Igreja, imagem de Cristo, o Bom Pastor"
  ],
  "doutores": [
    "Dos Santos Doutores da Igreja I — Os Doutores da Igreja, reflexo da Sabedoria",
    "Dos Santos Doutores da Igreja II — Os Doutores da Igreja, profetas da sublime beleza de Deus"
  ],
  "virgens": [
    "Das Santas Virgens e Religiosos — O sinal da vida consagrada a Deus"
  ],
  "defuntos": [
    "Dos Defuntos I — A esperança da ressurreição em Cristo",
    "Dos Defuntos II — Morte de Cristo, vida do cristão",
    "Dos Defuntos III — Cristo, salvação e vida",
    "Dos Defuntos IV — Da vida terrena à glória do céu",
    "Dos Defuntos V — A nossa ressurreição pela vitória de Cristo"
  ]
} as const;
type Chave = keyof typeof PREFACIOS;

const normalizar = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

/** Alterna as opções de uma lista ao longo do ano (as sugestões não ficam sempre na primeira). */
function daLista(chave: Chave, data: Date) {
  let lista: readonly string[] = PREFACIOS[chave];
  // Quaresma: I e II são dos domingos; III a V, dos dias de semana. Vigília e Oitava da Páscoa: o I.
  if (chave === "quaresma") lista = data.getDay() === 0 ? lista.slice(0, 2) : lista.slice(2);
  const daPascoa = diasEntre(datasMoveis(data.getFullYear()).pascoa, data);
  if (chave === "pascoa" && daPascoa >= -1 && daPascoa < 8) lista = lista.slice(0, 1);
  const n = chave === "comum" ? data.getDate() : diasEntre(new Date(data.getFullYear(), 0, 1), data);
  return lista[n % lista.length];
}

export type PrefacioSugerido = { nome: string; motivo: string; categoria: string };

// Celebrações próprias, na ordem em que têm precedência.
const PELO_NOME: [RegExp, Chave, string, string][] = [
  [/epifania/, "epifania", "Epifania", "O prefácio próprio proclama Cristo como luz dos povos."],
  [/ascensao/, "ascensao", "Ascensão", "Usar uma das opções próprias da Ascensão do Senhor."],
  [/vigilia pascal|pascoa da ressurreicao|domingo da pascoa/, "pascoa", "Páscoa", "Celebração da Páscoa: usar os prefácios próprios do mistério pascal."],
  [/paixao do senhor|domingo de ramos/, "paixao", "Paixão do Senhor", "A celebração está ligada à Paixão do Senhor, que tem prefácios próprios."],
  [/natal do senhor|vigilia do natal|natal de nosso senhor/, "natal", "Natal do Senhor", "Celebração do Natal: escolher entre os prefácios próprios do mistério da Encarnação."],
  [/martir/, "martires", "Santos Mártires", "A celebração é de mártir ou mártires, que têm prefácios próprios."],
  [/virgem maria|santa maria\b|mae de deus|nossa senhora|imaculad|maternidade divina|natividade de maria/, "maria", "Bem-Aventurada Virgem Maria", "A celebração é mariana e tem prefácios próprios."],
  [/matrimonio|casamento/, "matrimonio", "Matrimônio", "Prefácio próprio da dignidade da Aliança matrimonial."],
  [/uncao dos enfermos/, "uncao", "Unção dos Enfermos", "Prefácio próprio da celebração da Unção dos Enfermos."],
  [/sacramento da ordem|ordenacao/, "ordem", "Ordem", "Prefácio próprio sobre Cristo, fonte dos ministérios."],
  [/crisma|confirmacao/, "crisma", "Crisma", "Prefácio próprio sobre o selo do Espírito."],
  [/reconciliacao/, "reconciliacao", "Reconciliação", "Prefácio próprio da reconciliação no Espírito."],
  [/ceia do senhor|eucaristia|corpo e sangue de cristo/, "eucaristia", "Santíssima Eucaristia", "Escolher um dos prefácios próprios da Santíssima Eucaristia."],
  [/apostolo|evangelista/, "apostolos", "Apóstolos", "A celebração é de Apóstolo ou Evangelista, que têm prefácios próprios."],
  [/doutor da igreja|doutora da igreja/, "doutores", "Santos Doutores da Igreja", "A celebração é de Doutor da Igreja, que tem prefácios próprios."],
  [/bispo|pastor|papa\b/, "pastores", "Santos Pastores", "A celebração é de um santo pastor, que tem prefácios próprios."],
  [/virgem|religios/, "virgens", "Santas Virgens e Religiosos", "A celebração é de santa virgem ou pessoa consagrada, que têm prefácio próprio."],
  [/defunto|falecidos/, "defuntos", "Defuntos", "Prefácios próprios sobre a esperança cristã na ressurreição."],
  [/\bsant[oa]s?\b|\bsao\b|memoria/, "santos", "Santos", "Celebração de santo sem categoria própria: usar os prefácios dos Santos."],
];

export function sugerirPrefacio(info: InfoDoDia, liturgia: string, data: Date): PrefacioSugerido {
  const dia = inicioDoDia(data);
  const lit = normalizar(liturgia);
  const m = datasMoveis(dia.getFullYear());
  const domingo = dia.getDay() === 0;
  const de = (chave: Chave, categoria: string, motivo: string) => ({ nome: daLista(chave, dia), categoria, motivo });

  if (diasEntre(dia, m.sextaSanta) === 0) return { nome: "Hoje não se celebra a Missa", categoria: "Sexta-feira Santa", motivo: "Na Sexta-feira Santa a Igreja celebra a Paixão do Senhor, sem Oração Eucarística." };
  if (lit.includes("pentecostes") && !/depois|apos|feira/.test(lit)) return { nome: "Prefácio próprio de Pentecostes", categoria: "Pentecostes", motivo: "Confira a redação no Missal usado na comunidade." };
  if (lit.includes("batismo do senhor")) return { nome: "Prefácio próprio do Batismo do Senhor", categoria: "Batismo do Senhor", motivo: "Confira a redação no Missal usado na comunidade." };
  if (/assuncao/.test(lit)) return { nome: PREFACIOS.maria[5], categoria: "Assunção de Maria", motivo: "Prefácio próprio da solenidade da Assunção." };
  // Domingos e férias ("2ª-feira depois da Epifania", "Semana do Tempo Comum") seguem o tempo.
  const ferial = /\bfeira|semana d[aoe]|domingo d[oae] (tempo|advento|quaresma|pascoa)|sabado d[ao]|oitava/.test(lit) && !/paixao|ceia|ramos|memoria|festa|solenidade/.test(lit);
  if (!ferial) {
    const achado = PELO_NOME.find(([re]) => re.test(lit));
    if (achado) return de(achado[1], achado[2], achado[3]);
  }
  switch (info.tempo) {
    case "advento":
      if (domingo) return { nome: PREFACIOS.adventoDomingo[0], categoria: "Advento", motivo: "Domingo do Advento: prefácio centrado em Cristo, Senhor e Juiz da História." };
      return dia.getMonth() === 11 && dia.getDate() >= 17
        ? { nome: PREFACIOS.advento[1], categoria: "Advento", motivo: "De 17 a 24 de dezembro usa-se o prefácio do Advento II." }
        : { nome: PREFACIOS.advento[0], categoria: "Advento", motivo: "Até 16 de dezembro usa-se o prefácio do Advento I." };
    case "natal":
      return de("natal", "Natal do Senhor", "O Tempo do Natal tem três prefácios próprios sobre o mistério da Encarnação.");
    case "quaresma":
      return dia >= m.ramos
        ? de("paixao", "Paixão do Senhor", "Na Semana Santa usam-se os prefácios próprios da Paixão.")
        : de("quaresma", "Quaresma", "A Quaresma tem cinco prefácios próprios, ligados ao caminho penitencial.");
    case "triduo":
    case "pascal":
      return dia > m.ascensao && dia < m.pentecostes
        ? de("depoisAscensao", "Depois da Ascensão", "Entre a Ascensão e Pentecostes: prefácio da espera da vinda do Espírito.")
        : de("pascoa", "Páscoa", "Escolher entre os prefácios próprios do mistério pascal.");
    default:
      if (domingo) return { nome: PREFACIOS.domingosComuns[(Math.max(1, info.semana) - 1) % PREFACIOS.domingosComuns.length], categoria: "Domingo do Tempo Comum", motivo: "Há dez prefácios dominicais; a sugestão alterna conforme a semana." };
      return de("comum", "Tempo Comum — dia ferial", "Dia ferial sem prefácio próprio: a sugestão alterna entre os prefácios Comuns.");
  }
}

export function sugerirOracao(info: InfoDoDia, grau: string): { oracao: OracaoSugerida; motivo: string } {
  const por = (id: string, motivo: string) => ({ oracao: ORACOES.find((o) => o.id === id)!, motivo });
  if (info.tempo === "quaresma") return por("OEMC1", "A Oração Eucarística da Reconciliação I acompanha o caráter penitencial da Quaresma e aceita os prefácios próprios do tempo.");
  if (info.tempo === "natal") return por("OE1", "O Cânon Romano tem partes próprias para o Natal.");
  if (info.tempo === "pascal" || info.tempo === "triduo") return por("OE1", "O Cânon Romano tem partes próprias para a Páscoa; também se pode escolher outra Oração adequada ao prefácio.");
  if (grau === "Solenidade") return por("OE1", "O Cânon Romano é uma opção para a solenidade, com as partes próprias da celebração.");
  if (info.tempo === "advento") return por("OE3", "A Oração Eucarística III permite usar os prefácios próprios do Advento.");
  if (grau === "Domingo" || grau === "Festa") return por("OE3", "A Oração Eucarística III é uma opção adequada para domingos e festas.");
  return por("OE2", "A Oração Eucarística II é breve e indicada para os dias feriais.");
}
