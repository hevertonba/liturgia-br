// Gerado por scripts/migracao/via-sacra.mjs a partir de content/blogger-raw/viasacra.html.
// Meditações e orações de Santo Afonso Maria de Ligório; estrofes do Stabat Mater.

export type Estacao = {
  numero: number;
  rotulo: string;
  titulo: string;
  escritura: string;
  referencia: string;
  /** Parágrafos com a marcação mínima aceita por <TextoRico>. */
  meditacao: string[];
  oracao: string;
  /** Estrofe do Stabat Mater cantada nesta estação (versos). */
  stabat: string[];
  imagem: string;
};

export const ESTACOES: Estacao[] = [
  {
    numero: 0,
    rotulo: "Abertura",
    titulo: "Oração Preparatória",
    escritura:
      "Vinde a mim, todos vós que estais cansados e oprimidos, e eu vos aliviarei. Tomai sobre vós o meu jugo e aprendei de mim.",
    referencia: "Mateus 11, 28-29",
    meditacao: [
      "Meu Senhor Jesus Cristo, Vós fizestes esta jornada para morrer por mim com amor inefável, e eu tantas vezes Vos abandonei indignamente; mas agora eu Vos amo de todo o coração e, porque Vos amo, me arrependo sinceramente de Vos ter ofendido. Perdoai-me, meu Deus, e permiti-me acompanhar-Vos nesta jornada sagrada.",
      "Vós ides morrer por meu amor; eu desejo também, meu amado Redentor, morrer para o pecado e viver somente para Vós. Que cada estação deste caminho seja uma meditação profunda e um propósito firme de conversão.",
    ],
    oracao:
      "Meu Jesus, perdoai-me; quero viver e morrer sempre unido a Vós. Concedei-me a graça de percorrer este caminho com coração contrito e humilhado.",
    stabat: [],
    imagem:
      "https://blogger.googleusercontent.com/img/b/R29vZ2xl/AVvXsEgd9glKS4Cfofc-OizUiRfzJC_eJrC0a8QV4UqK45azN7r1WOgCdeCLSv9MuVRAjB-UeTOccXNlJG824fIvey1eHFUg9j26B-LhVncHT4kMRBI3iFbp0P7j0EPl4RC0KDdeWqvBpA26DKs/s1600/Baltasar+de+Echave+Orio+-+The+Prayer+in+the+Garden.jpg",
  },
  {
    numero: 1,
    rotulo: "I Estação",
    titulo: "Jesus é condenado à morte",
    escritura:
      "Pilatos disse-lhes: 'Que farei então de Jesus, chamado Cristo?' Todos responderam: 'Seja crucificado!' E Pilatos, querendo agradar à multidão, soltou Barrabás e, após mandar flagelar Jesus, entregou-O para ser crucificado.",
    referencia: "Mateus 27, 22; Marcos 15, 15",
    meditacao: [
      "Considera como Jesus Cristo, depois de ter sido preso no Horto das Oliveiras, levado diante de Anás, Caifás, Herodes e Pilatos, flagelado com violência brutal, coroado de espinhos e esbofeteado pelos soldados, foi injustamente condenado por Pilatos a morrer na cruz.",
      "Pilatos, covardemente, lavou as mãos diante do povo, recusando-se a exercer a justiça que reconhecia ser devida ao inocente. Jesus escuta a sentença de morte com semblante sereno e a aceita voluntariamente, pois era este o desígnio eterno do Pai para a salvação do mundo. O Cordeiro de Deus, que tira o pecado do mundo, aceita ser imolado.",
    ],
    oracao:
      "Meu adorável Jesus, não foi Pilatos, não; foram os meus pecados que Vos condenaram à morte. Pelos méritos desta injusta condenação, peço-Vos que me assistais na hora em que minha alma comparecer diante do vosso tribunal. Amo-Vos, meu Jesus, e me arrependo de Vos ter ofendido.",
    stabat: ["A morrer crucificado,", "Teu Jesus é condenado", "Por teus crimes, pecador"],
    imagem: "https://www.porciunculaniteroi.com.br/wp-content/uploads/2017/04/via-sacra_1a_estacao.jpg",
  },
  {
    numero: 2,
    rotulo: "II Estação",
    titulo: "Jesus carrega a sua cruz",
    escritura: "E Ele mesmo, carregando a sua cruz, saiu para o lugar chamado Calvário, que em hebraico se diz Gólgota.",
    referencia: "João 19, 17",
    meditacao: [
      "Considera Jesus que, tomando a pesada cruz sobre os ombros já lacerados pelos açoites, lembra-Se de ti e oferece por ti a Deus Pai a morte que vai sofrer. O peso da madeira é insignificante perto do peso das iniquidades da humanidade inteira, que Ele carrega como o novo Adão.",
      'Aquela cruz é simultaneamente instrumento de suplício e trono de glória. Jesus não recua, não pede misericórdia aos carrascos: avança em direção ao Calvário com a majestade de quem vai reinar. "Maldito todo aquele que for pendurado no madeiro" — e Ele se fez maldição por nós, para que fôssemos remidos.',
    ],
    oracao:
      "Meu amabilíssimo Jesus, abraço todas as tribulações que me destinastes até à morte; e Vos rogo, pelos méritos da pena que sofrestes levando a vossa cruz, que me deis a graça de levar a minha com plena paciência, resignação e amor.",
    stabat: ["Com a cruz é carregado", "E do peso acabrunhado,", "Vai morrer por teu amor"],
    imagem: "https://www.porciunculaniteroi.com.br/wp-content/uploads/2017/04/via-sacra_2a_estacao.jpg",
  },
  {
    numero: 3,
    rotulo: "III Estação",
    titulo: "Jesus cai pela primeira vez",
    escritura:
      "Ele tomou sobre si as nossas enfermidades, e as nossas dores levou sobre si; e nós O reputávamos por aflito, ferido de Deus e oprimido.",
    referencia: "Isaías 53, 4",
    meditacao: [
      "Considera a primeira queda de Jesus sob a cruz. Ele tinha a carne despedaçada pelos açoites, a cabeça coroada de espinhos, e havia derramado muito sangue. Estava tão fraco que mal podia caminhar, mas a fúria dos soldados O empurra até que Ele cai com a cruz sobre o chão pedregoso.",
      "Mas considera também: Jesus cai, e levanta. Não há queda que detenha o Redentor. Cada queda Sua é ensinamento: o pecador pode sempre levantar-se, porque a Misericórdia divina o precede. A queda não é o fim — é a oportunidade da ressurreição interior.",
    ],
    oracao:
      "Meu amado Jesus, não é o peso da cruz, mas o peso dos meus pecados que Vos fez cair. Pelos méritos desta vossa primeira queda, livrai-me da desgraça de cair em pecado mortal; e se já caí, dai-me a graça de me levantar imediatamente pelo arrependimento sincero.",
    stabat: ["Pela cruz tão oprimido,", "Cai Jesus, desfalecido,", "Pela tua salvação."],
    imagem: "https://www.porciunculaniteroi.com.br/wp-content/uploads/2017/04/via-sacra_3a_estacao.jpg",
  },
  {
    numero: 4,
    rotulo: "IV Estação",
    titulo: "Jesus encontra Sua Mãe",
    escritura:
      "Simeão disse a Maria: 'E a ti, uma espada traspassará a tua alma, para que os pensamentos de muitos corações sejam revelados'.",
    referencia: "Lucas 2, 35",
    meditacao: [
      'Considera o encontro do Filho e da Mãe no caminho do Calvário. Maria, que O recebera na Anunciação com um "sim" que abalou o cosmos, estava ali, como sempre, fiel. Não fugiu, não desfaleceu — se manteve erguida, co-redentora, unindo seu sofrimento ao do Filho.',
      "Eles se olharam, e os seus olhares foram como espadas a ferir de dor os seus corações amantes. Nenhuma palavra foi necessária: o amor profundo comunica-se no silêncio. Maria oferece o seu Filho ao Pai, e Jesus oferece a Sua Mãe à Igreja, como nossa Mãe e advogada.",
    ],
    oracao:
      "Meu amantíssimo Jesus, pela pena que sofrestes neste encontro, concedei-me a graça de ser sempre verdadeiramente devoto da vossa Santíssima Mãe. E Vós, minha Rainha Dolorosa, alcançai-me uma contínua e terna lembrança da Paixão do vosso amado Filho.",
    stabat: ["De Maria lacrimosa,", "Sua mãe tão dolorosa,", "Vê a imensa compaixão."],
    imagem: "https://www.porciunculaniteroi.com.br/wp-content/uploads/2017/04/via-sacra_4a_estacao.jpg",
  },
  {
    numero: 5,
    rotulo: "V Estação",
    titulo: "O Cireneu ajuda Jesus",
    escritura:
      "E, quando O levavam, agarraram um certo Simão, cireneu, que vinha do campo, e puseram-Lhe a cruz às costas, para que a levasse após Jesus.",
    referencia: "Lucas 23, 26",
    meditacao: [
      "Considera como os soldados, vendo que Jesus desfalecia a cada passo, temeram que morresse no caminho antes de chegar ao Calvário. Por isso, constrangeram Simão de Cirene a carregar a cruz atrás d'Ele. Simão não ofereceu voluntariamente — foi compelido. No entanto, esse encontro forçado tornou-se graça.",
      'Jesus recebe a ajuda com gratidão. No mistério da Cruz, ninguém carrega sozinho. O Cireneu é figura de cada cristão chamado a "completar em sua carne o que falta às tribulações de Cristo" (Col 1, 24) — a participar no sofrimento redentor, não como punição, mas como comunhão de amor.',
    ],
    oracao:
      "Meu dulcíssimo Jesus, não recuso a cruz que me destinastes; eu a aceito e abraço. Aceito a morte com todas as dores que a acompanharão. Uno-a à vossa morte e ofereço-a a Vós, meu Deus, em expiação pelos meus pecados e pelos do mundo.",
    stabat: ["Em extremo desmaiado,", "Deve auxílio, tão cansado,", "Receber do Cirineu."],
    imagem: "https://www.porciunculaniteroi.com.br/wp-content/uploads/2017/04/via-sacra_5a_estacao.jpg",
  },
  {
    numero: 6,
    rotulo: "VI Estação",
    titulo: "Verônica enxuga o rosto de Jesus",
    escritura:
      "O seu aspecto não era o de um homem, e a sua figura não era a dos filhos dos homens. Ele não tinha beleza nem formosura alguma.",
    referencia: "Isaías 52, 14; 53, 2",
    meditacao: [
      "Considera a coragem heroica desta santa mulher que, vendo Jesus exausto e com o rosto coberto de suor, saliva, sangue e escarro, avançou entre os soldados e O enxugou com o seu véu. Em troca deste ato de amor, Jesus gravou a Sua imagem sagrada no linho.",
      'O rosto de Jesus desfigurado é o rosto de cada homem e mulher que sofre injustamente. Aquilo que fazemos "a um destes pequeninos", fazemos ao próprio Cristo (Mt 25). Verônica nos ensina que o gesto de amor concreto — por menor que pareça — é sempre recompensado pela impressão de Cristo na alma.',
    ],
    oracao:
      "Meu amado Jesus, o vosso rosto era dantes belíssimo; agora, porém, está desfigurado por minhas culpas. A minha alma era bela pela graça, mas eu a desfigurei com os meus pecados. Lavai-a, Senhor, com o vosso Sangue preciosíssimo e devolvei-lhe a beleza original.",
    stabat: ["O Seu rosto ensanguentado,", "Por Verônica enxugado,", "Eis no pano apareceu."],
    imagem: "https://www.porciunculaniteroi.com.br/wp-content/uploads/2017/04/via-sacra_6a_estacao.jpg",
  },
  {
    numero: 7,
    rotulo: "VII Estação",
    titulo: "Jesus cai pela segunda vez",
    escritura:
      "Mas Ele foi ferido por causa das nossas transgressões, e moído por causa das nossas iniquidades; o castigo que nos traz a paz estava sobre Ele, e pelas suas chagas fomos sarados.",
    referencia: "Isaías 53, 5",
    meditacao: [
      "Considera a segunda queda de Jesus. A dor renova-se nas feridas já abertas, especialmente nos joelhos e nas mãos. O chão pedregoso recebe novamente o corpo do Redentor. Os soldados com brutalidade O compelem a levantar-Se.",
      "Jesus cai pela segunda vez porque o peso dos pecados de cada reincidente — de cada alma que volta àquilo que prometeu abandonar — se acrescenta à cruz. Quantas vezes nós mesmos caímos, depois de havermos prometido conversão? Jesus cai por nós, e ao levantar-Se recusando o desânimo, ensina-nos que a perseverança é virtude maior que a perfeição nunca alcançada.",
    ],
    oracao:
      "Meu mansíssimo Jesus, quantas vezes Vós me perdoastes e eu tornei a cair! Pelos méritos desta nova queda, concedei-me as forças necessárias para perseverar fielmente na vossa graça até ao fim da vida.",
    stabat: ["Outra vez desfalecido,", "Pelas dores abatido,", "Cai em terra o Salvador."],
    imagem: "https://www.porciunculaniteroi.com.br/wp-content/uploads/2017/04/via-sacra_7a_estacao.jpg",
  },
  {
    numero: 8,
    rotulo: "VIII Estação",
    titulo: "Jesus consola as mulheres de Jerusalém",
    escritura:
      "Jesus, porém, voltando-se para elas, disse: 'Filhas de Jerusalém, não choreis por mim; chorai antes por vós mesmas e por vossos filhos'.",
    referencia: "Lucas 23, 28",
    meditacao: [
      "Considera como estas mulheres choravam de compaixão ao verem Jesus num estado tão lastimoso, com o rosto banhado de sangue, os ombros feridos, os pés tropeçando. Jesus — em meio à Sua própria agonia — interrompe o caminho para lhes dirigir palavras de misericórdia e profecia.",
      "Ele não recebe o choro delas como conforto para Si, mas o redireciona: o verdadeiro choro deve ser pela conversão, pelo pecado que condena as almas. É lição perene: a compaixão sentimental que não converte nada muda; só o arrependimento verdadeiro é fruto do encontro com o Cristo sofredor.",
    ],
    oracao:
      "Meu aflito Jesus, eu choro as ofensas que Vos fiz, porque me tornaram merecedor do inferno; e muito mais, porque Vos desgostaram a Vós, que sois o meu sumo Bem e mereceis todo o meu amor.",
    stabat: ["Das matronas piedosas,", "De Sião filhas chorosas,", "É Jesus consolador."],
    imagem: "https://www.porciunculaniteroi.com.br/wp-content/uploads/2017/04/via-sacra_8a_estacao.jpg",
  },
  {
    numero: 9,
    rotulo: "IX Estação",
    titulo: "Jesus cai pela terceira vez",
    escritura: "Fui humilhado até ao extremo; vivifica-me, Senhor, segundo a tua palavra.",
    referencia: "Salmo 119, 107",
    meditacao: [
      "Considera a terceira e última queda de Jesus. Chegou ao pé do Monte Calvário; a fraqueza chegou ao extremo do extremo. O sangue perdido é imenso. A crueldade dos carrascos, contudo, não tem piedade — forçam-No a levantar para que o espetáculo da crucificação não seja privado ao povo.",
      'Esta terceira queda representa os que, mesmo conhecendo a fé, caem pela terceira, pela décima, pela centésima vez. Jesus não Se recusa a levantá-los. O número de vezes que nos levantamos é sempre igual ao número de vezes que caímos mais um — porque a misericórdia de Deus é sempre o "mais um" que falta.',
    ],
    oracao:
      "Meu ultrajado Jesus, pelos méritos desta extrema fraqueza que sofrestes a caminho do Calvário, dai-me o conforto e a força para vencer os respeitos humanos, os maus hábitos e tudo o que me afasta de Vós.",
    stabat: ["Cai, terceira vez prostrado,", "Pelo peso redobrado,", "Dos pecados e da cruz."],
    imagem: "https://www.porciunculaniteroi.com.br/wp-content/uploads/2017/04/via-sacra_9a_estacao-1.jpg",
  },
  {
    numero: 10,
    rotulo: "X Estação",
    titulo: "Jesus é despojado de suas vestes",
    escritura: "Repartiram entre si as minhas vestes, e deitaram sortes sobre a minha túnica.",
    referencia: "João 19, 24; Salmo 22, 19",
    meditacao: [
      "Considera a violência com que os algozes arrancaram as vestes de Jesus. A túnica interior, tecida sem costura — tradição diz que foi feita pelas mãos de Maria — estava colada às chagas da flagelação. Ao arrancarem-na, rasgaram novamente a carne já martirizada.",
      "Jesus, o Rei do universo, é exposto nu diante dos Seus inimigos e de Sua Mãe. Em Sua nudez, Ele assume a miséria radical do homem expulso do Paraíso, que percebeu a própria nudez. O que Adão tentou esconder com folhas de figueira, Cristo redime com a nudez do Calvário, restituindo a dignidade à natureza humana.",
    ],
    oracao:
      "Meu inocente Jesus, pelos méritos da dor que padecestes neste despojamento, ajudai-me a desprender-me de todos os afetos desordenados às coisas criadas, para colocar todo o meu amor em Vós, que sois o único verdadeiramente digno de ser amado.",
    stabat: ["Dos vestidos despojado,", "Por verdugos maltratado,", "Eu Vos vejo, meu Jesus."],
    imagem: "https://www.porciunculaniteroi.com.br/wp-content/uploads/2017/04/via-sacra_10a_estacao.jpg",
  },
  {
    numero: 11,
    rotulo: "XI Estação",
    titulo: "Jesus é pregado na cruz",
    escritura:
      "E, quando chegaram ao lugar chamado a Caveira, ali O crucificaram, e os malfeitores: um à direita e outro à esquerda.",
    referencia: "Lucas 23, 33",
    meditacao: [
      "Considera como Jesus, deitado sobre a madeira da cruz, estende os braços e oferece ao Eterno Pai o sacrifício de Si mesmo pela salvação de toda a humanidade. Os cravos são introduzidos nas palmas das mãos e nos pés com golpes de martelo; cada golpe ecoa pela eternidade.",
      "Depois levantam a cruz e a encaixam no buraco preparado no solo, e o peso de todo o corpo se concentra nas chagas das mãos e dos pés. Jesus agonizará assim por três longas horas. E em meio a essa tortura, abre os braços ao mundo inteiro — o gesto do abraço eterno, o abraço que nenhum pecado e nenhuma distância podem impedir.",
    ],
    oracao:
      "Meu desprezado Jesus, pregai o meu coração aos vossos pés sagrados, para que fique sempre convosco a amar-Vos e nunca mais Vos abandone por nenhuma paixão ou temor humano.",
    stabat: ["Sois por mim à cruz pregado,", "Insultado, blasfemado,", "Com cegueira e com furor."],
    imagem: "https://www.porciunculaniteroi.com.br/wp-content/uploads/2017/04/via-sacra_11a_estacao.jpg",
  },
  {
    numero: 12,
    rotulo: "XII Estação",
    titulo: "Jesus morre na cruz",
    escritura:
      "E Jesus, clamando com grande voz, disse: 'Pai, nas tuas mãos entrego o meu espírito'. E, havendo dito isto, expirou. O véu do Templo rasgou-se ao meio.",
    referencia: "Lucas 23, 46; Mateus 27, 51",
    meditacao: [
      "Considera como Jesus, após três horas de agonia indescritível na cruz — durante as quais perdoa os seus algozes, acolhe o bom ladrão no Paraíso, confia João a Maria e Maria a João, clama o abandono do Salmo 22, e exprime sede —, consumido pelas dores e pelo amor, abandona o Seu Espírito nas mãos do Pai.",
      'No momento de Sua morte, o véu do Templo rasga-se do alto a baixo: o acesso ao Santo dos Santos, reservado ao sumo sacerdote uma vez por ano, está agora aberto a toda a humanidade. O Cordeiro foi imolado, o sacrifício perfeito foi oferecido, a aliança eterna foi selada com o Sangue de Deus. "Está consumado."',
    ],
    oracao:
      "Meu morto Jesus, beijo devotamente a cruz em que morrestes por meu amor. Peço-Vos, pelos méritos da Vossa morte, que me deis a graça de morrer abraçado a Vós, com o coração transpassado de dor pelos meus pecados e ardendo em amor por Vós.",
    stabat: ["Por meus crimes padecestes,", "Meu Jesus, por mim morrestes,", "Como é grande a minha dor."],
    imagem: "https://www.porciunculaniteroi.com.br/wp-content/uploads/2017/04/via-sacra_12a_estacao.jpg",
  },
  {
    numero: 13,
    rotulo: "XIII Estação",
    titulo: "Jesus é descido da cruz",
    escritura:
      "E, chegada a tarde, José de Arimateia, membro nobre do conselho, pediu o corpo de Jesus a Pilatos. Pilatos mandou que lho entregassem.",
    referencia: "Marcos 15, 43-45",
    meditacao: [
      "Considera como, depois da morte do Senhor, dois discípulos corajosos — José de Arimateia e Nicodemos — desceram da cruz o corpo sagrado e O colocaram nos braços de Sua Mãe. Maria O recebe com ternura que nenhuma palavra humana pode descrever.",
      "Este é o momento da Pietà — a Virgem segura nos braços o mesmo Corpo que carregara no ventre durante nove meses. O círculo se fecha: o Filho que nascera de Maria volta aos braços de Maria. Mas desta vez não é para crescer e partir — é para ser sepultado e ressurgir. Aquele corpo morto é a semente que precisa ser enterrada para frutificar centuplamente.",
    ],
    oracao:
      "Ó Mãe das Dores, pelo amor deste Filho que nos destes, acolhei-me por vosso servo e rogai por mim a Ele. E Vós, meu Redentor, já que morrestes por mim, permiti-me viver somente para Vós e morrer em vossos braços.",
    stabat: ["Do madeiro Vos tiraram", "E nos braços Vos deixaram", "De Maria, que aflição."],
    imagem: "https://www.porciunculaniteroi.com.br/wp-content/uploads/2017/04/via-sacra_13a_estacao.jpg",
  },
  {
    numero: 14,
    rotulo: "XIV Estação",
    titulo: "Jesus é sepultado",
    escritura:
      "E tomou o corpo, envolveu-o num lençol limpo de linho, e o depositou no seu sepulcro novo, que havia aberto na rocha; e rolou uma grande pedra à porta do sepulcro.",
    referencia: "Mateus 27, 59-60",
    meditacao: [
      "Considera como os discípulos levaram o corpo de Jesus para o sepulcro novo de José de Arimateia. As mulheres prepararam os aromas para a unção. Envolveram o corpo no linho e depositaram-no no frio da pedra. Rolaram a pedra e retiraram-se.",
      "O silêncio do Sábado Santo é o mais profundo silêncio da história. Parece que tudo acabou — que a morte venceu, que os poderosos triunfaram, que a esperança foi sepultada com o Mestre. Mas a pedra que fecha o sepulcro não pode conter o Autor da vida. Aquele grão de trigo que caiu na terra está prestes a brotar em ressurreição.",
    ],
    oracao:
      "Meu sepultado Jesus, beijo a pedra que Vos encerra. Mas Vós ressuscitastes ao terceiro dia e subistes ao Céu. Peço-Vos, por essa gloriosa Ressurreição, que me façais ressurgir à vida da graça agora e que me concedais ressuscitar convosco no último dia para estar eternamente em Vós.",
    stabat: ["No sepulcro Vos deixaram,", "Enterrado Vos choraram,", "Magoado o coração."],
    imagem: "https://www.porciunculaniteroi.com.br/wp-content/uploads/2017/04/via-sacra_14a_estacao.jpg",
  },
  {
    numero: 15,
    rotulo: "XV Estação",
    titulo: "Jesus ressuscita dos mortos",
    escritura:
      "Não está aqui; ressuscitou, como havia dito. Vinde ver o lugar onde estava. E, indo depressa, dizei a seus discípulos que Ele ressuscitou dos mortos.",
    referencia: "Mateus 28, 6-7",
    meditacao: [
      'No primeiro dia da semana, ao alvorecer, as mulheres foram ao sepulcro. Encontraram a pedra removida. Um anjo, vestido de branco, lhes disse: "Não temais. Vós buscais Jesus, o Nazareno, que foi crucificado. Ressuscitou! Não está aqui."',
      'A Ressurreição de Cristo não é apenas o epílogo feliz de uma tragédia — é o fundamento de toda a fé cristã. "Se Cristo não ressuscitou, vã é a nossa fé" (1Cor 15, 14). O Crucificado está vivo. As chagas glorificadas de Jesus são o eterno memorial de que o amor é mais forte que a morte, que o perdão vence o pecado, que a luz dissipa as trevas. A Via Crucis não termina no sepulcro — termina no jardim vazio, no "Alleluia" que nunca mais se cala.',
    ],
    oracao:
      "Cristo Ressuscitado, a Via Sacra que percorremos não foi somente meditação da morte — foi caminhada em direção à vida. Que as Vossas chagas glorificadas me lembrem eternamente do preço da minha redenção. Que a pedra removida do sepulcro seja também a pedra removida do meu coração endurecido. Aleluia!",
    stabat: ["Meu Jesus, por vossos passos,", "recebei em vossos braços,", "a mim, pobre pecador."],
    imagem: "https://www.porciunculaniteroi.com.br/wp-content/uploads/2017/04/via-sacra_15a_estacao.jpg",
  },
];

