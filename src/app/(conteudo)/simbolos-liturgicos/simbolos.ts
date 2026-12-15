// Gerado por scripts/migracao/simbolos.mjs a partir de liturgia-br.blogspot.com/p/simbolos-liturgicos.html
// (acentos restaurados). Os textos usam <em> e <strong>, interpretados por TextoRico.
export type Categoria = "cristologico" | "trinitario" | "eucaristico" | "mariano" | "escatologico" | "numerologico";
export type Simbolo = {
  id: string;
  categoria: Categoria;
  nome: string;
  latim: string;
  glifo: string;
  imagem?: string;
  resumo: string;
  descricao: string[];
  biblia?: { referencias: string[]; texto: string };
  patristica?: string;
  liturgia?: { texto: string; usos: string[] };
};

export const CATEGORIAS: Record<Categoria, { rotulo: string; icone: string; descricao: string }> = {
  "cristologico": {
    "rotulo": "Cristológicos",
    "icone": "fas fa-cross",
    "descricao": "Símbolos de Jesus Cristo"
  },
  "trinitario": {
    "rotulo": "Trinitários",
    "icone": "fas fa-infinity",
    "descricao": "O mistério da Santíssima Trindade"
  },
  "eucaristico": {
    "rotulo": "Eucarísticos",
    "icone": "fas fa-bread-slice",
    "descricao": "Símbolos da Eucaristia"
  },
  "mariano": {
    "rotulo": "Marianos",
    "icone": "fas fa-star",
    "descricao": "Nossa Senhora — Mãe de Deus e da Igreja"
  },
  "escatologico": {
    "rotulo": "Escatológicos",
    "icone": "fas fa-key",
    "descricao": "Realidades últimas — morte, juízo, glória"
  },
  "numerologico": {
    "rotulo": "Números Sagrados",
    "icone": "fas fa-hashtag",
    "descricao": "Os números bíblicos e seu significado litúrgico"
  }
};

