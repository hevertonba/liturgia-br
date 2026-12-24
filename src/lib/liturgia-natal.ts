import type { Celebracao } from "./liturgia-diaria";

// Missas do Natal que a API não fornece (Vigília, no dia 24, e Aurora, no dia 25): leituras e
// aclamação. Textos que já estavam na página original da Liturgia Diária.

export const VIGILIA_DO_NATAL: Celebracao = {
  "id": "missa-vespertina-vigilia-natal",
  "liturgia": "Missa Vespertina da Vigília do Natal",
  "cor": "Branco",
  "principal": false,
  "oracoes": {
    "coleta": "",
    "oferendas": "",
    "comunhao": "",
    "extras": [
      {
        "titulo": "Orações do formulário",
        "texto": "As fontes públicas usadas para completar este formulário fornecem as leituras e a aclamação, mas não fornecem as orações próprias do Missal. Para evitar mostrar orações de outra Missa, elas não são substituídas por textos de outra celebração."
      }
    ]
  },
  "antifonas": {},
  "leituras": [
    {
      "ordem": 1,
      "tipo": "leitura",
      "rotulo": "Primeira Leitura",
      "opcoes": [
        {
          "referencia": "Is 62,1-5",
          "titulo": "Leitura do Livro do Profeta Isaías",
          "texto": "1Por amor de Sião não me calarei, por amor de Jerusalém não descansarei, enquanto não surgir nela, como um luzeiro, a justiça e não se acender nela, como uma tocha, a salvação.\n2As nações verão a tua justiça, todos os reis verão a tua glória; serás chamada com um nome novo, que a boca do Senhor há de designar.\n3E serás uma coroa de glória na mão do Senhor, um diadema real nas mãos de teu Deus.\n4Não mais te chamarão Abandonada, e tua terra não mais será chamada Deserta; teu nome será Minha Predileta e tua terra será a Bem-Casada, pois o Senhor agradou-se de ti e tua terra será desposada.\n5Assim como o jovem desposa a donzela, assim teus filhos te desposam; e como a noiva é a alegria do noivo, assim também tu és a alegria de teu Deus."
        }
      ]
    },
    {
      "ordem": 2,
      "tipo": "salmo",
      "rotulo": "Salmo Responsorial",
      "opcoes": [
        {
          "referencia": "Sl 88(89),4-5.16-17.27.29",
          "refrao": "Senhor, eu cantarei eternamente o vosso amor!",
          "texto": "Eu firmei uma Aliança com meu servo, meu eleito, e fiz um juramento a Davi, meu servidor: para sempre, no teu trono, firmarei tua linhagem, de geração em geração garantirei o teu reinado.\nQuão feliz é aquele povo que conhece a alegria: seguirá pelo caminho, sempre à luz de vossa face! Exultará de alegria em vosso nome dia a dia, e com grande entusiasmo exaltará vossa justiça.\nEle então me invocará: “Ó Senhor, vós sois meu Pai, sois meu Deus, sois meu Rochedo onde encontro a salvação!” Guardarei eternamente para ele a minha graça e com ele firmarei minha Aliança indissolúvel."
        }
      ]
    },
    {
      "ordem": 3,
      "tipo": "leitura",
      "rotulo": "Segunda Leitura",
      "opcoes": [
        {
          "referencia": "At 13,16-17.22-25",
          "titulo": "Leitura dos Atos dos Apóstolos",
          "texto": "16Tendo chegado a Antioquia da Pisídia, Paulo levantou-se na sinagoga, fez um sinal com a mão e disse: “Israelitas e vós que temeis a Deus, escutai!\n17O Deus deste povo de Israel escolheu os nossos antepassados e fez deles um grande povo quando moravam como estrangeiros no Egito; e de lá os tirou com braço poderoso.\n22Em seguida, Deus fez surgir Davi como rei e assim testemunhou a seu respeito: ‘Encontrei Davi, filho de Jessé, homem segundo o meu coração, que vai fazer em tudo a minha vontade’.\n23Conforme prometera, da descendência de Davi Deus fez surgir para Israel um Salvador, que é Jesus.\n24Antes que ele chegasse, João pregou um batismo de conversão para todo o povo de Israel.\n25Estando para terminar sua missão, João declarou: ‘Eu não sou aquele que pensais que eu seja! Mas vede: depois de mim vem aquele, do qual nem mereço desamarrar as sandálias’."
        }
      ]
    },
    {
      "tipo": "aclamacao",
      "rotulo": "Aclamação ao Evangelho",
      "opcoes": [
        {
          "referencia": "Mt 1,23",
          "refrao": "Aleluia, Aleluia, Aleluia.",
          "texto": "Amanhã será varrida da terra a iniquidade e sobre nós há de reinar o Salvador do mundo."
        }
      ],
      "ordem": 4
    },
    {
      "ordem": 5,
      "tipo": "evangelho",
      "rotulo": "Evangelho",
      "opcoes": [
        {
          "referencia": "Mt 1,1-25 (forma longa)",
          "titulo": "Proclamação do Evangelho de Jesus Cristo segundo Mateus",
          "texto": "1Livro da origem de Jesus Cristo, filho de Davi, filho de Abraão.\n2Abraão gerou Isaac; Isaac gerou Jacó; Jacó gerou Judá e seus irmãos.\n3Judá gerou Farés e Zara, cuja mãe era Tamar. Farés gerou Esrom; Esrom gerou Aram.\n4Aram gerou Aminadab; Aminadab gerou Naasson; Naasson gerou Salmon.\n5Salmon gerou Booz, cuja mãe era Raab. Booz gerou Jobed, cuja mãe era Rute. Jobed gerou Jessé.\n6Jessé gerou o rei Davi. Davi gerou Salomão, daquela que tinha sido a mulher de Urias.\n7Salomão gerou Roboão; Roboão gerou Abias; Abias gerou Asa.\n8Asa gerou Josafá; Josafá gerou Jorão; Jorão gerou Ozias.\n9Ozias gerou Joatão; Joatão gerou Acaz; Acaz gerou Ezequias.\n10Ezequias gerou Manassés; Manassés gerou Amon; Amon gerou Josias.\n11Josias gerou Jeconias e seus irmãos, no tempo do exílio na Babilônia.\n12Depois do exílio na Babilônia, Jeconias gerou Salatiel; Salatiel gerou Zorobabel.\n13Zorobabel gerou Abiud; Abiud gerou Eliaquim; Eliaquim gerou Azor.\n14Azor gerou Sadoc; Sadoc gerou Aquim; Aquim gerou Eliud.\n15Eliud gerou Eleazar; Eleazar gerou Matã; Matã gerou Jacó.\n16Jacó gerou José, o esposo de Maria, da qual nasceu Jesus, que é chamado o Cristo.\n17Assim, as gerações desde Abraão até Davi são quatorze; de Davi até o exílio na Babilônia, quatorze; e do exílio na Babilônia até Cristo, quatorze.\n18A origem de Jesus Cristo foi assim: Maria, sua mãe, estava prometida em casamento a José e, antes de viverem juntos, ela ficou grávida pela ação do Espírito Santo.\n19José, seu marido, era justo e, não querendo denunciá-la, resolveu abandonar Maria em segredo.\n20Enquanto José pensava nisso, eis que o anjo do Senhor apareceu-lhe em sonho e lhe disse: “José, filho de Davi, não tenhas medo de receber Maria como tua esposa, porque ela concebeu pela ação do Espírito Santo.\n21Ela dará à luz um filho e tu lhe darás o nome de Jesus, pois ele vai salvar o seu povo dos seus pecados”.\n22Tudo isso aconteceu para se cumprir o que o Senhor havia dito pelo profeta: 23“Eis que a virgem conceberá e dará à luz um filho. Ele será chamado pelo nome de Emanuel, que significa: Deus está conosco”.\n24Quando acordou, José fez conforme o anjo do Senhor havia mandado e aceitou sua esposa.\n25E, sem ter relações com ela, Maria deu à luz um filho. E José deu ao Menino o nome de Jesus."
        },
        {
          "referencia": "Mt 1,18-25 (forma breve)",
          "titulo": "Proclamação do Evangelho de Jesus Cristo segundo Mateus",
          "texto": "18A origem de Jesus Cristo foi assim: Maria, sua mãe, estava prometida em casamento a José e, antes de viverem juntos, ela ficou grávida pela ação do Espírito Santo.\n19José, seu marido, era justo e, não querendo denunciá-la, resolveu abandonar Maria em segredo.\n20Enquanto José pensava nisso, eis que o anjo do Senhor apareceu-lhe em sonho e lhe disse: “José, filho de Davi, não tenhas medo de receber Maria como tua esposa, porque ela concebeu pela ação do Espírito Santo.\n21Ela dará à luz um filho e tu lhe darás o nome de Jesus, pois ele vai salvar o seu povo dos seus pecados”.\n22Tudo isso aconteceu para se cumprir o que o Senhor havia dito pelo profeta: 23“Eis que a virgem conceberá e dará à luz um filho. Ele será chamado pelo nome de Emanuel, que significa: Deus está conosco”.\n24Quando acordou, José fez conforme o anjo do Senhor havia mandado e aceitou sua esposa.\n25E, sem ter relações com ela, Maria deu à luz um filho. E José deu ao Menino o nome de Jesus."
        }
      ]
    }
  ]
};