export const STABAT_MATER: { numero: string; latim: string[]; portugues: string[] }[] = [
  {
    numero: "I",
    latim: ["Stabat Mater dolorosa", "juxta crucem lacrimosa,", "dum pendebat Filius."],
    portugues: ["A Mãe, cheia de dores, estava", "junto à cruz, lacrimosa,", "enquanto o Filho ali pendia."],
  },
  {
    numero: "II",
    latim: ["Cuius animam gementem,", "contristatam et dolentem", "pertransivit gladius."],
    portugues: ["E a sua alma gemente,", "contristada e sofrente,", "uma espada transpassava."],
  },
  {
    numero: "III",
    latim: ["O quam tristis et afflicta", "fuit illa benedicta", "Mater Unigeniti!"],
    portugues: ["Ó quão triste e afligida", "estava aquela bendita", "Mãe do Filho Unigênito!"],
  },
  {
    numero: "IV",
    latim: ["Quae maerebat et dolebat,", "Pia Mater, dum videbat", "Nati poenas incliti."],
    portugues: ["Que se consumia de pesar", "e sofria, a Mãe piedosa,", "vendo as penas do ilustre Filho."],
  },
  {
    numero: "V",
    latim: ["Quis est homo qui non fleret,", "Matrem Christi si videret", "in tanto supplicio?"],
    portugues: ["Que homem não choraria", "vendo a Mãe de Cristo", "em tão grande suplício?"],
  },
  {
    numero: "VI",
    latim: ["Quis non posset contristari,", "Christi Matrem contemplari", "dolentem cum Filio?"],
    portugues: ["Quem não poderia contristar-se,", "ao contemplar a Mãe de Cristo", "sofrendo com o Filho?"],
  },
  {
    numero: "VII",
    latim: ["Pro peccatis suae gentis", "vidit Jesum in tormentis,", "et flagellis subditum."],
    portugues: ["Pelos pecados de seu povo", "viu Jesus em tormentos", "e submetido aos açoites."],
  },
  {
    numero: "VIII",
    latim: ["Vidit suum dulcem Natum", "moriendo desolatum,", "dum emisit spiritum."],
    portugues: ["Viu o seu doce Filho", "desolado ao morrer,", "quando entregou o espírito."],
  },
  {
    numero: "IX",
    latim: ["Eia, Mater, fons amoris,", "me sentire vim doloris", "fac, ut tecum lugeam."],
    portugues: ["Oh, Mãe, fonte de amor,", "faze-me sentir a força da dor,", "para que contigo eu sofra."],
  },
  {
    numero: "X",
    latim: ["Fac, ut ardeat cor meum", "in amando Christum Deum,", "ut sibi complaceam."],
    portugues: ["Faze que meu coração arda", "no amor a Cristo Deus,", "para que eu Lhe seja agradável."],
  },
  {
    numero: "XI",
    latim: ["Sancta Mater, istud agas,", "Crucifixi fige plagas", "cordi meo valide."],
    portugues: ["Santa Mãe, realiza isto:", "crava as chagas do Crucificado", "firmemente no meu coração."],
  },
  {
    numero: "XII",
    latim: ["Tui Nati vulnerati,", "tam dignati pro me pati,", "poenas mecum divide."],
    portugues: ["Partilha comigo as penas", "do teu Filho ferido,", "que se dignou tanto sofrer por mim."],
  },
  {
    numero: "XIII",
    latim: ["Fac me vere tecum flere,", "Crucifixo condolere,", "donec ego vixero."],
    portugues: ["Faze-me verdadeiramente chorar contigo,", "condoer-me com o Crucificado,", "enquanto eu viver."],
  },
  {
    numero: "XIV",
    latim: ["Juxta crucem tecum stare,", "et me tibi sociare", "in planctu desidero."],
    portugues: ["Desejo estar junto à cruz contigo", "e unir-me a ti", "no pranto."],
  },
  {
    numero: "XV",
    latim: ["Virgo virginum praeclara,", "mihi jam non sis amara,", "fac me tecum plangere."],
    portugues: ["Virgem excelsa entre as virgens,", "não me sejas mais amarga;", "faze-me chorar contigo."],
  },
  {
    numero: "XVI",
    latim: ["Fac, ut portem Christi mortem,", "passionis fac consortem,", "et plagas recolere."],
    portugues: ["Faze-me carregar a morte de Cristo,", "torna-me partícipe da Paixão", "e meditar em suas chagas."],
  },
  {
    numero: "XVII",
    latim: ["Fac me plagis vulnerari,", "fac me Cruce inebriari,", "et cruore Filii."],
    portugues: ["Faze-me ser ferido pelas chagas,", "faze-me embriagar pela Cruz", "e pelo sangue do Filho."],
  },
  {
    numero: "XVIII",
    latim: ["Inflammatus et accensus,", "per te, Virgo, sim defensus", "in die iudicii."],
    portugues: ["Inflamado e ardente,", "por ti, Virgem, seja eu defendido", "no dia do juízo."],
  },
  {
    numero: "XIX",
    latim: ["Fac me Cruce custodiri,", "morte Christi praemuniri,", "confoveri gratia."],
    portugues: ["Faze-me ser guardado pela Cruz,", "protegido pela morte de Cristo,", "amparado pela graça."],
  },
  {
    numero: "XX",
    latim: ["Quando corpus morietur,", "fac, ut animae donetur", "Paradisi gloria. Amen."],
    portugues: ["Quando o corpo morrer,", "faze que à alma seja concedida", "a glória do Paraíso. Amém."],
  },
];