export const SIMBOLOS: Simbolo[] = [
  {
    "id": "cruz",
    "categoria": "cristologico",
    "nome": "A Cruz Latina",
    "latim": "Crux Immissa",
    "glifo": "✝",
    "resumo": "O símbolo central do Cristianismo. A cruz com braço vertical maior representa a crucificação de Cristo e o sinal por excelência da salvação.",
    "descricao": [
      "A Cruz Latina (<em>Crux Immissa</em>) é o símbolo mais fundamental de toda a fé cristã. Sua forma evoca o instrumento no qual Jesus foi crucificado e no qual operou a redenção da humanidade.",
      "Para a fé cristã, a Cruz é sinal de vitória absoluta: o Crucificado e o Ressuscitado. São Paulo proclama: “Longe de mim gloriar-me, a não ser na cruz de Nosso Senhor Jesus Cristo” (Gal 6,14). A Cruz foi adotada como símbolo cristão a partir do século III, após o fim das perseguições.",
      "Existem mais de 400 formas diferentes de cruz na heráldica cristã: Cruz Latina, Cruz Grega, Cruz de Malta, Cruz de São Damião, Cruz Processional e Cruz Peitoral dos bispos."
    ],
    "biblia": {
      "referencias": [
        "João 19,17-18",
        "Gal 6,14",
        "1Cor 1,18",
        "Fil 2,8"
      ],
      "texto": "Paulo chama a pregação da Cruz de “loucura para os que se perdem, mas para nós, que somos salvos, é o poder de Deus” (1Cor 1,18)."
    },
    "patristica": "Santo Atanásio (séc. IV): “A Cruz de Cristo é o troféu contra o demônio, a arma contra o pecado.” Santo Afonso de Ligório via na Cruz o livro onde Deus escreveu sua mais profunda lição de amor.",
    "liturgia": {
      "texto": "A cruz preside toda celebração litúrgica. O sinal da cruz abre e encerra cada oração e sacramento. No Batismo, a testa é marcada com a cruz. Na Via Sacra, cada estação é marcada por ela.",
      "usos": [
        "Altar",
        "Sinal da Cruz",
        "Via Sacra",
        "Batismo",
        "Bênção",
        "Sacramentos"
      ]
    }
  },
  {
    "id": "inri",
    "categoria": "cristologico",
    "nome": "INRI",
    "latim": "Iesus Nazarenus Rex Iudaeorum",
    "glifo": "INRI",
    "resumo": "Inscrição ordenada por Pilatos: “Jesus Nazareno, Rei dos Judeus” em hebraico, latim e grego — proclamação universal involuntária da Realeza de Cristo.",
    "descricao": [
      "INRI é o acrônimo latino de <em>Iesus Nazarenus Rex Iudaeorum</em>. Foi a inscrição colocada no alto da cruz por Pilatos, narrada pelos quatro evangelistas.",
      "João especifica que estava escrita em hebraico, latim e grego — as três línguas do Mediterrâneo culto —, tornando a proclamação universalmente legível. Os sacerdotes pediram que mudasse para “Disse que era Rei dos Judeus”, mas Pilatos respondeu: “O que escrevi, escrevi” (Jo 19,22).",
      "O que pretendia ser humilhação tornou-se proclamação da verdade: Jesus é o verdadeiro Rei — não apenas dos judeus, mas de toda a humanidade e do cosmos inteiro."
    ],
    "biblia": {
      "referencias": [
        "João 19,19-22",
        "Mateus 27,37",
        "Marcos 15,26",
        "Lucas 23,38"
      ],
      "texto": "“Pilatos mandou escrever um letreiro colocado sobre a cruz: Jesus Nazareno, o Rei dos Judeus.” (Jo 19,19)"
    },
    "patristica": "São Cirilo de Jerusalém (séc. IV): “Pilatos escreveu sem compreender. O Espírito Santo falou pela sua pena.”",
    "liturgia": {
      "texto": "O INRI figura no crucifixo de igrejas, capelas e lares cristãos desde o século IX. A Santa Se conserva em Santa Croce in Gerusalemme (Roma) uma relíquia do que se acredita ser o titulus crucis original.",
      "usos": [
        "Crucifixo",
        "Arte Sacra",
        "Via Sacra",
        "Semana Santa"
      ]
    }
  },
  {
    "id": "xp",
    "categoria": "cristologico",
    "nome": "Chi-Rho — XP",
    "latim": "Christogramma",
    "glifo": "☧",
    "resumo": "Monograma das duas primeiras letras gregas de Christos. Adotado por Constantino como labarum imperial após visão: “Com este sinal, vence.”",
    "descricao": [
      "O Chi-Rho é formado pela sobreposição das letras gregas Chi e Rho, primeiras letras de <em>Christos</em>. É um dos monogramas cristãos mais antigos.",
      "Segundo Eusébio, Constantino viu em visão este sinal com as palavras “Com este sinal, vence”, na véspera da batalha da Ponte Mílvia (312 d.C.). Mandou colocá-lo nos escudos dos soldados e, após a vitória, adotou-o como símbolo imperial — o famoso labarum.",
      "Tornou-se onipresente na arte sacra: em sarcófagos, mosaicos, paramentos, hóstias, ambões e fachadas. Frequentemente aparece ladeado pelas letras Alfa e Ômega."
    ],
    "biblia": {
      "referencias": [
        "Apocalipse 22,13",
        "João 8,58",
        "Colossenses 1,15-20"
      ],
      "texto": "“Eu sou o Alfa e o Ômega, o primeiro e o último, o princípio e o fim.” (Ap 22,13)"
    },
    "patristica": "São Ambrósio de Milão (séc. IV) foi dos primeiros a descrever o uso litúrgico do Chi-Rho em vasos sagrados e paramentos.",
    "liturgia": {
      "texto": "O Chi-Rho aparece gravado em cálices, patenas, casulas e estolas desde a Antiguidade. É esculpido em ambões, fontes batismais e lápides.",
      "usos": [
        "Paramentos",
        "Cálice",
        "Patena",
        "Ambão",
        "Arte Sacra"
      ]
    }
  },
  {
    "id": "ichthys",
    "categoria": "cristologico",
    "nome": "Peixe — Ichthys",
    "latim": "ICHTHYS",
    "glifo": "🐟",
    "imagem": "https://blogger.googleusercontent.com/img/b/R29vZ2xl/AVvXsEgvoclVk1XoG093yvkOSmF4xprdL80eIoMioHUACGV7YzWY7C_NK9WQvEf5Q9Wgyd7QMXvYz6AAE-lWEPeK3-uVp3bHer_-eFALxrZZNBh0ELlW8KYK0gMp9k1IBtUp4mXKOxMoIlZoOUo/s400/Imagem4.png",
    "resumo": "Símbolo secreto dos cristãos perseguidos. ICHTHYS é acrônimo grego de “Jesus Cristo, Filho de Deus, Salvador” — cada letra um artigo da fé.",
    "descricao": [
      "O peixe foi símbolo secreto dos cristãos durante as perseguições romanas (século I-III). Um cristão desenhava metade do símbolo no chão; se o outro completava, reconheciam-se como irmãos na fé.",
      "A palavra ICHTHYS é um acrônimo perfeito: <em>Iesous Christos Theou Yios Soter</em> — “Jesus Cristo, Filho de Deus, Salvador”. Cada letra resume um artigo essencial da fé cristã.",
      "O peixe tem ressonâncias bíblicas ricas: Jesus chamou pescadores para serem “pescadores de homens” (Mt 4,19); multiplicou peixes para multidões; o Ressuscitado comeu peixe com os discípulos a beira do mar de Tiberíades (Jo 21)."
    ],
    "biblia": {
      "referencias": [
        "Mateus 4,19",
        "João 21,9-13",
        "Lucas 5,1-11"
      ],
      "texto": "“Vinde após mim, e eu farei de vós pescadores de homens.” (Mt 4,19)"
    },
    "patristica": "Tertuliano (c. 200 d.C.): “Nos, pequenos peixes, nascemos na água segundo o nosso Peixe Jesus Cristo.”",
    "liturgia": {
      "texto": "O símbolo do peixe aparece em catacumbas, sarcófagos e arte paleocristão. Ainda hoje é usado como identificação cristã. A sexta-feira de abstinência está ligada simbolicamente ao peixe.",
      "usos": [
        "Arte Paleocristão",
        "Catacumbas",
        "Batismo",
        "Sexta-feira"
      ]
    }
  },
  {
    "id": "alfaomega",
    "categoria": "cristologico",
    "nome": "Alfa e Ômega",
    "latim": "Alpha et Omega",
    "glifo": "ΑΩ",
    "imagem": "https://blogger.googleusercontent.com/img/a/AVvXsEhVnb8yzMOE32q7tTATP0KAGwCCE9Y5nE0H8Y0Yysu3mtdVm_9XhmDuuxpNG8M0C5lAIwz3cPTUyxEYMBTY0q0i1Nia0UzdSKHrjZLucP5eNlIKDch2y9oKKdzWyQqFF7PqxaRcr8B20IJlel8ZZIKnoQDrd7e8uhqX6G2i4XCWaW4TOz1baQLn7hwswwo",
    "resumo": "Primeira e última letras do alfabeto grego — Cristo como princípio e fim de todas as coisas. Gravadas no Círio Pascal a cada Vigília Pascal.",
    "descricao": [
      "O Alfa e o Ômega são a primeira e a última letras do alfabeto grego. No Apocalipse, Cristo apresenta-se como “o Alfa e o Ômega, o primeiro e o último, o princípio e o fim” — expressão da divindade absoluta e da senhoria sobre toda a história.",
      "Este símbolo proclama que Cristo não é apenas figura histórica do passado, mas o Senhor eterno. São Paulo escreve: “Tudo foi criado por Ele e para Ele; Ele existe antes de tudo, e tudo subsiste nEle” (Cl 1,16-17).",
      "Aparece frequentemente com o Chi-Rho, formando composição teológica completa. Esta disposição remonta ao século IV e é abundante na arte paleocristão."
    ],
    "biblia": {
      "referencias": [
        "Apocalipse 1,8",
        "Apocalipse 22,13",
        "Isaías 44,6",
        "Colossenses 1,16-17"
      ],
      "texto": "“Eu sou o Alfa e o Ômega, diz o Senhor Deus, aquele que é, que era e que há de vir, o Todo-Poderoso.” (Ap 1,8)"
    },
    "patristica": "Santo Agostinho: “Cristo é o Alfa de nossa origem e o Ômega de nossa consumação. Ele é o caminho completo, do princípio ao fim.”",
    "liturgia": {
      "texto": "O Alfa e o Ômega são gravados no Círio Pascal durante a Vigília Pascal. O sacerdote faz o sinal da cruz, insere os cinco grãos de incenso e grava o ano — proclamando que Cristo é Senhor do tempo.",
      "usos": [
        "Círio Pascal",
        "Vigília Pascal",
        "Arte Sacra",
        "Sacrário"
      ]
    }
  },
  {
    "id": "cordeiro",
    "categoria": "cristologico",
    "nome": "O Cordeiro de Deus",
    "latim": "Agnus Dei",
    "glifo": "🐑",
    "resumo": "Cristo como Cordeiro imolado e ressuscitado. Proclamado por João Batista e cantado na Missa três vezes antes de cada Comunhão.",
    "descricao": [
      "O Cordeiro (<em>Agnus Dei</em>) é uma das imagens mais potentes da redenção cristã. João Batista proclama: “Eis o Cordeiro de Deus, que tira o pecado do mundo” (Jo 1,29) — frase que ecoa diariamente na liturgia da Missa antes da Comunhão.",
      "A imagem remonta ao sacrifício pascal do Antigo Testamento: o cordeiro sem mancha cujo sangue protegia as casas dos israelitas na noite do Êxodo. Cristo é o novo e definitivo Cordeiro pascal — ao mesmo tempo sacerdote e vítima, aquele que oferece e aquele que é oferecido.",
      "No Apocalipse, o Cordeiro imolado e em pé (ressuscitado) aparece 29 vezes. A iconografia clássica o representa branco, aureolado, com o estandarte da ressurreição."
    ],
    "biblia": {
      "referencias": [
        "João 1,29",
        "Êxodo 12,1-14",
        "Apocalipse 5,6-14",
        "1Pedro 1,18-19"
      ],
      "texto": "“Vos sabeis que não foi com prata ou ouro que fostes resgatados; mas com o sangue precioso de Cristo, como de um cordeiro sem defeito.” (1Pd 1,18-19)"
    },
    "patristica": "São Leão Magno: “O verdadeiro Cordeiro de Deus não foi oferecido para um só povo, mas por todo o mundo — para libertar toda a humanidade da tirania do demônio.”",
    "liturgia": {
      "texto": "O “Agnus Dei” é cantado três vezes na Missa antes da Comunhão. O Cordeiro é representado em altares, retábulos e afrescos. Discos de cera benzida em forma de cordeiro eram distribuídos pelo Papa.",
      "usos": [
        "Missa",
        "Agnus Dei",
        "Arte Sacra",
        "Páscoa",
        "Eucaristia"
      ]
    }
  },
  {
    "id": "pelicano",
    "categoria": "cristologico",
    "nome": "O Pelicano",
    "latim": "Pelicanus Pietatis",
    "glifo": "🥲",
    "resumo": "O pelicano que alimenta os filhotes com o próprio sangue do peito — imagem medieval de Cristo que nos nutre com Seu Corpo e Sangue na Eucaristia.",
    "descricao": [
      "Segundo a crença medieval, o pelicano feria o próprio peito para alimentar seus filhotes moribundos com o próprio sangue. A imagem tornou-se um dos símbolos mais ricos da piedade cristã medieval.",
      "O pelicano <em>in sua pietate</em> tornou-se figura de Cristo que, na Cruz, derrama Seu Sangue para dar vida a humanidade moribunda pelo pecado; e que, na Eucaristia, continua Se dando como alimento da vida eterna.",
      "São Tomás de Aquino, na sequência eucarística <em>Adoro Te Devote</em>, clama: “Piedoso Pelicano, Senhor Jesus, purifica-me com o teu sangue.”"
    ],
    "biblia": {
      "referencias": [
        "João 6,53-56",
        "João 19,34",
        "Salmo 102,7"
      ],
      "texto": "“Se não comerdes a carne do Filho do homem e não beberdes o seu sangue, não tereis em vós a vida.” (Jo 6,53)"
    },
    "patristica": "São Tomás de Aquino, no hino Adoro Te Devote: “Piedoso Pelicano, Senhor Jesus, purifica-me com o teu sangue — uma só gota do qual pode salvar o mundo inteiro.”",
    "liturgia": {
      "texto": "O pelicano aparece esculpido em ambões, stalles de coro, fachadas e retábulos de igrejas góticas e barrocas europeias.",
      "usos": [
        "Eucaristia",
        "Arte Sacra",
        "Espiritualidade Medieval"
      ]
    }
  },
  {
    "id": "triangulo",
    "categoria": "trinitario",
    "nome": "O Triângulo",
    "latim": "Triangulum Trinitatis",
    "glifo": "▲",
    "resumo": "O triângulo equilátero — três lados iguais e inseparáveis — expressa visualmente o mistério da Santíssima Trindade: três Pessoas em um só Deus.",
    "descricao": [
      "O triângulo equilátero é o símbolo geométrico que melhor expressa o mistério da Santíssima Trindade: três Pessoas distintas, consubstanciais, co-iguais e co-eternas em um único Deus.",
      "A igualdade dos lados simboliza a igualdade das Pessoas divinas: não há hierarquia ontológica na Trindade. Frequentemente, o triângulo aparece com um olho no centro — o “Olho da Providência” — símbolo da onisciência divina.",
      "Esta composição (triângulo mais olho) é comum em fachadas de igrejas barrocas, retábulos e frontispícios de livros litúrgicos."
    ],
    "biblia": {
      "referencias": [
        "Mateus 28,19",
        "2Corintios 13,13",
        "João 14,16-17"
      ],
      "texto": "“Batizando-as em nome do Pai, e do Filho, e do Espírito Santo.” (Mt 28,19)"
    },
    "patristica": "Santo Agostinho dedicou 15 livros ao tratado De Trinitate. A analogia mais célebre: o triângulo das faculdades da alma — memória, inteligência e vontade.",
    "liturgia": {
      "texto": "O triângulo trinitário aparece em vitrais, fachadas e retábulos. A fórmula trinitária abre e encerra toda ação litúrgica.",
      "usos": [
        "Sinal da Cruz",
        "Batismo",
        "Bênção",
        "Vitrais",
        "Arte Sacra"
      ]
    }
  },
  {
    "id": "trevo",
    "categoria": "trinitario",
    "nome": "O Trevo de São Patrício",
    "latim": "Trifolium - Shamrock",
    "glifo": "☘",
    "resumo": "São Patrício usou o trevo de três folhas para explicar a Trindade: três folhas distintas, um mesmo caule — três Pessoas, um só Deus.",
    "descricao": [
      "A tradição afirma que São Patrício (c. 385-461), apóstolo da Irlanda, usou o trevo para explicar a Santíssima Trindade aos celtas: três folhas distintas, unidas no mesmo caule e formando uma única planta.",
      "A imagem captura perfeitamente o espírito da catequese trinitária: a unidade não suprime a distinção, e a distinção não fragmenta a unidade. É o mesmo paradoxo que os Concílios de Niceia (325) e Constantinopla (381) formularam em linguagem filosófica.",
      "O trevo tornou-se símbolo nacional da Irlanda e do catolicismo irlandês. É usado nos manuscritos iluminados (Livro de Kells, Evangelho de Lindisfarne)."
    ],
    "biblia": {
      "referencias": [
        "João 14,16",
        "1João 5,7"
      ],
      "texto": "“E eu pedirei ao Pai, e Ele vos dará outro Paráclito, para que esteja convosco para sempre.” (Jo 14,16)"
    },
    "patristica": "São Patrício, na Confissão: “Não há outro Deus senão o Pai onipotente... e Jesus Cristo, Seu Filho... e o Espírito Santo.”",
    "liturgia": {
      "texto": "O trevo trinitário aparece em ornamentos litúrgicos irlandeses e em arte céltica. Na festa de São Patrício (17 de março), o shamrock é usado como símbolo catequético da Trindade.",
      "usos": [
        "Arte Céltica",
        "São Patrício",
        "Catequese",
        "Paramentos"
      ]
    }
  },
  {
    "id": "pomba",
    "categoria": "trinitario",
    "nome": "A Pomba do Espírito Santo",
    "latim": "Columba - Spiritus Sanctus",
    "glifo": "😺",
    "resumo": "Símbolo do Espírito Santo desde o Batismo de Jesus no Jordão. A pomba desceu do céu sobre Cristo — teofania trinitária que a arte cristã nunca mais abandonou.",
    "descricao": [
      "A pomba é o símbolo bíblico e litúrgico do Espírito Santo por excelência. Quando Jesus foi batizado por João no Jordão, “o Espírito Santo desceu sobre Ele em forma corporal, como uma pomba” (Lc 3,22). Esta teofania trinitária tornou-se o paradigma iconográfico da Trindade na arte cristã.",
      "Antes disso, a pomba já era símbolo de paz e renovação: após o dilúvio, Noé enviou uma pomba que voltou com ramo de oliveira — sinal da nova aliança (Gn 8,11). Cristo é o novo Noé, o Batismo e o novo dilúvio purificador.",
      "A pomba com ramo de oliveira tornou-se símbolo universal de paz — mas para o cristão, essa paz é o shalom de Deus, dom do Espírito derramado nos corações (Rm 5,5)."
    ],
    "biblia": {
      "referencias": [
        "Lucas 3,22",
        "Gênesis 8,11",
        "João 1,32",
        "Galatas 5,22"
      ],
      "texto": "“O Espírito Santo desceu sobre Ele em forma corporal, como uma pomba; e do céu veio uma voz: Tu és o meu Filho amado.” (Lc 3,22)"
    },
    "patristica": "São Basílio Magno, Tratado sobre o Espírito Santo: “O Espírito Santo é a fonte da santidade, a luz do intelecto, o dom de Deus ao mundo.”",
    "liturgia": {
      "texto": "A pomba é representada na cúpula ou retábulo do altar. Aparece em pinturas do Batismo e da Anunciação. No Ritual do Batismo, o derramamento da água evoca o Espírito que pairava sobre as águas primordiais.",
      "usos": [
        "Batismo",
        "Crisma",
        "Arte Sacra",
        "Pentecostes",
        "Anunciação"
      ]
    }
  },
  {
    "id": "calice",
    "categoria": "eucaristico",
    "nome": "Cálice e Hóstia",
    "latim": "Calix et Hostia",
    "glifo": "⚗",
    "resumo": "O cálice e a hóstia são o símbolo eucarístico por excelência — o pão e o vinho que se tornam o Corpo e Sangue de Cristo pela transubstanciação.",
    "descricao": [
      "O cálice é o vaso sagrado que contém o vinho que se tornará o Sangue de Cristo; a hóstia (do latim “vítima sacrificial”) é o pão ázimo que se tornará o Corpo de Cristo.",
      "Na Última Ceia, Jesus tomou o pão: “Isto é o meu Corpo, que é dado por vós”. E o cálice: “Este cálice é a nova aliança em meu Sangue, que é derramado por vós” (Lc 22,19-20). A Igreja repete este gesto em cada Missa, tornando presente o único sacrifício do Calvário.",
      "O Concílio de Trento (1551) definiu dogmaticamente que, pela transubstanciação, a substância do pão e do vinho converte-se na substância do Corpo e Sangue de Cristo."
    ],
    "biblia": {
      "referencias": [
        "Lucas 22,19-20",
        "1Corintios 11,23-26",
        "João 6,53-56"
      ],
      "texto": "“O cálice da bênção que abençoamos não é a comunhão do sangue de Cristo? E o pão que partimos não é a comunhão do corpo de Cristo?” (1Cor 10,16)"
    },
    "patristica": "São João Crisóstomo: “O que está sobre a mesa é o mesmo Corpo que nasceu de Maria, que foi pregado na Cruz, que ressuscitou dos mortos.”",
    "liturgia": {
      "texto": "O cálice e a patena são os objetos litúrgicos mais sagrados. O cálice deve ser de material nobre. A hóstia deve ser de pão ázimo de trigo puro. Ambos são consagrados pelo bispo antes do uso.",
      "usos": [
        "Missa",
        "Consagração",
        "Sacrário",
        "Corpus Christi",
        "Primeira Comunhão"
      ]
    }
  },
  {
    "id": "vinha",
    "categoria": "eucaristico",
    "nome": "A Vinha e o Trigo",
    "latim": "Vitis et Triticum",
    "glifo": "🌾",
    "resumo": "O trigo e a uva são os elementos naturais escolhidos por Cristo para o Sacramento da Eucaristia — sinais da criação elevados a ordem sobrenatural.",
    "descricao": [
      "O trigo e a uva são os elementos naturais da celebração eucarística. Jesus escolheu os frutos mais cultivados e simbólicos da terra prometida — o grão que, moído, se torna pão (alimento fundamental) e a uva que, fermentada, se torna vinho (alegria da festa).",
      "O próprio Cristo usa estas imagens: “Eu sou o pão vivo, descido do céu” (Jo 6,51); “Eu sou a videira verdadeira” (Jo 15,1). O pão eucarístico é “fruto da terra e do trabalho humano”; o vinho é “fruto da videira e trabalho das mãos dos homens”.",
      "A iconografia cristã usa frequentemente espigas de trigo e cachos de uva para decorar altares, ambões, paramentos e vasos sagrados."
    ],
    "biblia": {
      "referencias": [
        "João 6,51",
        "João 15,1-5",
        "Salmo 104,14-15"
      ],
      "texto": "“Eu sou a videira verdadeira, e meu Pai é o viticultor... Permanecei em mim, como eu em vós.” (Jo 15,1.4)"
    },
    "patristica": "A Didaqué (séc. I-II), o mais antigo manual cristão, usa a imagem dos grãos de muitos campos reunidos num único pão como símbolo da unidade da Igreja na Eucaristia.",
    "liturgia": {
      "texto": "Espigas e cachos são esculpidos em altares, ambões e sacrários. A oração do ofertório usa “fruto da terra e do trabalho humano”. O Corpus Christi é celebrado com procissões onde esses símbolos são abundantes.",
      "usos": [
        "Missa",
        "Ofertório",
        "Corpus Christi",
        "Arte Sacra",
        "Sacrário"
      ]
    }
  },
  {
    "id": "custodia",
    "categoria": "eucaristico",
    "nome": "A Custódia / Ostensório",
    "latim": "Monstrantia",
    "glifo": "✦",
    "resumo": "Vaso litúrgico em forma de sol radiante que expõe a hóstia consagrada para adoração. Cristo-sol irradiando luz ao mundo a partir do centro dourado.",
    "descricao": [
      "A custódia (ou ostensório, do latim monstrantia — “aquilo que mostra”) é o vaso litúrgico criado para expor a hóstia consagrada a adoração dos fiéis na Bênção do Santíssimo, nas procissões eucarísticas e na Exposição prolongada.",
      "A forma clássica é radial — um disco central (a luneta com a hóstia) rodeado por raios dourados irradiando como o sol. Cristo é o Sol da Justiça (Ml 3,20), a Luz do mundo (Jo 8,12). A custódia proclama que a hóstia consagrada é o próprio Cristo.",
      "A adoração eucarística fora da Missa desenvolveu-se principalmente a partir do século XIII, impulsionada pela festa de Corpus Christi, instituída por Urbano IV em 1264."
    ],
    "biblia": {
      "referencias": [
        "João 8,12",
        "Malaquias 3,20",
        "Apocalipse 21,23"
      ],
      "texto": "“Eu sou a luz do mundo. Quem me segue não andará nas trevas, mas terá a luz da vida.” (Jo 8,12)"
    },
    "patristica": "São Pedro Julião Eymard (séc. XIX): “Na custódia está escondido o tesouro de todos os tesouros. Ela contém Deus.”",
    "liturgia": {
      "texto": "A custódia é usada na Bênção do Santíssimo, nas Exposições e nas procissões de Corpus Christi. Deve ser de metal precioso. O “Tantum Ergo” de São Tomás de Aquino é cantado ao expor o Santíssimo.",
      "usos": [
        "Adoração Eucarística",
        "Corpus Christi",
        "Bênção",
        "Procissão"
      ]
    }
  },
  {
    "id": "lirio",
    "categoria": "mariano",
    "nome": "O Lírio Branco",
    "latim": "Lilium Candidum",
    "glifo": "⚨",
    "resumo": "A açucena branca — símbolo da pureza e virgindade de Maria. Flor que o Arcanjo Gabriel porta na Anunciação, e que decora altares marianos em todo o mundo.",
    "descricao": [
      "O lírio branco (<em>Lilium candidum</em>) é o símbolo floral por excelência de Nossa Senhora, representando sua pureza imaculada. Na iconografia da Anunciação, o Arcanjo Gabriel frequentemente porta um lírio branco, sinal da santidade da mensagem.",
      "O branco imaculado associa-se a Imaculada Conceição (dogma proclamado por Pio IX em 1854): Maria foi preservada do pecado original desde o primeiro instante de sua existência, por graça singular de Deus.",
      "O Cântico dos Cânticos (2,1-2) usa a imagem do lírio para a Amada — a tradição identifica com Maria: “Eu sou a flor do campo e o lírio dos vales.”"
    ],
    "biblia": {
      "referencias": [
        "Cântico dos Cânticos 2,1-2",
        "Lucas 1,28",
        "Mateus 6,28-29"
      ],
      "texto": "“Saudai-vos, cheia de graça, o Senhor é convosco.” (Lc 1,28)"
    },
    "patristica": "São Bernardo de Claraval, nos sermões sobre o Cântico dos Cânticos, identifica a amada com Maria e o lírio com sua pureza imaculada.",
    "liturgia": {
      "texto": "O lírio adorna altares marianos especialmente em maio (Mês de Maria) e na Anunciação (25 de março). Na iconografia da Anunciação, Gabriel carrega um lírio. A festa da Imaculada Conceição (8 de dezembro) usa o lírio como ornamentação prioritária.",
      "usos": [
        "Anunciação",
        "Imaculada Conceição",
        "Mês de Maria",
        "Arte Sacra"
      ]
    }
  },
  {
    "id": "rosa",
    "categoria": "mariano",
    "nome": "A Rosa Mística",
    "latim": "Rosa Mystica",
    "glifo": "🌹",
    "resumo": "Maria é invocada como “Rosa Mística” nas Ladainhas de Loreto. A rosa e o Rosário são inseparáveis de Nossa Senhora.",
    "descricao": [
      "A rosa (<em>rosa mystica</em>) é símbolo floral intimamente associado a Nossa Senhora. Nas Ladainhas de Loreto, Maria é invocada como “Rosa Mística”: beleza sobrenatural, fragrância de virtudes, perfeição do amor a Deus e aos homens.",
      "A rosa está ligada ao <em>Rosário</em>: do latim rosarium — “jardim de rosas” ou “coroa de rosas”. Reza a tradição que São Domingos recebeu o Rosário de Nossa Senhora como coroa de rosas espirituais.",
      "Em aparições marianas — Guadalupe (1531) e Lourdes (1858) — as rosas têm papel simbólico especial. Juan Diego carregou rosas no tilma no inverno, e nele apareceu a imagem de Nossa Senhora de Guadalupe."
    ],
    "biblia": {
      "referencias": [
        "Sirácida 24,14",
        "Cântico dos Cânticos 2,1"
      ],
      "texto": "“Cresci como a palmeira de Engadi, como a roseira de Jericó...” (Sir 24,14)"
    },
    "patristica": "São Luís Maria Grignion de Montfort, no Tratado da Verdadeira Devoção, medita que Maria é o jardim onde a Rosa Mística — Cristo — floresce plenamente.",
    "liturgia": {
      "texto": "A rosa adorna altares marianos e o mês de outubro (Mês do Rosário). No 4 domingo da Quaresma (Laetare), o Papa abençoa a “Rosa de Ouro” — distinção outorgada a soberanos e santuários marianos.",
      "usos": [
        "Rosário",
        "Ladainhas",
        "Mês de Outubro",
        "Aparições Marianas"
      ]
    }
  },
  {
    "id": "stella",
    "categoria": "mariano",
    "nome": "Estrela do Mar",
    "latim": "Stella Maris",
    "glifo": "★",
    "resumo": "Maria como “Estrela do Mar” — guia segura dos navegantes na tempestade da vida. São Bernardo de Claraval desenvolveu este título com beleza incomparável.",
    "descricao": [
      "Stella Maris — “Estrela do Mar” — é um dos mais belos títulos marianos, usado desde o século IX. São Jerônimo traduziu o nome “Miriam” como stella maris, e o título ganhou vida própria na devoção cristã.",
      "São Bernardo de Claraval (séc. XII) desenvolveu a imagem: “Se os ventos das tentações se levantam, se os escolhos das tribulações aparecem, olhai para a estrela, invocai Maria. Se sois agitados pelas ondas do orgulho, da ambição, da inveja, olhai para a estrela, invocai Maria.”",
      "Como a estrela polar orienta os marinheiros, Maria orienta as almas em direção a Cristo — ela nunca aponta para si mesma, mas sempre para seu Filho."
    ],
    "biblia": {
      "referencias": [
        "Apocalipse 12,1",
        "Números 24,17",
        "Gênesis 3,15"
      ],
      "texto": "“Um grande sinal apareceu no céu: uma mulher revestida do sol, com a lua debaixo de seus pés e uma coroa de doze estrelas.” (Ap 12,1)"
    },
    "patristica": "São Bernardo: “Segue esta estrela para não vacilar entre os ventos das tentações. Olha a estrela, invoca Maria.”",
    "liturgia": {
      "texto": "O título Stella Maris é cantado no hino Ave Maris Stella nas Vésperas das memórias marianas. Igrejas junto ao mar frequentemente têm este dedicatório.",
      "usos": [
        "Ladainhas",
        "Vésperas",
        "Arte Mariana",
        "Oração"
      ]
    }
  },
  {
    "id": "ancora",
    "categoria": "escatologico",
    "nome": "A Âncora",
    "latim": "Ancora Spei",
    "glifo": "⚓",
    "resumo": "Símbolo bíblico da esperança cristã — a âncora que prende a alma a Cristo além do véu da morte, firme mesmo nas maiores tempestades.",
    "descricao": [
      "A âncora é o símbolo bíblico por excelência da esperança cristã. A Carta aos Hebreus afirma que a esperança é “como âncora da alma, segura e firme, que penetra até o interior do véu” (Hb 6,19) — até ao próprio Deus. Cristo, o Sumo Sacerdote eterno, é a âncora que mantém a alma fixada em Deus.",
      "Nas catacumbas romanas, onde os primeiros cristãos sepultavam seus mortos, a âncora é um dos símbolos mais frequentes — expressando a certeza da ressurreição: mesmo na morte, a alma permanece presa a esperança da vida eterna.",
      "A âncora também dissimulava a Cruz: em contexto de perseguição, desenhar uma âncora evocava a Cruz sem denunciar o cristão. A forma da âncora — traço horizontal e vertical — contém a cruz em sua estrutura."
    ],
    "biblia": {
      "referencias": [
        "Hebreus 6,19",
        "Romanos 8,24",
        "1Pedro 1,3"
      ],
      "texto": "“Esta esperança é para nós como âncora da alma, segura e firme, que penetra até o interior do véu.” (Hb 6,19)"
    },
    "patristica": "Clemente de Alexandria (séc. II-III) recomendava que os cristãos usassem anéis com âncora gravada — símbolo da esperança e, veladamente, da Cruz.",
    "liturgia": {
      "texto": "A âncora aparece abundantemente em epitáfios e arte funerária cristã nas catacumbas (séc. II-IV). É usada em ornamentos litúrgicos e em capelas junto ao mar.",
      "usos": [
        "Catacumbas",
        "Arte Funerária",
        "Tempo Comum",
        "Esperança"
      ]
    }
  },
  {
    "id": "fenix",
    "categoria": "escatologico",
    "nome": "A Fênix",
    "latim": "Phoenix Resurrecturae",
    "glifo": "🔥",
    "resumo": "A ave mitológica que renasce das próprias cinzas — adotada pelos cristãos dos primeiros séculos como símbolo da Ressurreição de Cristo e da nossa ressurreição.",
    "descricao": [
      "A fênix — ave mitológica que, após 500 anos, ateava fogo em si mesma e renascia das próprias cinzas mais esplêndida — foi adotada pelos cristãos dos primeiros séculos como símbolo da Ressurreição de Cristo e da esperança na ressurreição dos mortos.",
      "Clemente de Roma (séc. I), na Primeira Carta aos Corintios, já usa a fênix para argumentar em favor da ressurreição: “Observemos a maravilhosa fênix do Oriente. Morre e ressuscita para nos mostrar a ressurreição vindoura.”",
      "A fênix ressoava com a linguagem bíblica: o Salmo 92 fala do justo que “florescerá como a palmeira” (phoenix em grego tanto significa a ave quanto a palmeira, gerando rico jogo simbólico)."
    ],
    "biblia": {
      "referencias": [
        "Jó 29,18",
        "Salmo 92,13",
        "1Corintios 15,42-44"
      ],
      "texto": "“Semeia-se um corpo corruptível, ressuscita um corpo incorruptível; semeia-se desprezível, ressuscita glorioso.” (1Cor 15,42-43)"
    },
    "patristica": "Clemente de Roma (c. 96 d.C.): “Consideremos a extraordinária fênix da Arábia. Ela ateia fogo a si mesma e, consumida, nasce novamente — testemunho prodigioso da nossa ressurreição.”",
    "liturgia": {
      "texto": "A fênix aparece em arte paleocristão de catacumbas e sarcófagos. Em tradições orientais, a fênix decora o iconóstase como símbolo da vida eterna.",
      "usos": [
        "Catacumbas",
        "Arte Funerária",
        "Ressurreição",
        "Páscoa"
      ]
    }
  },
  {
    "id": "balanca",
    "categoria": "escatologico",
    "nome": "A Balança",
    "latim": "Libra Iustitiae",
    "glifo": "⚖",
    "resumo": "Símbolo do Juízo Final — a balança que pesa as obras dos homens. O Arcanjo Miguel a porta em tímpanos de catedrais medievais.",
    "descricao": [
      "A balança é símbolo universal de justiça e, no contexto escatológico, símbolo do Juízo Final. No Apocalipse, o terceiro cavaleiro porta uma balança (Ap 6,5). No Livro de Daniel, Deus escreve na parede: “Mene, Tekel, Peres — contado, pesado, dividido” (Dn 5,25-28).",
      "Na iconografia medieval do Juízo Final — abundante em tímpanos de catedrais góticas —, o Arcanjo Miguel segura a balança que pesa as almas. Cristo aparece em majestade no centro, como juiz supremo.",
      "A teologia cristã equilibra a justiça com a misericórdia: o mesmo Cristo que julgará é aquele que morreu pelos pecadores. No Juízo Final, toda a vida do homem será revelada na verdade de sua relação com Deus."
    ],
    "biblia": {
      "referencias": [
        "Daniel 5,25-28",
        "Apocalipse 6,5",
        "Mateus 25,31-46",
        "2Corintios 5,10"
      ],
      "texto": "“Importa que todos nós apareçamos ante o tribunal de Cristo, a fim de que cada um receba o que merece segundo o bem ou o mal que praticou.” (2Cor 5,10)"
    },
    "patristica": "São João Crisóstomo: “Não temais o juiz que é também vosso irmão. Temei, sim, aparecer diante dEle com as mãos vazias de obras de misericórdia.”",
    "liturgia": {
      "texto": "A balança aparece em tímpanos de catedrais do Juízo Final no estilo românico e gótico. O Requiem e os ritos funerários expressam a esperança de comparecer ao juízo sustentados pelos méritos de Cristo.",
      "usos": [
        "Juízo Final",
        "Arte Medieval",
        "Ritos Funerários",
        "Catedral"
      ]
    }
  },
  {
    "id": "chaves",
    "categoria": "escatologico",
    "nome": "As Chaves de São Pedro",
    "latim": "Claves Regni Caelorum",
    "glifo": "🔝",
    "resumo": "Cristo confiou a Pedro as chaves do Reino dos Céus — poder de “ligar e desligar” que a Igreja exerce nos sacramentos e no magistério. Símbolo do primado petrino.",
    "descricao": [
      "Jesus disse a Simão Pedro: “Eu te darei as chaves do Reino dos Céus: tudo o que ligares na terra será ligado nos céus, e tudo o que desligares na terra será desligado nos céus” (Mt 16,19). As chaves são o símbolo mais característico do ministério petrino e do primado pontifício.",
      "Na iconografia tradicional, São Pedro porta duas chaves cruzadas — uma de ouro (poder de abrir o céu) e uma de prata (poder de fechar). As duas chaves cruzadas aparecem no brasão papal e na bandeira do Vaticano.",
      "As chaves simbolizam o poder das chaves (potestas clavium) — autoridade da Igreja para administrar os sacramentos e o Magistério autêntico."
    ],
    "biblia": {
      "referencias": [
        "Mateus 16,18-19",
        "João 20,23",
        "Isaías 22,22",
        "Apocalipse 3,7"
      ],
      "texto": "“Eu te darei as chaves do Reino dos Céus: tudo o que ligares na terra será ligado nos céus.” (Mt 16,19)"
    },
    "patristica": "São Leão Magno (séc. V): “Pedro recebeu as chaves do Reino; a ele foi confiada a Igreja que Cristo amou. Pedro é rocha firme sobre a qual se edificou a própria rocha.”",
    "liturgia": {
      "texto": "As duas chaves cruzadas figuram no brasão papal, na bandeira do Vaticano e em brasões episcopais. São Pedro é representado com as chaves em estátuas e pinturas. O poder das chaves é exercido na absolvição sacramental.",
      "usos": [
        "Primado Petrino",
        "Confissão",
        "Arte Sacra",
        "Brasão Papal"
      ]
    }
  },
  {
    "id": "n3",
    "categoria": "numerologico",
    "nome": "O Número 3",
    "latim": "Trinitas - Tres",
    "glifo": "3",
    "resumo": "Número da perfeição divina — a Santíssima Trindade. Três dias na tumba, três negações de Pedro, três quedas de Cristo na Via Sacra, o triplicado Sanctus.",
    "descricao": [
      "O número 3 é o número divino por excelência na Sagrada Escritura. Sua santidade deriva primeiramente do mistério da Santíssima Trindade — um Deus em três Pessoas. O 3 aparece em toda a liturgia: o Sanctus (“Santo, Santo, Santo”) é triplicado; a aspersão é feita três vezes; as campanadas são em grupos de três.",
      "Na Escritura, o 3 marca momentos decisivos: Jonas ficou 3 dias no ventre do peixe (figura da ressurreição); Jesus ressuscitou no terceiro dia; Pedro negou três vezes e foi interrogado três vezes pelo Ressuscitado; Paulo ficou 3 dias cego antes do batismo.",
      "Na teologia, 3 representa a perfeição e a plenitude. Para os escolásticos, 3 expressava o bonum, verum et pulchrum — Bondade, Verdade e Beleza, os três transcendentais do ser."
    ],
    "biblia": {
      "referencias": [
        "Mateus 12,40",
        "João 21,15-17",
        "Isaías 6,3",
        "Mateus 28,19"
      ],
      "texto": "“Santo, Santo, Santo é o Senhor dos Exércitos: toda a terra está cheia de sua glória.” (Is 6,3)"
    },
    "patristica": "Santo Agostinho, De Trinitate: “O número três me agrada em tudo o que busco sobre Deus — três Pessoas, um Deus; três negações, um perdão; três dias, uma ressurreição.”",
    "liturgia": {
      "texto": "O Sanctus é cantado três vezes. Três velas são apagadas no Ofício das Trevas da Semana Santa. O Tríduo Pascal dura três dias. A consagração invoca três vezes o nome divino.",
      "usos": [
        "Sanctus",
        "Tríduo Pascal",
        "Bênção",
        "Confissão",
        "Trindade"
      ]
    }
  },
  {
    "id": "n4",
    "categoria": "numerologico",
    "nome": "O Número 4",
    "latim": "Quaternitas - Mundus",
    "glifo": "4",
    "resumo": "Número da criação e do cosmos — 4 pontos cardeais, 4 evangelistas (tetramorfos), 4 rios do Paraíso, 4 estações. O mundo visível em toda a sua extensão.",
    "descricao": [
      "O número 4 é o número da criação e do mundo visível. Os quatro pontos cardeais expressam a totalidade do espaço; as quatro estações expressam a totalidade do tempo. Quatro são os rios que brotavam do Paraíso (Gn 2,10-14) e quatro são os “viventes” do trono de Deus no Apocalipse.",
      "Os quatro evangelistas foram associados desde cedo aos quatro seres alados de Ezequiel e do Apocalipse: o anjo (Mateus), o leão (Marcos), o boi (Lucas) e a águia (João). Este “tetramorfismo” aparece em portais e tímpanos de catedrais medievais.",
      "Os quatro fins últimos (morte, juízo, inferno, glória) estruturam a meditação escatológica. As quatro Têmporas (jejuns quadrimestrais) evocam a santificação das quatro estações."
    ],
    "biblia": {
      "referencias": [
        "Ezequiel 1,5-10",
        "Apocalipse 4,6-8",
        "Gênesis 2,10",
        "Isaías 11,12"
      ],
      "texto": "“Ao redor do trono, havia quatro seres vivos, cheios de olhos por diante e por detrás.” (Ap 4,6)"
    },
    "patristica": "Santo Ireneu de Lyon (séc. II) foi o primeiro a sistematizar a associação dos quatro evangelistas com os quatro seres do Apocalipse.",
    "liturgia": {
      "texto": "Os tetramorfos decoram portais, tímpanos e ambões de catedrais. Na Missa, os quatro textos bíblicos proclamados expressam a plenitude da Palavra de Deus.",
      "usos": [
        "Evangelistas",
        "Arte Sacra",
        "Catedrais",
        "Tetramorfos"
      ]
    }
  },
  {
    "id": "n7",
    "categoria": "numerologico",
    "nome": "O Número 7",
    "latim": "Septenarius - Plenitudo",
    "glifo": "7",
    "resumo": "Número da plenitude: 7 sacramentos, 7 dons do Espírito Santo, 7 palavras de Cristo na Cruz, 7 horas canônicas, 7 pedidos do Pai-Nosso.",
    "descricao": [
      "O número 7 é o número da perfeição e da plenitude — resultado de 3 (divino) mais 4 (criação), expressando a aliança entre Deus e o cosmos. Deus criou em 6 dias e descansou no 7 (Shabbat), santificando o tempo.",
      "Na teologia sacramental: há 7 sacramentos (Batismo, Crisma, Eucaristia, Penitência, Unção dos Enfermos, Ordem, Matrimônio). Os 7 dons do Espírito Santo (Sabedoria, Entendimento, Conselho, Fortaleza, Ciência, Piedade, Temor de Deus) aperfeiçoam as virtudes.",
      "Na liturgia: 7 horas canônicas compõem a Liturgia das Horas; o Pai-Nosso contém 7 petições; o Apocalipse narra 7 selos, 7 trombetas, 7 igrejas."
    ],
    "biblia": {
      "referencias": [
        "Gênesis 2,2-3",
        "Apocalipse 1,4",
        "Proverbios 9,1",
        "Lucas 23,34-46"
      ],
      "texto": "“A Sabedoria construiu a sua casa, talhando sete colunas.” (Pr 9,1)"
    },
    "patristica": "São Bernardo: “O número 7 em tudo significa plenitude: 7 dias na semana, 7 sacramentos na Igreja, 7 palavras na Cruz, 7 dons do Espírito.”",
    "liturgia": {
      "texto": "Os 7 sacramentos são o coração da vida litúrgica. As 7 horas canônicas estruturam o dia cristão. O Magnificat tem 7 versetos de louvor.",
      "usos": [
        "Sacramentos",
        "Liturgia das Horas",
        "Pai-Nosso",
        "Pentecostes"
      ]
    }
  },
  {
    "id": "n12",
    "categoria": "numerologico",
    "nome": "O Número 12",
    "latim": "Duodenarius - Plebs Dei",
    "glifo": "12",
    "resumo": "Número do povo de Deus: 12 tribos de Israel, 12 apóstolos, 12 estrelas da coroa de Maria, 12 portas da Jerusalém celestial. 3 x 4 = Trindade na criação.",
    "descricao": [
      "O número 12 é o número do povo de Deus constituído e organizado. Das 12 tribos de Israel aos 12 apóstolos escolhidos por Jesus, o 12 marca a estrutura da comunidade eleita por Deus.",
      "Matematicamente, 12 = 3 x 4 — Trindade (3) que permeia toda a criação (4). É número de governo e de missão: os 12 apóstolos foram enviados ao mundo inteiro; as 12 portas da Jerusalém Celeste dão entrada ao povo redimido de toda a terra.",
      "Na iconografia mariana, a coroa de 12 estrelas de Maria (Ap 12,1) é símbolo de sua realeza sobre a Igreja. O mosteiro beneditino clássico tinha 12 monges sob o abade, como Cristo com os 12 apóstolos."
    ],
    "biblia": {
      "referencias": [
        "Mateus 10,1-4",
        "Apocalipse 21,12-14",
        "Apocalipse 12,1",
        "Gênesis 49"
      ],
      "texto": "“A mulher estava revestida do sol, com a lua debaixo dos seus pés e sobre a cabeça uma coroa de doze estrelas.” (Ap 12,1)"
    },
    "patristica": "Santo Agostinho: “Doze foram escolhidos para levar ao mundo a Trindade (3) pregada aos quatro cantos da terra (4): 3 x 4 = 12.”",
    "liturgia": {
      "texto": "O colégio dos 12 apóstolos é a base da estrutura hierárquica da Igreja. As 12 estrelas da coroa mariana aparecem em imagens da Imaculada. O credo apostólico tem 12 artigos.",
      "usos": [
        "Apóstolos",
        "Maria",
        "Credo",
        "Apocalipse",
        "Hierarquia"
      ]
    }
  },
  {
    "id": "n40",
    "categoria": "numerologico",
    "nome": "O Número 40",
    "latim": "Quadraginta - Provatio",
    "glifo": "40",
    "resumo": "Número bíblico da prova e preparação: 40 anos no deserto, 40 dias de jejum de Moisés e de Jesus, 40 dias da Quaresma (Quadragesima).",
    "descricao": [
      "O número 40 é o número bíblico da prova, purificação e preparação. Israel vagou 40 anos pelo deserto. Moisés ficou 40 dias no Monte Sinai. Elias caminhou 40 dias para chegar ao Horeb. Jonas anunciou 40 dias para a conversão de Nínive.",
      "Jesus jejuou 40 dias e 40 noites no deserto, recapitulando e redimindo a história de Israel. Os 40 dias da Quaresma (Quadragesima) são modelados diretamente sobre este número: a Igreja prepara os fiéis para a Páscoa através de jejum, oração e conversão.",
      "O número 40 marca o fim de um período e o início de outro: a Apresentação de Jesus no Templo (40 dias após o Natal = 2 de fevereiro). A Ascensão ocorre 40 dias após a Páscoa."
    ],
    "biblia": {
      "referencias": [
        "Mateus 4,2",
        "Deuteronomio 8,2",
        "1Reis 19,8",
        "Lucas 4,1-2"
      ],
      "texto": "“Jesus foi levado pelo Espírito ao deserto para ser tentado pelo diabo. E, tendo jejuado quarenta dias e quarenta noites, teve fome.” (Mt 4,1-2)"
    },
    "patristica": "São Leão Magno: “A Quaresma imita Cristo que jejuou quarenta dias. Nos participamos dEle ao participar de Sua abstinência.”",
    "liturgia": {
      "texto": "A Quaresma dura 40 dias. A Ascensão é celebrada 40 dias após a Páscoa. A Apresentação no Templo cai no 40 dia após o Natal.",
      "usos": [
        "Quaresma",
        "Ascensão",
        "Jejum",
        "Cinzas",
        "Penitência"
      ]
    }
  },
  {
    "id": "n50",
    "categoria": "numerologico",
    "nome": "O Número 50",
    "latim": "Quinquagesima - Jubileum",
    "glifo": "50",
    "resumo": "Número do jubileu e de Pentecostes (50 dias após a Páscoa). O Espírito desceu no quinquagésimo dia — a nova Lei escrita nos corações.",
    "descricao": [
      "O número 50 é o número do jubileu e da libertação. Na Lei mosaica, o ano jubilar era celebrado a cada 50 anos: escravos eram libertados, dívidas perdoadas, terras devolvidas. Era o ano da restauração da ordem criacional.",
      "Pentecostes vem do grego pentekosté — “quinquagésimo” — o 50 dias após a Páscoa. 50 dias após o Êxodo os israelitas receberam a Lei no Sinai (Shavuot). No Novo Testamento, 50 dias após a Ressurreição, o Espírito Santo desceu sobre os apóstolos — a nova Lei escrita não em tábuas de pedra, mas nos corações.",
      "O Tempo Pascal — de Páscoa a Pentecostes — dura exatamente 50 dias. O Ano Santo (Jubileu) remonta diretamente a raiz bíblica do número 50."
    ],
    "biblia": {
      "referencias": [
        "Levítico 25,10",
        "Atos 2,1",
        "Êxodo 19,1",
        "Joel 3,1"
      ],
      "texto": "“Quando chegou o dia de Pentecostes, estavam todos reunidos no mesmo lugar. De repente veio do céu um som como de um vento impetuoso.” (At 2,1-2)"
    },
    "patristica": "Orígenes (séc. III): “Cinquenta é o número do perdão, da alegria, da libertação. Por isso o Espírito desceu no quinquagésimo dia, para que toda a criação fosse libertada.”",
    "liturgia": {
      "texto": "O Tempo Pascal dura 50 dias. Pentecostes encerra com cor vermelha (fogo do Espírito). O Jubileu da Igreja é modelado sobre o número 50. O Aleluia é cantado durante todos os 50 dias pascais.",
      "usos": [
        "Pentecostes",
        "Tempo Pascal",
        "Jubileu",
        "Aleluia",
        "Espírito Santo"
      ]
    }
  }
];
