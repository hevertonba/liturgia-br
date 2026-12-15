// Gerado por scripts/migracao/rosario.mjs a partir do script de content/blogger-raw/rosario.html.

export type Coroa = "gozosos" | "luminosos" | "dolorosos" | "gloriosos";
export type Misterio = { titulo: string; referencia: string; meditacao: string; fruto: string };

export const ORDEM_DAS_COROAS: Coroa[] = ["gozosos", "luminosos", "dolorosos", "gloriosos"];

export const COROAS: Record<Coroa, { nome: string; dias: string; misterios: Misterio[] }> = {
  gozosos: {
    nome: "Mistérios Gozosos",
    dias: "Segundas-feiras e sábados",
    misterios: [
      {
        titulo: "A Anunciação do Anjo a Maria",
        referencia: "Lc 1,26-38",
        meditacao: "Contemplamos o anúncio do Anjo Gabriel e o “sim” livre e confiante de Maria à vontade de Deus.",
        fruto: "Humildade e disponibilidade para servir.",
      },
      {
        titulo: "A Visitação de Maria a Isabel",
        referencia: "Lc 1,39-56",
        meditacao: "Maria vai ao encontro de Isabel e leva consigo Jesus; sua presença se torna serviço e alegria.",
        fruto: "Caridade e prontidão para servir o próximo.",
      },
      {
        titulo: "O Nascimento de Jesus em Belém",
        referencia: "Lc 2,1-7",
        meditacao: "O Filho de Deus nasce na simplicidade de Belém e se faz próximo dos pequenos.",
        fruto: "Pobreza de espírito, simplicidade e acolhida.",
      },
      {
        titulo: "A Apresentação de Jesus no Templo",
        referencia: "Lc 2,22-40",
        meditacao: "Maria e José apresentam Jesus ao Senhor; Simeão reconhece nele a salvação prometida.",
        fruto: "Obediência, oferta de si e fidelidade.",
      },
      {
        titulo: "O Encontro de Jesus no Templo",
        referencia: "Lc 2,41-52",
        meditacao: "Depois de procurá-lo com angústia, Maria e José encontram Jesus na casa do Pai.",
        fruto: "Buscar a vontade de Deus e permanecer junto de Jesus.",
      },
    ],
  },
  luminosos: {
    nome: "Mistérios Luminosos",
    dias: "Quintas-feiras",
    misterios: [
      {
        titulo: "O Batismo de Jesus no Jordão",
        referencia: "Mt 3,13-17",
        meditacao: "Jesus entra nas águas; o Espírito desce sobre ele e o Pai o revela como Filho amado.",
        fruto: "Gratidão pelo Batismo e docilidade ao Espírito.",
      },
      {
        titulo: "A autorrevelação de Jesus nas Bodas de Caná",
        referencia: "Jo 2,1-12",
        meditacao: "A pedido de Maria, Jesus realiza o primeiro sinal e manifesta a sua glória.",
        fruto: "Confiança em Jesus e atenção às necessidades dos outros.",
      },
      {
        titulo: "O Anúncio do Reino de Deus e o convite à conversão",
        referencia: "Mc 1,14-15",
        meditacao: "Jesus proclama que o Reino está próximo e chama todos à conversão e à fé no Evangelho.",
        fruto: "Conversão contínua e compromisso com o Reino.",
      },
      {
        titulo: "A Transfiguração de Jesus",
        referencia: "Lc 9,28-36",
        meditacao: "No monte, a glória de Jesus é manifestada aos discípulos, que são chamados a escutá-lo.",
        fruto: "Escuta da Palavra e esperança na glória futura.",
      },
      {
        titulo: "A Instituição da Eucaristia",
        referencia: "Lc 22,14-20",
        meditacao: "Na Última Ceia, Jesus oferece seu Corpo e Sangue e deixa à Igreja o memorial de sua entrega.",
        fruto: "Amor, adoração e vida eucarística.",
      },
    ],
  },
  dolorosos: {
    nome: "Mistérios Dolorosos",
    dias: "Terças e sextas-feiras",
    misterios: [
      {
        titulo: "A Agonia de Jesus no Horto",
        referencia: "Mt 26,36-46",
        meditacao: "No Getsêmani, Jesus reza em sua angústia e entrega sua vontade à vontade do Pai.",
        fruto: "Confiança em Deus nas provações.",
      },
      {
        titulo: "A Flagelação de Jesus",
        referencia: "Mt 27,26",
        meditacao: "Jesus sofre a flagelação e assume, por amor, a violência do pecado humano.",
        fruto: "Penitência, domínio de si e compaixão.",
      },
      {
        titulo: "A Coroação de Espinhos",
        referencia: "Mt 27,27-31",
        meditacao: "Os soldados zombam de Jesus, mas sua realeza se revela no amor humilde e fiel.",
        fruto: "Humildade e firmeza diante das humilhações.",
      },
      {
        titulo: "Jesus carrega a Cruz",
        referencia: "Jo 19,16-17",
        meditacao: "Jesus caminha para o Calvário levando a cruz; nele contemplamos todos os que sofrem.",
        fruto: "Paciência, perseverança e solidariedade.",
      },
      {
        titulo: "A Crucifixão e Morte de Jesus",
        referencia: "Lc 23,33-46",
        meditacao: "Na cruz, Jesus entrega a vida e perdoa; Maria permanece junto ao Filho.",
        fruto: "Amor, perdão e fidelidade até o fim.",
      },
    ],
  },
  gloriosos: {
    nome: "Mistérios Gloriosos",
    dias: "Quartas-feiras e domingos",
    misterios: [
      {
        titulo: "A Ressurreição de Jesus",
        referencia: "Lc 24,1-6",
        meditacao: "O sepulcro está vazio: Jesus ressuscitou e venceu a morte. A esperança cristã nasce deste anúncio.",
        fruto: "Fé e renovação da vida.",
      },
      {
        titulo: "A Ascensão de Jesus ao Céu",
        referencia: "Mc 16,19",
        meditacao: "O Ressuscitado é elevado ao céu; os discípulos são enviados como testemunhas.",
        fruto: "Esperança e desejo dos bens eternos.",
      },
      {
        titulo: "A Vinda do Espírito Santo",
        referencia: "At 2,1-4",
        meditacao: "O Espírito Santo desce sobre Maria e os Apóstolos reunidos e os fortalece para a missão.",
        fruto: "Abertura ao Espírito e coragem para testemunhar.",
      },
      {
        titulo: "A Assunção de Maria",
        referencia: "Lc 1,48-49; tradição da Igreja",
        meditacao: "Contemplamos Maria, unida plenamente à vitória de Cristo e elevada à glória de Deus.",
        fruto: "Esperança na vida eterna e união com Deus.",
      },
      {
        titulo: "A Coroação de Maria como Rainha do Céu e da Terra",
        referencia: "Ap 12,1",
        meditacao: "A Igreja contempla Maria glorificada junto de Cristo, como sinal de esperança para o povo de Deus.",
        fruto: "Confiança na intercessão de Maria e perseverança.",
      },
    ],
  },
};

