// Gerado por scripts/migracao/oracoes.mjs a partir de content/blogger-raw/oracoes_11.html.
// Os textos podem ser corrigidos aqui diretamente; o script serve para refazer a conversão.

export type BlocoOracao =
  | { tipo: "rubrica"; texto: string }
  | { tipo: "texto"; paragrafos: string[]; capitular: boolean }
  | { tipo: "versiculo"; sigla: "V" | "R"; texto: string }
  | { tipo: "amem" }
  | { tipo: "detalhes"; resumo: string; blocos: BlocoOracao[] };

export type Oracao = { id: string; titulo: string; latim: string; blocos: BlocoOracao[] };
export type Jaculatoria = { texto: string; nota: string };
export type SecaoOracoes = {
  id: string;
  titulo: string;
  latim: string;
  descricao?: string;
  oracoes: Oracao[];
  jaculatorias?: Jaculatoria[];
};

export const SECOES: SecaoOracoes[] = [
  {
    id: "ordinarias",
    titulo: "Ordinárias",
    latim: "Orationes Quotidianae",
    oracoes: [
      {
        id: "sinal-cruz",
        titulo: "Sinal da Cruz",
        latim: "Signum Crucis",
        blocos: [
          {
            tipo: "rubrica",
            texto: "Faz-se o sinal da cruz, tocando a testa, o peito, o ombro esquerdo e o direito.",
          },
          {
            tipo: "texto",
            paragrafos: ["Em nome do Pai, e do Filho, e do Espírito Santo."],
            capitular: true,
          },
          {
            tipo: "amem",
          },
        ],
      },
      {
        id: "pai-nosso",
        titulo: "Pai Nosso",
        latim: "Pater Noster",
        blocos: [
          {
            tipo: "texto",
            paragrafos: [
              "Pai nosso, que estais nos céus, santificado seja o vosso nome; venha a nós o vosso reino; seja feita a vossa vontade, assim na terra como no céu.",
              "O pão nosso de cada dia nos dai hoje; perdoai-nos as nossas ofensas, assim como nós perdoamos a quem nos tem ofendido; e não nos deixeis cair em tentação, mas livrai-nos do mal.",
            ],
            capitular: true,
          },
          {
            tipo: "amem",
          },
        ],
      },
      {
        id: "ave-maria",
        titulo: "Ave Maria",
        latim: "Ave Maria",
        blocos: [
          {
            tipo: "texto",
            paragrafos: [
              "Ave, Maria, cheia de graça, o Senhor é convosco; bendita sois vós entre as mulheres e bendito é o fruto do vosso ventre, Jesus.",
              "Santa Maria, Mãe de Deus, rogai por nós, pecadores, agora e na hora de nossa morte.",
            ],
            capitular: true,
          },
          {
            tipo: "amem",
          },
        ],
      },
      {
        id: "gloria",
        titulo: "Glória ao Pai",
        latim: "Gloria Patri",
        blocos: [
          {
            tipo: "rubrica",
            texto: "Inclina-se a cabeça ao dizer os nomes das Divinas Pessoas.",
          },
          {
            tipo: "texto",
            paragrafos: [
              "Glória ao Pai, e ao Filho e ao Espírito Santo. Como era no princípio, agora e sempre, por todos os séculos dos séculos.",
            ],
            capitular: true,
          },
          {
            tipo: "amem",
          },
        ],
      },
      {
        id: "credo-apostolos",
        titulo: "Credo (Símbolo dos Apóstolos)",
        latim: "Symbolum Apostolorum",
        blocos: [
          {
            tipo: "texto",
            paragrafos: [
              "Creio em Deus Pai todo-poderoso, criador do céu e da terra. E em Jesus Cristo, seu único Filho, nosso Senhor, que foi concebido pelo poder do Espírito Santo; nasceu da Virgem Maria; padeceu sob Pôncio Pilatos, foi crucificado, morto e sepultado. Desceu à mansão dos mortos; ressuscitou ao terceiro dia, subiu aos céus; está sentado à direita de Deus Pai todo-poderoso, donde há de vir a julgar os vivos e os mortos.",
              "Creio no Espírito Santo; na Santa Igreja Católica; na comunhão dos santos; na remissão dos pecados; na ressurreição da carne; na vida eterna.",
            ],
            capitular: true,
          },
          {
            tipo: "amem",
          },
        ],
      },
      {
        id: "credo-niceno",
        titulo: "Credo (Símbolo Niceno-Constantinopolitano)",
        latim: "Symbolum Nicaeno-Constantinopolitanum",
        blocos: [
          {
            tipo: "texto",
            paragrafos: [
              "Creio em um só Deus, Pai todo-poderoso, criador do céu e da terra, de todas as coisas visíveis e invisíveis.",
              "Creio em um só Senhor, Jesus Cristo, Filho Unigênito de Deus, nascido do Pai antes de todos os séculos: Deus de Deus, Luz da Luz, Deus verdadeiro de Deus verdadeiro; gerado, não criado, consubstancial ao Pai. Por Ele todas as coisas foram feitas.",
              "E por nós, homens, e para nossa salvação, desceu dos céus: e se encarnou pelo Espírito Santo, no seio da Virgem Maria, e se fez homem. Também por nós foi crucificado sob Pôncio Pilatos; padeceu e foi sepultado. Ressuscitou ao terceiro dia, conforme as Escrituras; e subiu aos céus, onde está sentado à direita do Pai. E de novo há de vir, em sua glória, para julgar os vivos e os mortos; e o seu reino não terá fim.",
              "Creio no Espírito Santo, Senhor que dá a vida, e procede do Pai e do Filho; e com o Pai e o Filho é adorado e glorificado: Ele que falou pelos profetas.",
              "Creio na Igreja una, santa, católica e apostólica. Professo um só batismo para remissão dos pecados. E espero a ressurreição dos mortos e a vida do mundo que há de vir.",
            ],
            capitular: true,
          },
          {
            tipo: "amem",
          },
        ],
      },
      {
        id: "oferecimento-do-dia",
        titulo: "Oferecimento do Dia",
        latim: "Oblatio Diei",
        blocos: [
          {
            tipo: "texto",
            paragrafos: [
              "Ó Jesus, por meio do Imaculado Coração de Maria,<br>eu vos ofereço as orações, obras, alegrias e sofrimentos deste dia,<br>em reparação dos meus pecados,<br>pelas intenções do vosso Sagrado Coração<br>e em união com o Santo Sacrifício da Missa celebrado no mundo inteiro.",
            ],
            capitular: true,
          },
          {
            tipo: "amem",
          },
        ],
      },
      {
        id: "oracao-da-manha",
        titulo: "Oração da Manhã",
        latim: "Oratio Matutina",
        blocos: [
          {
            tipo: "texto",
            paragrafos: [
              "Senhor Deus todo-poderoso,<br>que nos fizestes chegar ao princípio deste dia,<br>salvai-nos hoje pelo vosso poder,<br>para que não caiamos em pecado,<br>mas que todas as nossas palavras, pensamentos e ações<br>sejam dirigidos segundo a vossa santa lei.<br>Por Cristo, Senhor nosso.",
            ],
            capitular: true,
          },
          {
            tipo: "amem",
          },
        ],
      },
      {
        id: "oracao-da-noite",
        titulo: "Oração da Noite",
        latim: "Oratio Nocturna",
        blocos: [
          {
            tipo: "texto",
            paragrafos: [
              "Senhor meu Deus,<br>agradeço-vos por todos os benefícios que hoje me concedestes.<br>Perdoai as faltas que cometi<br>e guardai-me nesta noite sob a vossa proteção.<br>Que os vossos santos anjos me acompanhem<br>e que eu descanse na vossa paz.",
            ],
            capitular: true,
          },
          {
            tipo: "amem",
          },
        ],
      },
      {
        id: "bencao-antes-refeicoes",
        titulo: "Bênção Antes das Refeições",
        latim: "Benedictio Ante Mensam",
        blocos: [
          {
            tipo: "texto",
            paragrafos: [
              "Abençoai-nos, Senhor,<br>e a estes alimentos que vamos receber,<br>da vossa bondade.<br>Por Cristo, Senhor nosso.",
            ],
            capitular: true,
          },
          {
            tipo: "amem",
          },
        ],
      },
      {
        id: "bencao-depois-refeicoes",
        titulo: "Bênção Depois das Refeições",
        latim: "Gratiarum Actio Post Mensam",
        blocos: [
          {
            tipo: "texto",
            paragrafos: [
              "Nós vos damos graças, Deus todo-poderoso,<br>por todos os vossos benefícios,<br>vós que viveis e reinais pelos séculos dos séculos.",
            ],
            capitular: true,
          },
          {
            tipo: "amem",
          },
        ],
      },
    ],
  },
  {
    id: "penitenciais",
    titulo: "Penitenciais",
    latim: "Orationes Pænitentiales",
    oracoes: [
      {
        id: "confiteor",
        titulo: "Confesso a Deus",
        latim: "Confiteor",
        blocos: [
          {
            tipo: "rubrica",
            texto: 'Bate-se no peito três vezes na expressão "por minha culpa".',
          },
          {
            tipo: "texto",
            paragrafos: [
              "Confesso a Deus todo-poderoso e a vós, irmãos e irmãs, que pequei muitas vezes por pensamentos e palavras, atos e omissões, (bate-se no peito) por minha culpa, minha tão grande culpa. E peço à Virgem Maria, aos anjos e santos e a vós, irmãos e irmãs, que rogueis por mim a Deus, nosso Senhor.",
            ],
            capitular: true,
          },
          {
            tipo: "amem",
          },
        ],
      },
      {
        id: "ato-contricao",
        titulo: "Ato de Contrição",
        latim: "Actus Contritionis",
        blocos: [
          {
            tipo: "texto",
            paragrafos: [
              "Meu Deus, eu me arrependo de todo o coração de todos os meus pecados e os detesto, porque ofendi a Vós, sumo bem, digno de ser amado sobre todas as coisas. Proponho firmemente, com a ajuda da Vossa graça, não mais pecar e fugir das ocasiões de pecado.",
            ],
            capitular: true,
          },
          {
            tipo: "amem",
          },
        ],
      },
      {
        id: "atos-teologais",
        titulo: "Atos Teologais",
        latim: "Actus Theologales",
        blocos: [
          {
            tipo: "texto",
            paragrafos: [
              "Chamam-se <strong>Atos Teologais</strong> porque se referem diretamente a Deus e correspondem às três virtudes infusas no Batismo:",
              "<strong>Fé</strong> — crer em Deus e em tudo o que Ele revelou.<br><strong>Esperança</strong> — confiar nas promessas de Cristo.<br><strong>Caridade</strong> — amar a Deus sobre todas as coisas e ao próximo por amor d’Ele.",
              "São tradicionalmente rezados após a Confissão ou como exercício diário de vida espiritual.",
            ],
            capitular: false,
          },
          {
            tipo: "detalhes",
            resumo: "Rezar os Atos",
            blocos: [
              {
                tipo: "texto",
                paragrafos: [
                  "<strong>✠ Ato de Fé</strong>",
                  "Meu Deus, porque sois verdade infalível,<br>creio firmemente tudo o que revelastes<br>e que a Santa Igreja nos propõe para crer,<br>porque não podeis enganar-vos nem enganar-nos.",
                  "<strong>✠ Ato de Esperança</strong>",
                  "Meu Deus, espero com firme confiança<br>que, pelos merecimentos de Nosso Senhor Jesus Cristo,<br>me haveis de dar a vida eterna<br>e as graças necessárias para a alcançar,<br>porque Vós o prometestes<br>e sois infinitamente misericordioso e fiel às vossas promessas.",
                  "<strong>✠ Ato de Caridade</strong>",
                  "Meu Deus, amo-vos de todo o meu coração<br>e sobre todas as coisas,<br>porque sois infinitamente bom e digno de ser amado;<br>e por amor de Vós,<br>amo o meu próximo como a mim mesmo.",
                ],
                capitular: true,
              },
              {
                tipo: "amem",
              },
            ],
          },
        ],
      },
    ],
  },
  {
    id: "marianas",
    titulo: "Marianas",
    latim: "Ad Beatam Virginem Mariam",
    oracoes: [
      {
        id: "salve-rainha",
        titulo: "Salve Rainha",
        latim: "Salve Regina",
        blocos: [
          {
            tipo: "texto",
            paragrafos: [
              "Salve, Rainha, Mãe de misericórdia, vida, doçura e esperança nossa, salve! A vós bradamos, os degredados filhos de Eva. A vós suspiramos, gemendo e chorando neste vale de lágrimas. Eia, pois, advogada nossa, esses vossos olhos misericordiosos a nós volvei. E depois deste desterro, mostrai-nos Jesus, bendito fruto do vosso ventre. Ó clemente, ó piedosa, ó doce sempre Virgem Maria.",
            ],
            capitular: true,
          },
          {
            tipo: "versiculo",
            sigla: "V",
            texto: "Rogai por nós, Santa Mãe de Deus.",
          },
          {
            tipo: "versiculo",
            sigla: "R",
            texto: "Para que sejamos dignos das promessas de Cristo.",
          },
          {
            tipo: "amem",
          },
        ],
      },
      {
        id: "sub-tuum",
        titulo: "À Vossa Proteção",
        latim: "Sub Tuum Praesidium",
        blocos: [
          {
            tipo: "rubrica",
            texto: "A mais antiga oração dedicada à Santíssima Virgem conhecida.",
          },
          {
            tipo: "texto",
            paragrafos: [
              "À vossa proteção recorremos, santa Mãe de Deus; não desprezeis as nossas súplicas em nossas necessidades, mas livrai-nos sempre de todos os perigos, ó Virgem gloriosa e bendita.",
            ],
            capitular: true,
          },
          {
            tipo: "amem",
          },
        ],
      },
      {
        id: "angelus",
        titulo: "Angelus",
        latim: "Angelus Domini",
        blocos: [
          {
            tipo: "rubrica",
            texto: "Reza-se tradicionalmente às 6h, 12h e 18h (exceto no Tempo Pascal).",
          },
          {
            tipo: "versiculo",
            sigla: "V",
            texto: "O Anjo do Senhor anunciou a Maria.",
          },
          {
            tipo: "versiculo",
            sigla: "R",
            texto: "E ela concebeu do Espírito Santo.",
          },
          {
            tipo: "texto",
            paragrafos: ["<strong>Ave Maria...</strong>"],
            capitular: false,
          },
          {
            tipo: "versiculo",
            sigla: "V",
            texto: "Eis aqui a serva do Senhor.",
          },
          {
            tipo: "versiculo",
            sigla: "R",
            texto: "Faça-se em mim segundo a vossa palavra.",
          },
          {
            tipo: "texto",
            paragrafos: ["<strong>Ave Maria...</strong>"],
            capitular: false,
          },
          {
            tipo: "versiculo",
            sigla: "V",
            texto: "E o Verbo se fez carne.",
          },
          {
            tipo: "versiculo",
            sigla: "R",
            texto: "E habitou entre nós.",
          },
          {
            tipo: "texto",
            paragrafos: [
              "<strong>Ave Maria...</strong>",
              "<strong>Oremos:</strong> Infundi, Senhor, em nossas almas a vossa graça, para que nós, que conhecemos pela anunciação do Anjo a encarnação de Jesus Cristo, vosso Filho, cheguemos, por sua paixão e cruz, à glória da ressurreição. Por Cristo, Senhor nosso.",
            ],
            capitular: false,
          },
          {
            tipo: "amem",
          },
        ],
      },
      {
        id: "regina-caeli",
        titulo: "Rainha do Céu (Tempo Pascal)",
        latim: "Regina Caeli",
        blocos: [
          {
            tipo: "rubrica",
            texto: "Substitui o Angelus do Domingo de Páscoa até Pentecostes.",
          },
          {
            tipo: "versiculo",
            sigla: "V",
            texto: "Rainha do Céu, alegrai-vos, aleluia.",
          },
          {
            tipo: "versiculo",
            sigla: "R",
            texto: "Porque aquele que merecestes trazer em vosso seio, aleluia.",
          },
          {
            tipo: "versiculo",
            sigla: "V",
            texto: "Ressuscitou como disse, aleluia.",
          },
          {
            tipo: "versiculo",
            sigla: "R",
            texto: "Rogai a Deus por nós, aleluia.",
          },
          {
            tipo: "versiculo",
            sigla: "V",
            texto: "Exultai e alegrai-vos, ó Virgem Maria, aleluia.",
          },
          {
            tipo: "versiculo",
            sigla: "R",
            texto: "Porque o Senhor ressuscitou verdadeiramente, aleluia.",
          },
          {
            tipo: "texto",
            paragrafos: [
              "<strong>Oremos:</strong> Ó Deus, que vos dignastes alegrar o mundo com a ressurreição do vosso Filho Jesus Cristo, Senhor nosso, concedei-nos, vos suplicamos, que por sua Mãe, a Virgem Maria, alcancemos as alegrias da vida eterna. Por Cristo, Senhor nosso.",
            ],
            capitular: false,
          },
          {
            tipo: "amem",
          },
        ],
      },
      {
        id: "memorare",
        titulo: "Lembrai-vos",
        latim: "Memorare",
        blocos: [
          {
            tipo: "texto",
            paragrafos: [
              "Lembrai-vos, ó piíssima Virgem Maria, que nunca se ouviu dizer que algum daqueles que tenham recorrido à vossa proteção, implorado a vossa assistência e reclamado o vosso socorro, fosse por vós desamparado.",
              "Animado eu, pois, com igual confiança, a vós, Virgem entre todas singular, como a Mãe recorro; de vós me valho, e gemendo sob o peso dos meus pecados me prostro a vossos pés.",
              "Não desprezeis as minhas súplicas, ó Mãe do Verbo encarnado, mas dignai-vos ouvi-las propícia e alcançar-me o que vos rogo.",
            ],
            capitular: true,
          },
          {
            tipo: "amem",
          },
        ],
      },
      {
        id: "magnificat",
        titulo: "Magnificat",
        latim: "Canticum Beatæ Mariæ Virginis",
        blocos: [
          {
            tipo: "rubrica",
            texto: "Cântico de Nossa Senhora (Lc 1, 46-55).",
          },
          {
            tipo: "texto",
            paragrafos: [
              "A minha alma engrandece ao Senhor,<br>e meu espírito se alegra em Deus, meu Salvador,<br>porque olhou para a humildade de sua serva.",
              "Doravante todas as gerações me chamarão bem-aventurada,<br>porque o Todo-poderoso fez em mim maravilhas;<br>Santo é o seu nome.",
              "A sua misericórdia se estende de geração em geração<br>sobre aqueles que o temem.",
              "Manifestou o poder do seu braço:<br>dispersou os soberbos de coração.",
              "Derrubou os poderosos de seus tronos<br>e exaltou os humildes.",
              "Encheu de bens os famintos<br>e despediu os ricos de mãos vazias.",
              "Socorreu Israel, seu servo,<br>lembrando-se de sua misericórdia,<br>conforme prometera a nossos pais,<br>em favor de Abraão e de sua descendência, para sempre.",
            ],
            capitular: true,
          },
          {
            tipo: "amem",
          },
        ],
      },
    ],
  },
  {
    id: "espirito-santo",
    titulo: "Ao Espírito Santo",
    latim: "Ad Spiritum Sanctum",
    oracoes: [
      {
        id: "veni-creator",
        titulo: "Veni Creator Spiritus",
        latim: "Hymnus ad Spiritum Sanctum",
        blocos: [
          {
            tipo: "texto",
            paragrafos: [
              "Veni, Creator Spiritus,<br>mentes tuorum visita,<br>imple superna gratia<br>quae tu creasti pectora.",
              "Qui diceris Paraclitus,<br>altissimi donum Dei,<br>fons vivus, ignis, caritas,<br>et spiritalis unctio.",
              "Tu septiformis munere,<br>digitus paternae dexterae,<br>tu rite promissum Patris,<br>sermone ditans guttura.",
              "Accende lumen sensibus,<br>infunde amorem cordibus,<br>infirma nostri corporis<br>virtute firmans perpeti.",
              "Hostem repellas longius,<br>pacemque dones protinus;<br>ductore sic te praevio<br>vitemus omne noxium.",
              "Per te sciamus da Patrem,<br>noscamus atque Filium,<br>teque utriusque Spiritum<br>credamus omni tempore.",
              "Deo Patri sit gloria,<br>et Filio, qui a mortuis<br>surrexit, ac Paraclito,<br>in saeculorum saecula.",
            ],
            capitular: true,
          },
          {
            tipo: "amem",
          },
        ],
      },
      {
        id: "vinde-espirito",
        titulo: "Vinde Espírito Santo",
        latim: "Veni Sancte Spiritus",
        blocos: [
          {
            tipo: "texto",
            paragrafos: [
              "Vinde, Espírito Santo,<br>enchei os corações dos vossos fiéis<br>e acendei neles o fogo do vosso amor.",
              "Enviai o vosso Espírito<br>e tudo será criado,<br>e renovareis a face da terra.",
              "Oremos:<br>Ó Deus, que instruístes os corações dos vossos fiéis<br>com a luz do Espírito Santo,<br>fazei que apreciemos retamente todas as coisas<br>segundo o mesmo Espírito<br>e gozemos sempre da sua consolação.<br>Por Cristo, Senhor nosso.",
            ],
            capitular: true,
          },
          {
            tipo: "amem",
          },
        ],
      },
    ],
  },
  {
    id: "eucaristicas",
    titulo: "Eucarísticas e da Missa",
    latim: "Ad SS. Eucharistiam et Missam",
    oracoes: [
      {
        id: "sao-tomas",
        titulo: "Preparação para a Missa",
        latim: "Oratio S. Thomæ Aquinatis ante Missam",
        blocos: [
          {
            tipo: "texto",
            paragrafos: [
              "Deus eterno e todo-poderoso, eis que me aproximo do sacramento do vosso Filho único, nosso Senhor Jesus Cristo. Aproximo-me como doente do médico da vida, como impuro da fonte da misericórdia, como cego da luz da eterna clareza, como pobre e indigente do Senhor do céu e da terra.",
              "Rogo, pois, à vossa infinita generosidade que vos digneis curar minha enfermidade, lavar minha impureza, iluminar minha cegueira, enriquecer minha pobreza e vestir minha nudez, para que eu receba o Pão dos anjos, o Rei dos reis e o Senhor dos senhores, com tanta reverência e humildade, com tanta contrição e devoção, com tanta pureza e fé, com tal propósito e intenção, como convém à salvação da minha alma.",
            ],
            capitular: true,
          },
          {
            tipo: "amem",
          },
        ],
      },
      {
        id: "alma-de-cristo",
        titulo: "Alma de Cristo",
        latim: "Anima Christi",
        blocos: [
          {
            tipo: "texto",
            paragrafos: [
              "Alma de Cristo, santificai-me.<br>Corpo de Cristo, salvai-me.<br>Sangue de Cristo, inebriai-me.<br>Água do lado de Cristo, lavai-me.<br>Paixão de Cristo, confortai-me.<br>Ó bom Jesus, ouvi-me.<br>Dentro de vossas chagas, escondei-me.<br>Não permitais que eu me separe de vós.<br>Do espírito maligno defendei-me.<br>Na hora da minha morte chamai-me.<br>E mandai-me ir para vós,<br>para que com os vossos santos vos louve<br>por todos os séculos dos séculos.",
            ],
            capitular: true,
          },
          {
            tipo: "amem",
          },
        ],
      },
      {
        id: "adoro-te",
        titulo: "Adoro te Devote",
        latim: "Hymnus Eucharisticus",
        blocos: [
          {
            tipo: "texto",
            paragrafos: [
              "Adoro te devote, latens Deitas,<br>quae sub his figuris vere latitas;<br>tibi se cor meum totum subiicit,<br>quia te contemplans totum deficit.",
              "Visus, tactus, gustus in te fallitur,<br>sed auditu solo tuto creditur;<br>credo quidquid dixit Dei Filius,<br>nil hoc verbo veritatis verius.",
              "In cruce latebat sola Deitas,<br>at hic latet simul et humanitas;<br>ambo tamen credens atque confitens,<br>peto quod petivit latro paenitens.",
              "Plagas, sicut Thomas, non intueor;<br>Deum tamen meum te confiteor;<br>fac me tibi semper magis credere,<br>in te spem habere, te diligere.",
              "O memoriale mortis Domini,<br>panis vivus, vitam praestans homini,<br>praesta meae menti de te vivere,<br>et te illi semper dulce sapere.",
              "Pie pellicane, Iesu Domine,<br>me immundum munda tuo sanguine,<br>cuius una stilla salvum facere<br>totum mundum quit ab omni scelere.",
              "Iesu, quem velatum nunc aspicio,<br>oro fiat illud quod tam sitio:<br>ut te revelata cernens facie,<br>visu sim beatus tuae gloriae.",
            ],
            capitular: true,
          },
          {
            tipo: "amem",
          },
        ],
      },
      {
        id: "tantum-ergo",
        titulo: "Tão Sublime Sacramento",
        latim: "Tantum Ergo Sacramentum",
        blocos: [
          {
            tipo: "texto",
            paragrafos: [
              "Tão sublime Sacramento, adoremos neste altar,<br>Pois o Antigo Testamento deu ao Novo seu lugar.<br>Venha a Fé por suplemento os sentidos completar.",
              "Ao eterno Pai cantemos e a Jesus, o Salvador.<br>Ao Espírito exaltemos, na Trindade eterno amor.<br>Ao Deus Uno, e Trino, demos a alegria do louvor.",
            ],
            capitular: true,
          },
          {
            tipo: "versiculo",
            sigla: "V",
            texto: "Do céu lhes destes o Pão.",
          },
          {
            tipo: "versiculo",
            sigla: "R",
            texto: "Que contém todo o sabor.",
          },
          {
            tipo: "amem",
          },
        ],
      },
    ],
  },
  {
    id: "anjos-e-santos",
    titulo: "Anjos e Santos",
    latim: "Ad Angelos et Sanctos",
    oracoes: [
      {
        id: "santo-anjo",
        titulo: "Santo Anjo",
        latim: "Angele Dei",
        blocos: [
          {
            tipo: "texto",
            paragrafos: [
              "Santo Anjo do Senhor,<br>meu zeloso guardador,<br>pois que a ti me confiou<br>a piedade divina,<br>sempre me rege,<br>guarda,<br>governa<br>e ilumina.",
            ],
            capitular: true,
          },
          {
            tipo: "amem",
          },
          {
            tipo: "detalhes",
            resumo: "Ver em Latim",
            blocos: [
              {
                tipo: "texto",
                paragrafos: [
                  "Angele Dei,<br>qui custos es mei,<br>me tibi commissum pietate superna,<br>illumina, custodi,<br>rege et guberna.<br>Amen.",
                ],
                capitular: false,
              },
            ],
          },
        ],
      },
      {
        id: "sao-miguel",
        titulo: "Oração a São Miguel Arcanjo",
        latim: "Oratio ad Sanctum Michaelem Archangelum",
        blocos: [
          {
            tipo: "texto",
            paragrafos: [
              "São Miguel Arcanjo, defendei-nos no combate.<br>Sede nosso refúgio contra as maldades e ciladas do demônio.<br>Ordene-lhe Deus, instantemente o pedimos;<br>e vós, Príncipe da milícia celeste,<br>pelo poder divino, precipitai no inferno a Satanás<br>e aos outros espíritos malignos<br>que andam pelo mundo para perder as almas.",
            ],
            capitular: true,
          },
          {
            tipo: "amem",
          },
        ],
      },
      {
        id: "sao-jose",
        titulo: "A Vós, São José",
        latim: "Ad Te, Beate Ioseph",
        blocos: [
          {
            tipo: "texto",
            paragrafos: [
              "A vós, São José, recorremos em nossa tribulação e, depois de implorarmos o auxílio de vossa santíssima Esposa, cheios de confiança solicitamos também o vosso patrocínio.",
              "Pelo laço sagrado de caridade que vos uniu à Virgem Imaculada, Mãe de Deus, e pelo amor paternal que tivestes ao Menino Jesus, ardentemente vos suplicamos que lanceis um olhar favorável sobre a herança que Jesus Cristo conquistou com seu Sangue e nos assistais em nossas necessidades com o vosso auxílio e poder.",
              "Protegei, ó guarda providente da Sagrada Família, a família eleita de Jesus Cristo; afastai para longe de nós todo o erro e corrupção; assisti-nos do alto do céu, ó nosso fortíssimo sustentáculo, na luta contra o poder das trevas; e, assim como outrora livrastes o Menino Jesus do perigo de morte, defendei agora a Santa Igreja de Deus das ciladas do inimigo e de toda adversidade.",
              "Amparai a cada um de nós com vosso constante patrocínio, a fim de que, a vosso exemplo e sustentados com vosso auxílio, possamos viver virtuosamente, morrer piedosamente e alcançar no céu a eterna bem-aventurança.",
            ],
            capitular: true,
          },
          {
            tipo: "amem",
          },
        ],
      },
    ],
  },
  {
    id: "jaculatorias",
    titulo: "Jaculatórias",
    latim: "Jaculatoriae",
    oracoes: [],
    descricao: "Pequenas elevações da mente a Deus para o decorrer do dia.",
    jaculatorias: [
      {
        texto: "Jesus, Maria, José, eu vos dou meu coração e minha alma.",
        nota: "Indulgência Parcial",
      },
      {
        texto: "Ó Jesus, manso e humilde de coração, fazei o nosso coração semelhante ao vosso.",
        nota: "Sagrado Coração",
      },
      {
        texto: "Ó Maria, concebida sem pecado, rogai por nós que recorremos a vós.",
        nota: "Medalha Milagrosa",
      },
      {
        texto:
          "Ó meu Jesus, perdoai-nos, livrai-nos do fogo do inferno, levai as almas todas para o céu e socorrei principalmente as que mais precisarem.",
        nota: "Oração de Fátima",
      },
      {
        texto: "Graças e louvores se deem a todo o momento, ao Santíssimo e Diviníssimo Sacramento.",
        nota: "Louvor Eucarístico",
      },
      {
        texto: "Senhor Jesus Cristo, Filho de Deus, tende piedade de mim, pecador.",
        nota: "Oração de Jesus (Oriente)",
      },
    ],
  },
  {
    id: "defuntos",
    titulo: "Pelos Defuntos",
    latim: "Pro Fidelibus Defunctis",
    oracoes: [
      {
        id: "requiem",
        titulo: "Oração pelas Almas",
        latim: "Requiem Aeternam",
        blocos: [
          {
            tipo: "rubrica",
            texto: "Garante-se indulgência ao rezar ao passar por um cemitério.",
          },
          {
            tipo: "versiculo",
            sigla: "V",
            texto: "Dai-lhes, Senhor, o repouso eterno.",
          },
          {
            tipo: "versiculo",
            sigla: "R",
            texto: "E brilhe para eles a vossa luz.",
          },
          {
            tipo: "versiculo",
            sigla: "V",
            texto: "Descansem em paz.",
          },
          {
            tipo: "versiculo",
            sigla: "R",
            texto: "Amém.",
          },
        ],
      },
    ],
  },
];
