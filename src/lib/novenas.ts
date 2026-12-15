import { datasMoveis, dia, diasEntre, somarDias } from "@/lib/calendario-liturgico";

// Novenas guiadas. Cada novena tem nove dias que terminam na véspera da festa; pode ser rezada
// também fora das datas. Meditações e orações próprias de cada novena foram escritas para o site;
// as orações comuns (Pai-Nosso, Ave-Maria, Glória) são as da tradição.

export type DiaDeNovena = { tema: string; leitura: string; meditacao: string; pedido: string };
export type Novena = {
  id: string;
  nome: string;
  /** Nome da festa com artigo ("o Natal do Senhor…"), para usar depois de "para" e "preparando". */
  festa: string;
  resumo: string;
  emoji: string;
  /** Dia da festa no ano dado; a novena são os nove dias anteriores. */
  festaEm: (ano: number) => Date;
  inicial?: string;
  oracao: string;
  dias: DiaDeNovena[];
};

export const NOVENAS: Novena[] = [
  {
    id: "sao-jose",
    nome: "Novena a São José",
    festa: "a Solenidade de São José (19 de março)",
    resumo: "Com o guardião da Sagrada Família, pelas famílias, pelos trabalhadores e por uma boa morte.",
    emoji: "🪚",
    festaEm: (a) => dia(a, 3, 19),
    oracao:
      "Glorioso São José, esposo da Virgem Maria e pai adotivo de Jesus, homem justo e silencioso, a quem Deus confiou os seus maiores tesouros: tomai sob a vossa proteção as nossas famílias, o nosso trabalho e toda a Igreja. Ensinai-nos a ouvir a voz de Deus, a obedecer com prontidão e a confiar mesmo quando não entendemos. Alcançai-nos a graça de uma boa morte, nos braços de Jesus e de Maria. Amém.",
    dias: [
      { tema: "Da casa de Davi", leitura: "2Sm 7,12-16", meditacao: "Deus prometeu a Davi um descendente cujo reino não teria fim. Em José, homem simples de Nazaré, essa promessa chega ao seu cumprimento: é por ele que Jesus entra na família de Davi.", pedido: "Pela fidelidade às promessas que fizemos a Deus e às pessoas." },
      { tema: "O homem justo", leitura: "Mt 1,18-21", meditacao: "Diante do que não compreendia, José não quis expor Maria. Sua justiça não é dureza: é retidão unida à misericórdia.", pedido: "Para que sejamos justos sem deixar de ser misericordiosos." },
      { tema: "Obediente à voz de Deus", leitura: "Mt 1,20-25", meditacao: "Ao despertar, José fez o que o anjo lhe ordenou. Não discutiu nem adiou: a fé dele se mostra em gestos concretos.", pedido: "Pela prontidão em fazer a vontade de Deus." },
      { tema: "Em Belém", leitura: "Lc 2,4-7", meditacao: "José procurou um lugar para Maria e não encontrou. Fez o que podia com o pouco que tinha, e ali nasceu o Salvador.", pedido: "Pelos pais e mães que lutam para sustentar a família." },
      { tema: "Protetor na fuga", leitura: "Mt 2,13-15", meditacao: "Na noite, José levantou-se e partiu para o Egito. Protegeu a vida de Jesus deixando para trás a terra e a segurança.", pedido: "Pelos refugiados, migrantes e perseguidos." },
      { tema: "O retorno a Nazaré", leitura: "Mt 2,19-23", meditacao: "Depois do exílio, José recomeça. Volta a uma vida escondida, onde Jesus cresce em sabedoria e graça.", pedido: "Por quem precisa recomeçar a vida depois de uma perda." },
      { tema: "À procura de Jesus", leitura: "Lc 2,41-50", meditacao: "Com Maria, José procurou Jesus por três dias, cheio de aflição. Quem perde Jesus não descansa até reencontrá-lo.", pedido: "Pelos que se afastaram da fé e por suas famílias." },
      { tema: "O carpinteiro", leitura: "Mt 13,54-56", meditacao: "Jesus foi conhecido como o filho do carpinteiro. O trabalho de José, feito com honestidade, santificou o cotidiano.", pedido: "Pelos trabalhadores e por quem procura emprego." },
      { tema: "Padroeiro da Igreja", leitura: "Gn 41,55", meditacao: "“Ide a José”, dizia o faraó ao povo faminto. A Igreja repete essas palavras: o guardião da Sagrada Família guarda também a família de Deus.", pedido: "Pela Igreja e pelos que estão perto da morte." },
    ],
  },
  {
    id: "divina-misericordia",
    nome: "Novena da Divina Misericórdia",
    festa: "o Domingo da Divina Misericórdia (2º domingo da Páscoa)",
    resumo: "Da Sexta-feira Santa ao sábado da Oitava da Páscoa, apresentando cada dia um grupo de pessoas à misericórdia de Jesus.",
    emoji: "✝️",
    festaEm: (a) => somarDias(datasMoveis(a).pascoa, 7),
    oracao:
      "Ó Jesus misericordioso, que do vosso Coração aberto na cruz derramastes sobre o mundo sangue e água, fonte de vida e de perdão: olhai para nós e para o mundo inteiro. Não olheis os nossos pecados, mas a confiança com que nos aproximamos de vós. Derramai a vossa misericórdia sobre as pessoas que hoje vos apresentamos e fazei de nós sinais do vosso perdão para os outros. Jesus, eu confio em vós! Amém.",
    dias: [
      { tema: "Toda a humanidade", leitura: "Jo 19,31-37", meditacao: "Do lado aberto de Jesus correm sangue e água. Ninguém está longe demais desse rio de misericórdia, nem mesmo o maior pecador.", pedido: "Por toda a humanidade, especialmente pelos pecadores." },
      { tema: "Sacerdotes e consagrados", leitura: "Jo 20,19-23", meditacao: "Jesus ressuscitado sopra sobre os apóstolos e lhes confia o perdão dos pecados. Por meio deles, a misericórdia chega a cada pessoa.", pedido: "Pelos sacerdotes, religiosos e religiosas." },
      { tema: "Os que são fiéis", leitura: "Jo 15,9-12", meditacao: "“Permanecei no meu amor.” A fidelidade de cada dia, feita de pequenas coisas, consola o Coração de Jesus.", pedido: "Pelos fiéis que rezam e servem com perseverança." },
      { tema: "Os que ainda não conhecem Jesus", leitura: "Mt 28,16-20", meditacao: "Jesus envia os discípulos a todos os povos. Há muitos que nunca ouviram falar do amor de Deus por eles.", pedido: "Pelos que ainda não conhecem Jesus e pelos missionários." },
      { tema: "Os irmãos separados", leitura: "Jo 17,20-23", meditacao: "Na véspera da Paixão, Jesus rezou pela unidade dos que creriam nele. As divisões entre cristãos ainda ferem o seu Corpo.", pedido: "Pela unidade dos cristãos." },
      { tema: "Os mansos, os humildes e as crianças", leitura: "Mt 11,25-30", meditacao: "O Pai revela os seus segredos aos pequeninos. Os corações simples são os mais parecidos com o Coração de Jesus.", pedido: "Pelas crianças e por todos os humildes de coração." },
      { tema: "Os que vivem a misericórdia", leitura: "Lc 6,36-38", meditacao: "“Sede misericordiosos como o vosso Pai.” Quem perdoa e ajuda o próximo anuncia, sem palavras, a bondade de Deus.", pedido: "Pelos que praticam as obras de misericórdia." },
      { tema: "As almas do purgatório", leitura: "2Mc 12,43-46", meditacao: "Rezar pelos mortos é obra santa e piedosa. A comunhão dos santos une os que ainda caminham e os que se purificam.", pedido: "Pelas almas do purgatório, especialmente nossos familiares falecidos." },
      { tema: "Os tíbios", leitura: "Ap 3,15-20", meditacao: "“Estou à porta e bato.” Mesmo a quem esfriou na fé Jesus continua oferecendo a sua amizade.", pedido: "Pelos que vivem a fé com indiferença, e por nós mesmos quando esfriamos." },
    ],
  },
  {
    id: "espirito-santo",
    nome: "Novena ao Espírito Santo",
    festa: "a Solenidade de Pentecostes",
    resumo: "A novena mais antiga da Igreja: como os apóstolos com Maria, à espera do Espírito Santo. Um dom do Espírito a cada dia.",
    emoji: "🕊️",
    festaEm: (a) => datasMoveis(a).pentecostes,
    inicial:
      "Vinde, Espírito Santo, enchei os corações dos vossos fiéis e acendei neles o fogo do vosso amor. Enviai o vosso Espírito e tudo será criado, e renovareis a face da terra.",
    oracao:
      "Ó Deus, que instruístes os corações dos vossos fiéis com a luz do Espírito Santo, concedei-nos que, no mesmo Espírito, saibamos o que é reto e gozemos sempre da sua consolação. Por Cristo, nosso Senhor. Amém.",
    dias: [
      { tema: "A promessa do Espírito", leitura: "Jo 14,15-17", meditacao: "Jesus não nos deixa órfãos: promete outro Defensor, que permanece conosco para sempre. Preparar-se para Pentecostes é desejar esse dom.", pedido: "Por um desejo sincero de receber o Espírito Santo." },
      { tema: "Dom da Sabedoria", leitura: "1Cor 2,6-10", meditacao: "A sabedoria de Deus não é a do mundo: faz saborear as coisas de Deus e ver tudo à luz do seu amor.", pedido: "Pelo dom da sabedoria, para dar a Deus o primeiro lugar." },
      { tema: "Dom do Entendimento", leitura: "Lc 24,44-48", meditacao: "Jesus abriu a inteligência dos discípulos para compreenderem as Escrituras. O Espírito faz penetrar no sentido da Palavra.", pedido: "Pelo dom do entendimento, para compreender a Palavra de Deus." },
      { tema: "Dom do Conselho", leitura: "Jo 16,12-15", meditacao: "O Espírito da verdade conduz à verdade plena. Nas decisões difíceis, ele ilumina o caminho certo.", pedido: "Pelo dom do conselho, nas escolhas que precisamos fazer." },
      { tema: "Dom da Fortaleza", leitura: "At 4,29-31", meditacao: "Cheios do Espírito, os apóstolos anunciavam a Palavra com coragem. A fortaleza vence o medo e o desânimo.", pedido: "Pelo dom da fortaleza, nas provações e perseguições." },
      { tema: "Dom da Ciência", leitura: "1Cor 12,4-11", meditacao: "Há diversidade de dons, mas o Espírito é o mesmo. A ciência ensina a usar bem as coisas criadas, sem se prender a elas.", pedido: "Pelo dom da ciência, para usar bem os bens deste mundo." },
      { tema: "Dom da Piedade", leitura: "Rm 8,14-17", meditacao: "O Espírito nos faz clamar “Abbá, Pai!”. A piedade é a confiança dos filhos e o carinho para com os irmãos.", pedido: "Pelo dom da piedade, para rezar como filhos." },
      { tema: "Dom do Temor de Deus", leitura: "Is 11,1-3", meditacao: "O temor de Deus não é medo: é o respeito amoroso de quem não quer ofender a quem ama.", pedido: "Pelo dom do temor de Deus, para fugir do pecado." },
      { tema: "Os frutos do Espírito", leitura: "Gl 5,22-25", meditacao: "Amor, alegria, paz, paciência, bondade... Onde o Espírito age, a vida floresce. Que Pentecostes se renove em nós.", pedido: "Pela Igreja inteira, para que viva segundo o Espírito." },
    ],
  },
  {
    id: "santo-antonio",
    nome: "Novena a Santo Antônio",
    festa: "a memória de Santo Antônio (13 de junho)",
    resumo: "Com o santo amigo dos pobres e pregador do Evangelho, pelas necessidades de cada dia e pelas famílias.",
    emoji: "📖",
    festaEm: (a) => dia(a, 6, 13),
    oracao:
      "Glorioso Santo Antônio, amigo dos pobres e pregador incansável do Evangelho, que tantas vezes intercedestes junto a Deus pelos que a vós recorriam: apresentai ao Senhor as nossas necessidades. Alcançai-nos uma fé viva, o amor à Palavra de Deus e a caridade para com os necessitados. Ajudai-nos a reencontrar o que perdemos, sobretudo a graça de Deus, quando dela nos afastamos. Amém.",
    dias: [
      { tema: "Deixar tudo por Cristo", leitura: "Mt 19,27-29", meditacao: "Antônio deixou uma vida confortável para seguir Jesus na pobreza franciscana. Quem deixa algo por Cristo recebe cem vezes mais.", pedido: "Pela generosidade em seguir Jesus." },
      { tema: "Amigo da Palavra", leitura: "Lc 8,11-15", meditacao: "A semente é a Palavra de Deus. Antônio a guardou num coração bom e a fez frutificar em toda a sua pregação.", pedido: "Pelo amor à Sagrada Escritura." },
      { tema: "Pregador do Evangelho", leitura: "Mc 16,15-20", meditacao: "Antônio percorreu cidades pregando a conversão. O Senhor confirmava a Palavra com os sinais que a acompanhavam.", pedido: "Pelos pregadores, catequistas e evangelizadores." },
      { tema: "Amigo dos pobres", leitura: "Mt 25,34-40", meditacao: "O pão de Santo Antônio lembra que a devoção verdadeira se torna partilha. No pobre, servimos o próprio Cristo.", pedido: "Pelos que passam fome e por quem os ajuda." },
      { tema: "O que estava perdido", leitura: "Lc 15,8-10", meditacao: "A mulher acende a lâmpada e varre a casa até achar a moeda. Antônio é lembrado por ajudar a encontrar o que se perdeu; o maior achado é a graça de Deus.", pedido: "Por quem perdeu a fé, a esperança ou o rumo." },
      { tema: "Construtor da paz", leitura: "Mt 5,3-9", meditacao: "Antônio reconciliou famílias e cidades divididas. Os que promovem a paz serão chamados filhos de Deus.", pedido: "Pela paz nas famílias e nas comunidades." },
      { tema: "Humilde e penitente", leitura: "Lc 18,9-14", meditacao: "Grande sábio, Antônio se fez pequeno. Deus acolhe a oração de quem reconhece a própria necessidade.", pedido: "Pela humildade e por uma boa confissão." },
      { tema: "Com o Menino Jesus", leitura: "Mc 10,13-16", meditacao: "Antônio é representado com o Menino Jesus nos braços. Jesus abraça as crianças e nos pede um coração de criança.", pedido: "Pelas crianças e por todos os que cuidam delas." },
      { tema: "Protetor das famílias", leitura: "Jo 2,1-11", meditacao: "Em Caná, Jesus abençoa um casamento. O povo invoca Santo Antônio pelos namorados, noivos e casais.", pedido: "Pelos casais, noivos e namorados." },
    ],
  },
  {
    id: "sagrado-coracao",
    nome: "Novena ao Sagrado Coração de Jesus",
    festa: "a Solenidade do Sagrado Coração de Jesus",
    resumo: "Nove dias contemplando o amor de Jesus, que se fez manso, humilde e ferido por nós.",
    emoji: "❤️‍🔥",
    festaEm: (a) => datasMoveis(a).sagradoCoracao,
    oracao:
      "Sagrado Coração de Jesus, fonte de todo amor e de toda consolação, que tanto amastes os homens e tão pouco sois amado: nós vos consagramos a nossa vida, as nossas famílias e o nosso trabalho. Tornai o nosso coração semelhante ao vosso, manso e humilde. Recebei as nossas reparações e as nossas súplicas, e não permitais que jamais nos separemos de vós. Sagrado Coração de Jesus, nós confiamos em vós! Amém.",
    dias: [
      { tema: "Ele nos amou primeiro", leitura: "1Jo 4,7-10", meditacao: "Não fomos nós que amamos a Deus: foi ele que nos amou e enviou o seu Filho. Toda devoção começa por acolher esse amor.", pedido: "Para que acreditemos no amor de Deus por nós." },
      { tema: "Manso e humilde", leitura: "Mt 11,28-30", meditacao: "Jesus convida os cansados a descansar nele e a aprender do seu Coração manso e humilde.", pedido: "Pelos cansados e sobrecarregados." },
      { tema: "O Bom Pastor", leitura: "Jo 10,11-16", meditacao: "O Bom Pastor conhece as suas ovelhas e dá a vida por elas. Ninguém é anônimo para o Coração de Jesus.", pedido: "Pelos pastores da Igreja." },
      { tema: "A ovelha perdida", leitura: "Lc 15,1-7", meditacao: "Há mais alegria no céu por um pecador que se converte. O Coração de Jesus vai atrás de quem se perdeu.", pedido: "Pela conversão dos pecadores." },
      { tema: "Coração compassivo", leitura: "Mc 6,30-34", meditacao: "Jesus viu a multidão e teve compaixão, porque eram como ovelhas sem pastor. Antes de ensinar, ele se comove.", pedido: "Pelos que sofrem e se sentem sozinhos." },
      { tema: "O Coração ferido", leitura: "Jo 19,31-37", meditacao: "A lança abriu o lado de Jesus. Do Coração ferido nascem os sacramentos e a Igreja.", pedido: "Em reparação pelas ofensas ao amor de Jesus." },
      { tema: "Fonte de água viva", leitura: "Jo 7,37-39", meditacao: "“Quem tem sede venha a mim e beba.” Do Coração de Cristo brotam rios de água viva: o Espírito Santo.", pedido: "Por todos os que têm sede de sentido e de Deus." },
      { tema: "O Coração na Eucaristia", leitura: "Jo 6,51-56", meditacao: "Na Eucaristia, o Coração de Jesus continua a se dar inteiro. Quem comunga permanece nele.", pedido: "Por um amor maior à Eucaristia." },
      { tema: "O reinado do amor", leitura: "Ef 3,14-19", meditacao: "Que possamos compreender a largura, o comprimento, a altura e a profundidade do amor de Cristo, que ultrapassa todo conhecimento.", pedido: "Pelas famílias consagradas ao Sagrado Coração." },
    ],
  },
  {
    id: "nossa-senhora-aparecida",
    nome: "Novena a Nossa Senhora Aparecida",
    festa: "a Solenidade de Nossa Senhora Aparecida, Padroeira do Brasil (12 de outubro)",
    resumo: "Com a Mãe encontrada nas águas do rio Paraíba, pelas famílias, pelos trabalhadores e pelo Brasil.",
    emoji: "👑",
    festaEm: (a) => dia(a, 10, 12),
    oracao:
      "Ó Senhora Aparecida, Mãe de Deus e nossa Mãe, Padroeira do Brasil: assim como vos deixastes encontrar nas águas do rio Paraíba pelos pescadores pobres, deixai-vos encontrar por nós em nossas necessidades. Abençoai nossas famílias, nossa pátria e a Igreja no Brasil. Levai-nos sempre a Jesus, vosso Filho, e ensinai-nos a fazer tudo o que ele nos disser. Amém.",
    dias: [
      { tema: "Os pescadores", leitura: "Lc 5,4-11", meditacao: "Em 1717, três pescadores lançaram as redes sem nada pescar, até encontrarem a imagem. Como Pedro, confiaram e lançaram as redes outra vez.", pedido: "Pelos trabalhadores e por quem está sem emprego." },
      { tema: "Encontrada nas águas", leitura: "Mt 14,22-33", meditacao: "Primeiro veio o corpo, depois a cabeça da imagem. No meio das águas agitadas, Jesus estende a mão a quem afunda.", pedido: "Pelos que estão perdidos e com medo." },
      { tema: "Mãe dos pobres", leitura: "Lc 1,46-55", meditacao: "Maria canta o Deus que eleva os humildes. Aparecida escolheu os pobres para se manifestar.", pedido: "Pelos pobres e excluídos do nosso país." },
      { tema: "Fazei o que ele vos disser", leitura: "Jo 2,1-11", meditacao: "Em Caná, Maria percebe a necessidade e aponta para Jesus. Toda devoção a ela termina nele.", pedido: "Pelos casais e pelas famílias em dificuldade." },
      { tema: "Mãe da Igreja", leitura: "Jo 19,25-27", meditacao: "Ao pé da cruz, Jesus nos deu Maria como Mãe. O discípulo a recebeu em sua casa.", pedido: "Pela Igreja no Brasil, seus bispos, padres e leigos." },
      { tema: "A casa da Mãe", leitura: "Lc 2,41-52", meditacao: "A Sagrada Família subia todo ano a Jerusalém. Milhões de romeiros sobem a Aparecida como quem volta para a casa da Mãe.", pedido: "Pelos romeiros e peregrinos." },
      { tema: "Liberdade", leitura: "Lc 4,16-21", meditacao: "A tradição conta que as correntes de um escravo se soltaram diante da imagem. Jesus veio proclamar a libertação aos cativos.", pedido: "Por todos os que vivem alguma forma de escravidão ou vício." },
      { tema: "Mãe das famílias", leitura: "Cl 3,12-17", meditacao: "Paciência, perdão e caridade fazem da casa um lugar de Deus. Maria ensina a guardar tudo no coração.", pedido: "Pelas famílias brasileiras." },
      { tema: "Rainha e Padroeira", leitura: "Lc 11,27-28", meditacao: "Feliz quem ouve a Palavra de Deus e a põe em prática. Maria é bem-aventurada sobretudo porque acreditou.", pedido: "Pelo Brasil, pelos governantes e pela paz." },
    ],
  },
  {
    id: "imaculada-conceicao",
    nome: "Novena da Imaculada Conceição",
    festa: "a Solenidade da Imaculada Conceição (8 de dezembro)",
    resumo: "No caminho do Advento, com Maria preservada do pecado para ser a Mãe do Salvador.",
    emoji: "🤍",
    festaEm: (a) => dia(a, 12, 8),
    oracao:
      "Ó Virgem Maria, concebida sem pecado, escolhida desde sempre para ser a Mãe do Salvador: olhai por nós, que recorremos a vós. Alcançai-nos de vosso Filho a pureza de coração, a força para vencer o pecado e a alegria de dizer sim a Deus em todas as coisas. Ó Maria concebida sem pecado, rogai por nós que recorremos a vós. Amém.",
    dias: [
      { tema: "Escolhida desde o princípio", leitura: "Ef 1,3-6", meditacao: "Deus nos escolheu em Cristo antes da criação do mundo. Em Maria, essa escolha se realiza de modo perfeito.", pedido: "Para reconhecermos que também fomos escolhidos por amor." },
      { tema: "A promessa no Éden", leitura: "Gn 3,9-15", meditacao: "Logo depois da queda, Deus promete a vitória da descendência da mulher. Maria é o início dessa vitória.", pedido: "Pela força na luta contra o mal." },
      { tema: "Cheia de graça", leitura: "Lc 1,26-29", meditacao: "O anjo não chama Maria pelo nome: chama-a “cheia de graça”. Nela, não há espaço para o pecado.", pedido: "Pela graça de vivermos em amizade com Deus." },
      { tema: "A serva do Senhor", leitura: "Lc 1,34-38", meditacao: "“Faça-se em mim segundo a tua palavra.” A pureza de Maria é disponibilidade total a Deus.", pedido: "Pela humildade e pela obediência." },
      { tema: "Mãe do Salvador", leitura: "Gl 4,4-7", meditacao: "Na plenitude dos tempos, Deus enviou o seu Filho, nascido de mulher, para que recebêssemos a adoção de filhos.", pedido: "Pelas mães e pelas gestantes." },
      { tema: "Mulher de fé", leitura: "Lc 1,39-45", meditacao: "Isabel proclama: feliz aquela que acreditou. A fé de Maria a coloca a caminho, a serviço.", pedido: "Por uma fé que se torna serviço." },
      { tema: "Junto à cruz", leitura: "Jo 19,25-27", meditacao: "A Imaculada não foi poupada da dor. Junto à cruz, ela permanece de pé e se torna nossa Mãe.", pedido: "Pelos que sofrem e pelos doentes." },
      { tema: "Com os apóstolos", leitura: "At 1,12-14", meditacao: "Depois da Ascensão, os discípulos perseveravam na oração com Maria. Ela está no coração da Igreja que reza.", pedido: "Pela unidade e pela santidade da Igreja." },
      { tema: "Sinal no céu", leitura: "Ap 12,1-6", meditacao: "Uma mulher vestida de sol, com a lua sob os pés. Maria é o sinal da vitória de Deus e da esperança da Igreja.", pedido: "Por uma esperança firme no meio das provações." },
    ],
  },
  {
    id: "natal",
    nome: "Novena de Natal",
    festa: "o Natal do Senhor (25 de dezembro)",
    resumo: "De 16 a 24 de dezembro, preparando o coração e a casa para acolher Jesus que nasce.",
    emoji: "⭐",
    festaEm: (a) => dia(a, 12, 25),
    oracao:
      "Senhor Jesus, Filho eterno do Pai, que por amor de nós vos fizestes homem no seio da Virgem Maria: preparai o nosso coração para vos acolher neste Natal. Afastai de nós tudo o que nos fecha à vossa presença e fazei de nossas casas um presépio onde possais nascer. Vinde, Senhor Jesus! Amém.",
    dias: [
      { tema: "A promessa", leitura: "Is 7,10-14", meditacao: "Deus prometeu um sinal: a virgem conceberá e dará à luz um filho, o Emanuel. O Natal começa na fidelidade de Deus, que não esquece suas promessas.", pedido: "Pela confiança em Deus, mesmo quando a espera é longa." },
      { tema: "Uma grande luz", leitura: "Is 9,1-6", meditacao: "O povo que andava nas trevas viu uma grande luz. Um menino nos foi dado: Príncipe da Paz.", pedido: "Por quem vive na escuridão da tristeza ou do desânimo." },
      { tema: "O anúncio a Maria", leitura: "Lc 1,26-38", meditacao: "Maria ouve, pergunta e responde: faça-se. É no sim dela que Deus entra na nossa história.", pedido: "Por um coração disponível como o de Maria." },
      { tema: "José, o justo", leitura: "Mt 1,18-24", meditacao: "José acolhe Maria e o Menino como dom de Deus. Sem barulho, ele protege o mistério.", pedido: "Pelos pais e por todas as famílias." },
      { tema: "A visita a Isabel", leitura: "Lc 1,39-45", meditacao: "Maria parte apressadamente para servir. Quem leva Jesus leva alegria: o menino salta no ventre de Isabel.", pedido: "Pelas gestantes e pelos idosos que precisam de companhia." },
      { tema: "O cântico de Maria", leitura: "Lc 1,46-55", meditacao: "Maria canta o Deus que olha para os pequenos e sacia os famintos. O Natal é a festa dos humildes.", pedido: "Pelos pobres e pelos que passarão o Natal sem nada." },
      { tema: "O Sol que nasce do alto", leitura: "Lc 1,67-79", meditacao: "Zacarias bendiz a Deus que visitou o seu povo. Do alto vem nos visitar o Sol nascente, para iluminar os que estão nas trevas.", pedido: "Pelos que anunciam o Evangelho." },
      { tema: "A caminho de Belém", leitura: "Lc 2,1-5", meditacao: "Maria e José obedecem ao decreto e se põem a caminho. Deus se serve até das ordens humanas para cumprir o seu plano.", pedido: "Pelos migrantes e pelos que não têm casa." },
      { tema: "Não havia lugar", leitura: "Lc 2,6-14", meditacao: "Não havia lugar para eles na hospedaria. Esta noite, que haja lugar para Jesus em nós e em nossa casa.", pedido: "Para que Jesus encontre lugar em nossa vida e em nossa família." },
    ],
  },
];