export const AURORA_DO_NATAL: Celebracao = {
  "id": "missa-da-aurora-natal-do-senhor",
  "liturgia": "Missa da Aurora do Natal do Senhor",
  "cor": "Branco",
  "principal": false,
  "oracoes": {
    "coleta": "",
    "oferendas": "",
    "comunhao": "",
    "extras": [
      {
        "titulo": "Orações do formulário",
        "texto": "As fontes públicas usadas para completar este formulário fornecem as leituras e a aclamação, mas não fornecem as orações próprias do Missal. Para evitar mostrar orações de outra Missa, elas não são substituídas por textos de outra celebração."
      }
    ]
  },
  "antifonas": {},
  "leituras": [
    {
      "ordem": 1,
      "tipo": "leitura",
      "rotulo": "Primeira Leitura",
      "opcoes": [
        {
          "referencia": "Is 62,11-12",
          "titulo": "Leitura do Livro do Profeta Isaías",
          "texto": "11Eis que o Senhor fez-se ouvir até as extremidades da terra: “Dizei à cidade de Sião: Eis que está chegando o teu salvador, com a recompensa já em suas mãos e o prêmio à sua disposição.\n12O povo será chamado Povo Santo, os Resgatados do Senhor; e tu terás por nome Desejada, Cidade-não-abandonada”."
        }
      ]
    },
    {
      "ordem": 2,
      "tipo": "salmo",
      "rotulo": "Salmo Responsorial",
      "opcoes": [
        {
          "referencia": "Sl 96(97),1.6.11-12",
          "refrao": "Brilha hoje uma luz sobre nós, pois nasceu para nós o Senhor.",
          "texto": "Deus é Rei! Exulte a terra de alegria, e as ilhas numerosas rejubilem! E proclama o céu sua justiça, todos os povos podem ver a sua glória.\nUma luz já se levanta para os justos, e a alegria para os retos corações. Homens justos, alegrai-vos no Senhor, celebrai e bendizei seu santo nome!"
        }
      ]
    },
    {
      "ordem": 3,
      "tipo": "leitura",
      "rotulo": "Segunda Leitura",
      "opcoes": [
        {
          "referencia": "Tt 3,4-7",
          "titulo": "Leitura da Carta de São Paulo a Tito",
          "texto": "4Manifestou-se a bondade de Deus, nosso Salvador, e o seu amor pelos homens: 5Ele salvou-nos, não por causa dos atos de justiça que tivéssemos praticado, mas por sua misericórdia, quando renascemos e fomos renovados no batismo pelo Espírito Santo, 6que ele derramou abundantemente sobre nós por meio de nosso Salvador Jesus Cristo. 7Justificados assim pela sua graça, nos tornamos na esperança herdeiros da vida eterna."
        }
      ]
    },
    {
      "tipo": "aclamacao",
      "rotulo": "Aclamação ao Evangelho",
      "opcoes": [
        {
          "referencia": "Lc 2,14",
          "refrao": "Aleluia, Aleluia, Aleluia.",
          "texto": "Glória a Deus nos altos céus, e paz na terra entre os homens, que ele ama."
        }
      ],
      "ordem": 4
    },
    {
      "ordem": 5,
      "tipo": "evangelho",
      "rotulo": "Evangelho",
      "opcoes": [
        {
          "referencia": "Lc 2,15-20",
          "titulo": "Proclamação do Evangelho de Jesus Cristo segundo Lucas",
          "texto": "15Quando os anjos se afastaram, voltando para o céu, os pastores disseram entre si: “Vamos a Belém ver este acontecimento que o Senhor nos revelou”.\n16Os pastores foram às pressas a Belém e encontraram Maria e José, e o recém-nascido deitado na manjedoura.\n17Tendo-o visto, contaram o que lhes fora dito sobre o menino.\n18E todos os que ouviram os pastores ficaram maravilhados com aquilo que contavam.\n19Quanto a Maria, guardava todos esses fatos e meditava sobre eles em seu coração.\n20Os pastores voltaram, glorificando e louvando a Deus por tudo o que tinham visto e ouvido, conforme lhes tinha sido dito."
        }
      ]
    }
  ]
};