/** Coroa de cada dia da semana (0 = domingo), segundo a distribuição tradicional. */
export const COROA_DO_DIA: Coroa[] = ["gloriosos", "gozosos", "dolorosos", "gloriosos", "luminosos", "dolorosos", "gozosos"];

export const DIAS_DA_SEMANA = [
  "Domingo",
  "Segunda-feira",
  "Terça-feira",
  "Quarta-feira",
  "Quinta-feira",
  "Sexta-feira",
  "Sábado",
];

export const ORACOES = {
  sinalDaCruz:
    "Pelo sinal da Santa Cruz, livrai-nos, Deus, nosso Senhor, dos nossos inimigos. Em nome do Pai, e do Filho, e do Espírito Santo. Amém.",
  invocacao:
    "Ó Deus, vinde em nosso auxílio. Senhor, socorrei-nos e salvai-nos. Glória ao Pai, ao Filho e ao Espírito Santo. Como era no princípio, agora e sempre. Amém.",
  oferecimento:
    "Divino Jesus, nós vos oferecemos este Rosário que vamos rezar, meditando nos mistérios da nossa Redenção. Concedei-nos, por intercessão da Virgem Maria, vossa Mãe Santíssima, as virtudes de que precisamos para bem rezá-lo e a graça de vivermos segundo o Evangelho. Amém.",
  contricao:
    "Meu Deus, eu me arrependo de todo o coração de vos ter ofendido, porque sois tão bom e amável. Prometo, com a vossa graça, esforçar-me para não mais pecar. Meu Jesus, misericórdia. Amém.",
  creio:
    "Creio em Deus Pai todo-poderoso, criador do céu e da terra. E em Jesus Cristo, seu único Filho, nosso Senhor, que foi concebido pelo poder do Espírito Santo; nasceu da Virgem Maria; padeceu sob Pôncio Pilatos, foi crucificado, morto e sepultado; desceu à mansão dos mortos; ressuscitou ao terceiro dia; subiu aos céus; está sentado à direita de Deus Pai todo-poderoso, donde há de vir a julgar os vivos e os mortos. Creio no Espírito Santo, na santa Igreja Católica, na comunhão dos santos, na remissão dos pecados, na ressurreição da carne e na vida eterna. Amém.",
  paiNosso:
    "Pai nosso, que estais nos céus, santificado seja o vosso nome; venha a nós o vosso Reino; seja feita a vossa vontade, assim na terra como no céu. O pão nosso de cada dia nos dai hoje; perdoai-nos as nossas ofensas, assim como nós perdoamos a quem nos tem ofendido; e não nos deixeis cair em tentação, mas livrai-nos do mal. Amém.",
  aveMaria:
    "Ave-Maria, cheia de graça, o Senhor é convosco; bendita sois vós entre as mulheres, e bendito é o fruto do vosso ventre, Jesus. Santa Maria, Mãe de Deus, rogai por nós, pecadores, agora e na hora da nossa morte. Amém.",
  gloria: "Glória ao Pai, e ao Filho, e ao Espírito Santo. Como era no princípio, agora e sempre. Amém.",
  fatima:
    "Ó meu Jesus, perdoai-nos, livrai-nos do fogo do inferno; levai as almas todas para o Céu, especialmente as que mais precisarem.",
  salveRainha:
    "Salve, Rainha, Mãe de misericórdia, vida, doçura e esperança nossa, salve! A vós bradamos, os degredados filhos de Eva. A vós suspiramos, gemendo e chorando neste vale de lágrimas. Eia, pois, advogada nossa, esses vossos olhos misericordiosos a nós volvei. E, depois deste desterro, mostrai-nos Jesus, bendito fruto do vosso ventre. Ó clemente, ó piedosa, ó doce sempre Virgem Maria. Rogai por nós, Santa Mãe de Deus, para que sejamos dignos das promessas de Cristo. Amém.",
  agradecimento:
    "Infinitas graças vos damos, soberana Rainha, pelos benefícios que todos os dias recebemos de vossas mãos liberais. Dignai-vos, agora e para sempre, tomar-nos debaixo do vosso poderoso amparo e, para mais vos obrigar, vos saudamos com uma Salve-Rainha.",
  conclusiva:
    "Ó Deus, cujo Unigênito, por sua vida, morte e ressurreição, nos alcançou o prêmio da salvação eterna, concedei-nos, nós vos pedimos, que, meditando estes mistérios do Santíssimo Rosário da Bem-aventurada Virgem Maria, imitemos o que eles contêm e alcancemos o que prometem. Por Cristo, nosso Senhor. Amém.",
  saoMiguel:
    "São Miguel Arcanjo, defendei-nos no combate; sede o nosso refúgio contra as maldades e ciladas do demônio. Ordene-lhe Deus, instantemente o pedimos; e vós, Príncipe da milícia celeste, pela virtude divina, precipitai no inferno a Satanás e a todos os espíritos malignos que andam pelo mundo para perder as almas. Amém.",
};