export const novenaPorId = (id: string) => NOVENAS.find((n) => n.id === id) ?? null;

/** Primeiro e último dia da novena (os nove dias antes da festa) no ano da festa. */
export function janelaDaNovena(n: Novena, ano: number) {
  const festa = n.festaEm(ano);
  return { inicio: somarDias(festa, -9), fim: somarDias(festa, -1), festa };
}

/** Próxima novena desta: a que está em curso ou a próxima a começar (pode ser no ano seguinte). */
export function proximaJanela(n: Novena, hoje: Date) {
  for (const ano of [hoje.getFullYear(), hoje.getFullYear() + 1]) {
    const j = janelaDaNovena(n, ano);
    if (diasEntre(hoje, j.fim) >= 0) return j;
  }
  return janelaDaNovena(n, hoje.getFullYear() + 1);
}

export type SituacaoDaNovena = { novena: Novena; inicio: Date; fim: Date; festa: Date; diaAtual: number | null; faltam: number };

/** Todas as novenas, da mais próxima à mais distante, com o dia de hoje (1 a 9) se estiver em curso. */
export function calendarioDeNovenas(hoje: Date): SituacaoDaNovena[] {
  return NOVENAS.map((novena) => {
    const j = proximaJanela(novena, hoje);
    const faltam = diasEntre(hoje, j.inicio);
    return { novena, ...j, faltam, diaAtual: faltam <= 0 ? 1 - faltam : null };
  }).sort((a, b) => a.inicio.getTime() - b.inicio.getTime());
}

/** Link da leitura na Bíblia do site ("Mt 1,18-24" → /biblia?livro=Mt&capitulo=1&versiculo=18). */
export function linkDaLeitura(ref: string) {
  const m = /^(\S+)\s+(\d+),(\d+)/.exec(ref) ?? /^(\S+)\s+(\d+)/.exec(ref);
  if (!m) return "/biblia";
  return `/biblia?livro=${encodeURIComponent(m[1])}&capitulo=${m[2]}${m[3] ? `&versiculo=${m[3]}` : ""}`;
}

export const ordinal = (n: number) => `${n}º`;