export const LADAINHA: { titulo: string; resposta: string; invocacoes: string[] }[] = [
  {
    titulo: "Súplica à Santíssima Trindade",
    resposta: "Tende piedade de nós.",
    invocacoes: [
      "Senhor, tende piedade de nós. — Senhor, tende piedade de nós.",
      "Cristo, tende piedade de nós. — Cristo, tende piedade de nós.",
      "Senhor, tende piedade de nós. — Senhor, tende piedade de nós.",
      "Cristo, ouvi-nos. — Cristo, atendei-nos.",
      "Deus Pai do céu.",
      "Deus Filho, Redentor do mundo.",
      "Deus Espírito Santo.",
      "Santíssima Trindade, que sois um só Deus.",
    ],
  },
  {
    titulo: "Mãe de Deus",
    resposta: "Rogai por nós.",
    invocacoes: [
      "Santa Maria",
      "Santa Mãe de Deus",
      "Santa Virgem das virgens",
      "Mãe de Cristo",
      "Mãe da Igreja",
      "Mãe de misericórdia",
      "Mãe da divina graça",
      "Mãe da esperança",
      "Mãe puríssima",
      "Mãe castíssima",
      "Mãe sempre virgem",
      "Mãe imaculada",
      "Mãe digna de amor",
      "Mãe admirável",
      "Mãe do bom conselho",
      "Mãe do Criador",
      "Mãe do Salvador",
    ],
  },
  {
    titulo: "Virgem e imagens de perfeição",
    resposta: "Rogai por nós.",
    invocacoes: [
      "Virgem prudentíssima",
      "Virgem venerável",
      "Virgem louvável",
      "Virgem poderosa",
      "Virgem clemente",
      "Virgem fiel",
      "Espelho de perfeição",
      "Sede da Sabedoria",
      "Fonte de nossa alegria",
      "Vaso espiritual",
      "Tabernáculo da eterna glória",
      "Moradia consagrada a Deus",
      "Rosa mística",
      "Torre de Davi",
      "Torre de marfim",
      "Casa de ouro",
      "Arca da aliança",
      "Porta do céu",
      "Estrela da manhã",
    ],
  },
  {
    titulo: "Saúde e auxílio",
    resposta: "Rogai por nós.",
    invocacoes: [
      "Saúde dos enfermos",
      "Refúgio dos pecadores",
      "Socorro dos migrantes",
      "Consoladora dos aflitos",
      "Auxílio dos cristãos",
    ],
  },
  {
    titulo: "Rainha de todos os Santos",
    resposta: "Rogai por nós.",
    invocacoes: [
      "Rainha dos Anjos",
      "Rainha dos Patriarcas",
      "Rainha dos Profetas",
      "Rainha dos Apóstolos",
      "Rainha dos Mártires",
      "Rainha dos confessores da fé",
      "Rainha das Virgens",
      "Rainha de todos os Santos",
      "Rainha concebida sem pecado original",
      "Rainha assunta ao céu",
      "Rainha do santo Rosário",
      "Rainha da paz",
    ],
  },
  {
    titulo: "Cordeiro de Deus",
    resposta: "",
    invocacoes: [
      "Cordeiro de Deus, que tirais os pecados do mundo. — Perdoai-nos, Senhor.",
      "Cordeiro de Deus, que tirais os pecados do mundo. — Ouvi-nos, Senhor.",
      "Cordeiro de Deus, que tirais os pecados do mundo. — Tende piedade de nós.",
      "Rogai por nós, Santa Mãe de Deus. — Para que sejamos dignos das promessas de Cristo.",
    ],
  },
];
