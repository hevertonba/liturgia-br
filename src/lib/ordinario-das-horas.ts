// Ordinário da Liturgia das Horas: a estrutura fixa de cada Hora, com rubricas e textos.
// Textos litúrgicos: tradução oficial da CNBB. Gerado a partir do texto organizado em liturgiadashoras.online.

export type BlocoDoOrdinario = { t: "secao" | "rubrica" | "texto" | "rotulo" | "salmo" | "titulo" | "epigrafe" | "latim"; x: string };
export type ParteDoOrdinario = { id: string; nome: string; blocos: BlocoDoOrdinario[] };

export const ORDINARIO: ParteDoOrdinario[] = [
  {
    "id": "invitatorio",
    "nome": "Invitatório",
    "blocos": [
      {
        "t": "rubrica",
        "x": "O Invitatório tem seu lugar no início da oração cotidiana, ou seja, antepõe-se ao Ofício das Leituras, ou às Laudes, conforme se comece o dia por uma ou por outra ação litúrgica."
      },
      {
        "t": "texto",
        "x": "V. Abri os meus lábios, ó Senhor.\nR. E minha boca anunciará vosso louvor."
      },
      {
        "t": "rubrica",
        "x": "Em seguida diz-se o Salmo 94(95) com sua antífona, em forma responsorial. Anuncia-se a antífona e imediatamente repete-se a mesma. Depois de cada estrofe, repete-se de novo."
      },
      {
        "t": "rubrica",
        "x": "Na recitação individual não é necessário repetir a antífona; basta dizê-la no começo e no fim do salmo."
      },
      {
        "t": "salmo",
        "x": "Salmo 94(95)"
      },
      {
        "t": "titulo",
        "x": "Convite ao louvor de Deus"
      },
      {
        "t": "epigrafe",
        "x": "Animai-vos uns aos outros, dia após dia, enquanto ainda se disser ‘hoje’ (Hb 3,13)."
      },
      {
        "t": "rubrica",
        "x": "Um solista canta ou reza a antífona, e a assembleia a repete."
      },
      {
        "t": "texto",
        "x": "–1 Vinde, exultemos de alegria no Senhor, *\naclamemos o Rochedo que nos salva!\n–2 Ao seu encontro caminhemos com louvores, *\ne com cantos de alegria o celebremos!"
      },
      {
        "t": "rubrica",
        "x": "Repete-se a antífona."
      },
      {
        "t": "texto",
        "x": "–3 Na verdade, o Senhor é o grande Deus, *\no grande Rei, muito maior que os deuses todos.\n–4 Tem nas mãos as profundezas dos abismos, *\ne as alturas das montanhas lhe pertencem;\n–5 o mar é dele, pois foi ele quem o fez, *\ne a terra firme suas mãos a modelaram."
      },
      {
        "t": "rubrica",
        "x": "Repete-se a antífona."
      },
      {
        "t": "texto",
        "x": "–6 Vinde adoremos e prostremo-nos por terra, *\ne ajoelhemos ante o Deus que nos criou!\n=7 Porque ele é o nosso Deus, nosso Pastor, †\ne nós somos o seu povo e seu rebanho, *\nas ovelhas que conduz com sua mão."
      },
      {
        "t": "rubrica",
        "x": "Repete-se a antífona."
      },
      {
        "t": "texto",
        "x": "=8 Oxalá ouvísseis hoje a sua voz: †\n“Não fecheis os corações como em Meriba, *\n9 como em Massa, no deserto, aquele dia,\n– em que outrora vossos pais me provocaram, *\napesar de terem visto as minhas obras”."
      },
      {
        "t": "rubrica",
        "x": "Repete-se a antífona."
      },
      {
        "t": "texto",
        "x": "=10 Quarenta anos desgostou-me aquela raça †\ne eu disse: “Eis um povo transviado, *\n11 seu coração não conheceu os meus caminhos!”\n– E por isso lhes jurei na minha ira: *\n“Não entrarão no meu repouso prometido!”"
      },
      {
        "t": "rubrica",
        "x": "Repete-se a antífona."
      },
      {
        "t": "rotulo",
        "x": "Cantado"
      },
      {
        "t": "texto",
        "x": "Demos glória a Deus Pai onipotente\ne a seu Filho, Jesus Cristo, Senhor nosso, †\ne ao Espírito que habita em nosso peito *\npelos séculos dos séculos. Amém."
      },
      {
        "t": "rotulo",
        "x": "Rezado"
      },
      {
        "t": "texto",
        "x": "– Glória ao Pai e ao Filho e ao Espírito Santo. *\nComo era no princípio, agora e sempre. Amém."
      },
      {
        "t": "rubrica",
        "x": "Repete-se a antífona."
      },
      {
        "t": "rubrica",
        "x": "O salmo 94(95) pode ser substituído pelo salmo (99)100, salmo 66(67), ou salmo 23(24), abaixo. Se um destes salmos ocorre no Ofício, em seu lugar diz-se o salmo 94(95)."
      },
      {
        "t": "rubrica",
        "x": "Quando o Invitatório é recitado antes das Laudes, pode ser omitido o salmo com sua antífona, conforme as circunstâncias."
      },
      {
        "t": "salmo",
        "x": "Salmo 23(24)"
      },
      {
        "t": "titulo",
        "x": "Entrada do Senhor no templo"
      },
      {
        "t": "epigrafe",
        "x": "Na ascensão, as portas do céu se abriram para o Cristo (Sto. Irineu)."
      },
      {
        "t": "texto",
        "x": "–1 Ao Senhor pertence a terra e o que ela encerra, *\no mundo inteiro com os seres que o povoam;\n–2 porque ele a tornou firme sobre os mares, *\ne sobre as águas a mantém inabalável."
      },
      {
        "t": "texto",
        "x": "R."
      },
      {
        "t": "texto",
        "x": "–3 “Quem subirá até o monte do Senhor, *\nquem ficará em sua santa habitação?”\n=4 “Quem tem mãos puras e inocente coração, †\nquem não dirige sua mente para o crime, *\nnem jura falso para o dano de seu próximo."
      },
      {
        "t": "texto",
        "x": "R."
      },
      {
        "t": "texto",
        "x": "–5 Sobre este desce a bênção do Senhor *\ne a recompensa de seu Deus e Salvador”.\n–6 “É assim a geração dos que o procuram, *\ne do Deus de Israel buscam a face”."
      },
      {
        "t": "texto",
        "x": "R."
      },
      {
        "t": "texto",
        "x": "=7 “Ó portas, levantai vossos frontões! †\nElevai-vos bem mais alto, antigas portas, *\na fim de que o Rei da glória possa entrar!”"
      },
      {
        "t": "texto",
        "x": "R."
      },
      {
        "t": "texto",
        "x": "=8 Dizei-nos: “Quem é este Rei da glória?” †\n“É o Senhor, o valoroso, o onipotente, *\no Senhor, o poderoso nas batalhas!”"
      },
      {
        "t": "texto",
        "x": "R."
      },
      {
        "t": "texto",
        "x": "=9 “Ó portas, levantai vossos frontões! †\nElevai-vos bem mais alto, antigas portas, *\na fim de que o Rei da glória possa entrar!”"
      },
      {
        "t": "texto",
        "x": "R."
      },
      {
        "t": "texto",
        "x": "=10 Dizei-nos: “Quem é este Rei da glória?” †\n“O Rei da glória é o Senhor onipotente, *\no Rei da glória é o Senhor Deus do universo!”"
      },
      {
        "t": "texto",
        "x": "R."
      },
      {
        "t": "texto",
        "x": "– Glória ao Pai e ao Filho e ao Espírito Santo. *\nComo era no princípio, agora e sempre. Amém."
      },
      {
        "t": "texto",
        "x": "R."
      },
      {
        "t": "salmo",
        "x": "Salmo 66(67)"
      },
      {
        "t": "titulo",
        "x": "Todos os povos celebrem o Senhor"
      },
      {
        "t": "epigrafe",
        "x": "Sabei, pois, que esta salvação de Deus já foi comunicada aos pagãos! (At 28,28)."
      },
      {
        "t": "texto",
        "x": "–2 Que Deus nos dê a sua graça e sua bênção, *\ne sua face resplandeça sobre nós!\n–3 † Que na terra se conheça o seu caminho *\ne a sua salvação por entre os povos."
      },
      {
        "t": "texto",
        "x": "R."
      },
      {
        "t": "texto",
        "x": "–4 Que as nações vos glorifiquem, ó Senhor, *\nque todas as nações vos glorifiquem!"
      },
      {
        "t": "texto",
        "x": "R."
      },
      {
        "t": "texto",
        "x": "–5 Exulte de alegria a terra inteira, *\npois julgais o universo com justiça;\n– os povos governais com retidão, *\ne guiais, em toda a terra, as nações."
      },
      {
        "t": "texto",
        "x": "R."
      },
      {
        "t": "texto",
        "x": "–6 Que as nações vos glorifiquem, ó Senhor, *\nque todas as nações vos glorifiquem!"
      },
      {
        "t": "texto",
        "x": "R."
      },
      {
        "t": "texto",
        "x": "–7 A terra produziu sua colheita: *\no Senhor e nosso Deus nos abençoa.\n–8 Que o Senhor e nosso Deus nos abençoe, *\ne o respeitem os confins de toda a terra!"
      },
      {
        "t": "texto",
        "x": "R."
      },
      {
        "t": "texto",
        "x": "– Glória ao Pai e ao Filho e ao Espírito Santo. *\nComo era no princípio, agora e sempre. Amém."
      },
      {
        "t": "texto",
        "x": "R."
      },
      {
        "t": "salmo",
        "x": "Salmo 99(100)"
      },
      {
        "t": "titulo",
        "x": "Alegria dos que entram no templo"
      },
      {
        "t": "epigrafe",
        "x": "O Senhor ordena aos que foram salvos que cantem o hino de vitória (Sto. Atanásio)."
      },
      {
        "t": "texto",
        "x": "=2 Aclamai o Senhor, ó terra inteira, †\nservi ao Senhor com alegria, *\nide a ele cantando jubilosos!"
      },
      {
        "t": "texto",
        "x": "R."
      },
      {
        "t": "texto",
        "x": "=3 Sabei que o Senhor, só ele, é Deus, †\nEle mesmo nos fez, e somos seus, *\nnós somos seu povo e seu rebanho."
      },
      {
        "t": "texto",
        "x": "R."
      },
      {
        "t": "texto",
        "x": "=4 Entrai por suas portas dando graças, †\ne em seus átrios com hinos de louvor; *\ndai-lhe graças, seu nome bendizei!"
      },
      {
        "t": "texto",
        "x": "R."
      },
      {
        "t": "texto",
        "x": "=5 Sim, é bom o Senhor e nosso Deus, †\nsua bondade perdura para sempre, *\nseu amor é fiel eternamente!"
      },
      {
        "t": "texto",
        "x": "R."
      },
      {
        "t": "texto",
        "x": "– Glória ao Pai e ao Filho e ao Espírito Santo. *\nComo era no princípio, agora e sempre. Amém."
      },
      {
        "t": "texto",
        "x": "R."
      }
    ]
  },
  {
    "id": "oficio-das-leituras",
    "nome": "Ofício das Leituras",
    "blocos": [
      {
        "t": "texto",
        "x": "V. Vinde, ó Deus, em meu auxílio.\nR. Socorrei-me sem demora.\nGlória ao Pai e ao Filho e ao Espírito Santo. *\nComo era no princípio, agora e sempre. Amém. (Aleluia)."
      },
      {
        "t": "rubrica",
        "x": "O Aleluia entre parênteses é omitido só na Quaresma."
      },
      {
        "t": "rubrica",
        "x": "Quando o Invitatório precede imediatamente, omite-se a introdução acima."
      },
      {
        "t": "secao",
        "x": "HINO"
      },
      {
        "t": "rubrica",
        "x": "Em seguida, diz-se o hino correspondente ao Ofício do dia."
      },
      {
        "t": "rubrica",
        "x": "Pode-se escolher também outro hino aprovado pela Conferência episcopal, que corresponda ao Ofício do dia e do Tempo."
      },
      {
        "t": "secao",
        "x": "SALMODIA"
      },
      {
        "t": "rubrica",
        "x": "Terminado o hino, segue-se a salmodia, que consta de três salmos ou partes de salmos, que se dizem com as antífonas correspondentes."
      },
      {
        "t": "secao",
        "x": "VERSÍCULO"
      },
      {
        "t": "rubrica",
        "x": "Antes das leituras diz-se o versículo, que faz a transição da salmodia para a escuta da Palavra de Deus."
      },
      {
        "t": "secao",
        "x": "LEITURAS"
      },
      {
        "t": "rubrica",
        "x": "Há duas leituras. A primeira é bíblica com seu responsório, conforme requer o Ofício do dia, e toma-se do Próprio do Tempo, exceto nas solenidades e festas, quando se toma do Próprio ou do Comum."
      },
      {
        "t": "rubrica",
        "x": "Nas celebrações dos Santos, a segunda leitura é hagiográfica nas solenidades, festas e memórias. Nos demais Ofícios, a segunda leitura é tomada de obras dos Santos Padres ou de Escritores eclesiásticos."
      },
      {
        "t": "rubrica",
        "x": "Após a leitura, segue-se um responsório correspondente."
      },
      {
        "t": "secao",
        "x": "HINO TE DEUM (A VÓS, Ó DEUS, LOUVAMOS)"
      },
      {
        "t": "rubrica",
        "x": "Nos domingos, nos dias da oitava da Páscoa, nas solenidades e festas, depois da segunda leitura e seu responsório, se diz o seguinte:"
      },
      {
        "t": "texto",
        "x": "A vós, ó Deus, louvamos,\na vós, Senhor, cantamos.\nA vós, Eterno Pai,\nadora toda a terra."
      },
      {
        "t": "texto",
        "x": "A vós cantam os anjos,\nos céus e seus poderes:\nSois Santo, Santo, Santo,\nSenhor, Deus do universo!"
      },
      {
        "t": "texto",
        "x": "Proclamam céus e terra\na vossa imensa glória.\nA vós celebra o coro\nglorioso dos Apóstolos,"
      },
      {
        "t": "texto",
        "x": "Vos louva dos Profetas\na nobre multidão\ne o luminoso exército\ndos vossos santos Mártires."
      },
      {
        "t": "texto",
        "x": "A vós por toda a terra\nproclama a Santa Igreja,\nó Pai onipotente,\nde imensa majestade,"
      },
      {
        "t": "texto",
        "x": "e adora juntamente\no vosso Filho único,\nDeus vivo e verdadeiro,\ne ao vosso Santo Espírito."
      },
      {
        "t": "texto",
        "x": "Ó Cristo, Rei da glória,\ndo Pai eterno Filho,\nnascestes duma Virgem,\na fim de nos salvar."
      },
      {
        "t": "texto",
        "x": "Sofrendo vós a morte,\nda morte triunfastes\nabrindo aos que têm fé\ndos céus o reino eterno."
      },
      {
        "t": "texto",
        "x": "Sentastes à direita\nde Deus, do Pai na glória.\nNós cremos que de novo\nvireis como juiz."
      },
      {
        "t": "texto",
        "x": "Portanto, vos pedimos:\nsalvai os vossos servos,\nque vós, Senhor, remistes\ncom sangue precioso."
      },
      {
        "t": "texto",
        "x": "Fazei-nos ser contados,\nSenhor, vos suplicamos,\nem meio a vossos santos\nna vossa eterna glória."
      },
      {
        "t": "rubrica",
        "x": "(A parte que se segue pode ser omitida, se for oportuno)."
      },
      {
        "t": "texto",
        "x": "Salvai o vosso povo.\nSenhor, abençoai-o.\nRegei-nos e guardai-nos\naté a vida eterna."
      },
      {
        "t": "texto",
        "x": "Senhor, em cada dia,\nfiéis, vos bendizemos,\nlouvamos vosso nome\nagora e pelos séculos."
      },
      {
        "t": "texto",
        "x": "Dignai-vos, neste dia,\nguardar-nos do pecado.\nSenhor, tende piedade\nde nós, que a vós clamamos."
      },
      {
        "t": "texto",
        "x": "Que desça sobre nós,\nSenhor, a vossa graça,\nporque em vós pusemos\na nossa confiança."
      },
      {
        "t": "texto",
        "x": "Fazei que eu, para sempre,\nnão seja envergonhado:\nEm vós, Senhor, confio,\nsois vós minha esperança!"
      },
      {
        "t": "secao",
        "x": "ORAÇÃO CONCLUSIVA"
      },
      {
        "t": "rubrica",
        "x": "Depois do Te Deum, ou depois do segundo responsório, quando não há Te Deum, se diz a oração Conclusiva."
      },
      {
        "t": "rubrica",
        "x": "Antes da Oração, se diz Oremos, e se acrescenta a conclusão correspondente, isto é:"
      },
      {
        "t": "rubrica",
        "x": "Se a oração se dirige ao Pai:"
      },
      {
        "t": "texto",
        "x": "Por nosso Senhor Jesus Cristo, vosso Filho, na unidade do Espírito Santo."
      },
      {
        "t": "rubrica",
        "x": "Se se dirige ao Pai, com menção do Filho na parte final:"
      },
      {
        "t": "texto",
        "x": "Que convosco vive e reina, na unidade do Espírito Santo."
      },
      {
        "t": "rubrica",
        "x": "Se se dirige ao Filho:"
      },
      {
        "t": "texto",
        "x": "Vós, que sois Deus com o Pai, na unidade do Espírito Santo."
      },
      {
        "t": "rubrica",
        "x": "E responde-se:"
      },
      {
        "t": "texto",
        "x": "Amém."
      },
      {
        "t": "rubrica",
        "x": "Depois, pelo menos na celebração comunitária, acrescenta-se a aclamação:"
      },
      {
        "t": "texto",
        "x": "Bendigamos ao Senhor.\nR. Graças a Deus."
      },
      {
        "t": "rubrica",
        "x": "Se o Ofício das Leituras for integrado na celebração de uma vigília dominical ou de uma solenidade, antes do Hino Te Deum dizem-se os cânticos correspondentes e proclama-se o Evangelho."
      },
      {
        "t": "rubrica",
        "x": "Se o Ofício das Leituras é rezado imediatamente antes de outra Hora, pode-se então, no começo do referido Ofício, dizer o Hino correspondente a essa Hora; no fim, omitem-se a oração e a aclamação, e no início da Hora seguinte omite-se o versículo introdutório com o Glória ao Pai."
      }
    ]
  },
  {
    "id": "laudes",
    "nome": "Laudes",
    "blocos": [
      {
        "t": "texto",
        "x": "V. Vinde, ó Deus, em meu auxílio.\nR. Socorrei-me sem demora.\nGlória ao Pai e ao Filho e ao Espírito Santo. *\nComo era no princípio, agora e sempre. Amém. (Aleluia)."
      },
      {
        "t": "rubrica",
        "x": "O Aleluia entre parênteses é omitido só na Quaresma."
      },
      {
        "t": "rubrica",
        "x": "Quando o Invitatório precede imediatamente, omite-se a introdução acima."
      },
      {
        "t": "secao",
        "x": "HINO"
      },
      {
        "t": "rubrica",
        "x": "Em seguida, diz-se o hino correspondente ao Ofício do dia."
      },
      {
        "t": "rubrica",
        "x": "Pode-se escolher também outro hino aprovado pela Conferência episcopal, que corresponda ao Ofício do dia e do Tempo."
      },
      {
        "t": "secao",
        "x": "SALMODIA"
      },
      {
        "t": "rubrica",
        "x": "Terminado o hino, segue-se a salmodia, que consta de um salmo matutino, de um cântico do Antigo Testamento e de um salmo de louvor, cada qual com sua antífona correspondente."
      },
      {
        "t": "rubrica",
        "x": "Terminada a salmodia, faz-se a leitura breve ou longa."
      },
      {
        "t": "secao",
        "x": "LEITURA BREVE"
      },
      {
        "t": "rubrica",
        "x": "Na celebração com o povo, conforme as circunstâncias, pode-se acrescentar uma breve homilia para explicar a leitura."
      },
      {
        "t": "secao",
        "x": "LEITURA MAIS LONGA"
      },
      {
        "t": "rubrica",
        "x": "Pode-se escolher à vontade uma leitura mais longa, principalmente na celebração com o povo, segundo a norma do n. 46 da Instrução."
      },
      {
        "t": "secao",
        "x": "RESPOSTA À PALAVRA DE DEUS"
      },
      {
        "t": "rubrica",
        "x": "Depois da leitura ou da homilia, se oportuno, pode-se guardar algum tempo de silêncio."
      },
      {
        "t": "rubrica",
        "x": "Em seguida, apresenta-se um canto responsorial ou responsório breve, que se encontra logo depois da leitura breve."
      },
      {
        "t": "rubrica",
        "x": "Outros cantos do mesmo gênero podem ser cantados em seu lugar, uma vez que sejam aprovados pela Conferência Episcopal."
      },
      {
        "t": "secao",
        "x": "CÂNTICO EVANGÉLICO (BENEDICTUS) Lc 1,68-79"
      },
      {
        "t": "rubrica",
        "x": "Depois se diz o Cântico evangélico com a antífona correspondente."
      },
      {
        "t": "titulo",
        "x": "O Messias e seu Precursor"
      },
      {
        "t": "texto",
        "x": "–68 Bendito seja o Senhor Deus de Israel, *\nporque a seu povo visitou e libertou;\n–69 e fez surgir um poderoso Salvador *\nna casa de Davi, seu servidor,"
      },
      {
        "t": "texto",
        "x": "–70 como falara pela boca de seus santos, *\nos profetas desde os tempos mais antigos,\n–71 para salvar-nos do poder dos inimigos *\ne da mão de todos quantos nos odeiam."
      },
      {
        "t": "texto",
        "x": "–72 Assim mostrou misericórdia a nossos pais, *\nrecordando a sua santa Aliança\n–73 e o juramento a Abraão, o nosso pai, *\nde conceder-nos 74 que, libertos do inimigo,"
      },
      {
        "t": "texto",
        "x": "= a ele nós sirvamos sem temor †\n75 em santidade e em justiça diante dele, *\nenquanto perdurarem nossos dias.\n=76 Serás profeta do Altíssimo, ó menino, †\npois irás andando à frente do Senhor *\npara aplainar e preparar os seus caminhos,"
      },
      {
        "t": "texto",
        "x": "–77 anunciando ao seu povo a salvação, *\nque está na remissão de seus pecados;\n–78 pela bondade e compaixão de nosso Deus, *\nque sobre nós fará brilhar o Sol nascente,"
      },
      {
        "t": "texto",
        "x": "–79 para iluminar a quantos jazem entre as trevas *\ne na sombra da morte estão sentados\n– e para dirigir os nossos passos, *\nguiando-os no caminho da paz."
      },
      {
        "t": "texto",
        "x": "– Glória ao Pai e ao Filho e ao Espírito Santo. *\nComo era no princípio, agora e sempre. Amém."
      },
      {
        "t": "secao",
        "x": "GLÓRIA AO PAI"
      },
      {
        "t": "rubrica",
        "x": "O Glória ao Pai se diz no fim de todos os salmos e cânticos, a não ser que se indique o contrário."
      },
      {
        "t": "rubrica",
        "x": "Para o canto, pode-se escolher outro Glória ao Pai que corresponda ao ritmo e aos acentos do salmo ou do cântico que precede:"
      },
      {
        "t": "rotulo",
        "x": "1º Comum (e para o canto com 2 ou 4 acentos)"
      },
      {
        "t": "texto",
        "x": "– Glória ao Pai e ao Filho e ao Espírito Santo. *\nComo era no princípio, agora e sempre. Amém."
      },
      {
        "t": "rotulo",
        "x": "2º Para o Canto (com 3 acentos e estrofes de 2 versos)"
      },
      {
        "t": "texto",
        "x": "– Glória ao Pai e ao Filho e ao Espírito Santo. *\nComo era no princípio, agora e sempre. Amém."
      },
      {
        "t": "rotulo",
        "x": "3º (Com 3 acentos e estrofes de 3 versos)"
      },
      {
        "t": "texto",
        "x": "= Glória ao Pai e ao Filho e ao Espírito Santo, †\nao Deus que é, que era e que vem, *\npelos séculos dos séculos. Amém."
      },
      {
        "t": "rotulo",
        "x": "4º (Com 3 acentos e estrofes de 4 versos)"
      },
      {
        "t": "texto",
        "x": "= Demos glória a Deus Pai onipotente\ne a seu Filho, Jesus Cristo, Senhor nosso, †\ne ao Espírito que habita em nosso peito, *\npelos séculos dos séculos. Amém."
      },
      {
        "t": "rotulo",
        "x": "5º (Com 3 + 2 acentos)"
      },
      {
        "t": "texto",
        "x": "= Glória ao Pai e ao Filho e ao Espírito Santo\ndesde agora e para sempre, †\nao Deus que é, que era e que vem, *\npelos séculos. Amém."
      },
      {
        "t": "rubrica",
        "x": "Repete-se a antífona."
      },
      {
        "t": "latim",
        "x": "–68 Benedíctus Dóminus Deus Israel, *\nquia visitávit et fecit redemptiónem plebi suae\n–69 et eréxit cornu salútis nobis *\nin domo David púeri sui,\n–70 sicut locútus est per os sanctórum, *\nqui a saéculo sunt, prophetárum eius,\n–71 salútem ex inimicis nostris *\net de manu ómnium, qui odérunt nos;\n–72 ad faciéndam misericórdiam cum pátribus nostris *\net memorári testaménti sui sancti,\n–73 iusiurándum, quod iurávit ad Abraham patrem nostrum,*\ndatúrum se nobis,\n–74 ut sine timóre, de manu inimicórum liberáti, *\nserviámus illi\n–75 in sanctitáte et iustítia coram ipso *\nómnibus diébus nostris.\n–76 Et tu, puer, prophéta Altíssimi vocáberis: *\npraeíbis enim ante fáciem Dómini paráre vias eius.\n–77 ad dandam sciéntiam salútis plebi eius *\nin remisiónem peccatórum eórum,\n–78 per víscera misericórdiae Dei nostri, *\nin quibus visitábit nos oriens ex alto,\n–79 illumináre his, qui in ténebris\net in umbra mortis sedent *\nad dirigéndos pedes nostros in viam pacis.\n– Glória Patri, et Fílio, *\net Spirítui Sancto.\n– Sicut erat in princípio, et nunc et semper, *\net in saécula saeculórum. Amen."
      },
      {
        "t": "secao",
        "x": "REFRÃO NOS CÂNTICOS (R.)"
      },
      {
        "t": "rubrica",
        "x": "Para os cânticos do Antigo e do Novo Testamento é facultativo o refrão entre parênteses (R.). Pode ser usado quando se canta ou se recita o Ofício em comum."
      },
      {
        "t": "secao",
        "x": "PRECES PARA CONSAGRAR O DIA E O TRABALHO A DEUS"
      },
      {
        "t": "rubrica",
        "x": "Terminado o cântico, fazem-se as Preces."
      },
      {
        "t": "rubrica",
        "x": "Após as preces, todos rezam o Pai-nosso, que pode ser precedido de breve monição."
      },
      {
        "t": "texto",
        "x": "Pai nosso que estais nos céus,\nsantificado seja o vosso nome;\nvenha a nós o vosso reino,\nseja feita a vossa vontade,\nassim na terra como no céu;\no pão nosso de cada dia nos dai hoje;\nperdoai-nos as nossas ofensas,\nassim como nós perdoamos\na quem nos tem ofendido,\ne não nos deixeis cair em tentação,\nmas livrai-nos do mal."
      },
      {
        "t": "latim",
        "x": "Pater noster, qui es in caelis:\nsanctificétur nomen tuum;\nadvéniat regnum tuum;\nfiat volúntas tua, sicut in caelo et in terra.\nPanem nostrum cotidiánum da nobis hódie;\net dimíte nobis débita nostra,\nsicut et nos dimítimus debitóribus nostris;\net ne nos indúcas in tentatiónem;\nsed líbera nos a malo."
      },
      {
        "t": "secao",
        "x": "ORAÇÃO CONCLUSIVA"
      },
      {
        "t": "rubrica",
        "x": "Depois do Pai-nosso diz-se imediatamente, sem o convite Oremos, a oração conclusiva. A conclusão da oração é descrita acima, no Ofício das Leituras."
      },
      {
        "t": "rubrica",
        "x": "Se um sacerdote ou diácono preside o Ofício, é ele quem despede o povo, dizendo:"
      },
      {
        "t": "texto",
        "x": "O Senhor esteja convosco.\nR. Ele está no meio de nós.\nAbençoe-vos Deus todo-poderoso,\nPai e Filho e Espírito Santo."
      },
      {
        "t": "texto",
        "x": "R. Amém."
      },
      {
        "t": "rubrica",
        "x": "Pode usar também outra fórmula de bênção, como na Missa."
      },
      {
        "t": "rubrica",
        "x": "Havendo despedida, acrescenta-se:"
      },
      {
        "t": "texto",
        "x": "Ide em paz e o Senhor vos acompanhe.\nR. Graças a Deus."
      },
      {
        "t": "rubrica",
        "x": "Não havendo sacerdote, ou diácono, e na recitação individual, conclui-se assim:"
      },
      {
        "t": "texto",
        "x": "O Senhor nos abençoe, nos livre de todo o mal\ne nos conduza à vida eterna.\nR. Amém."
      }
    ]
  },
  {
    "id": "hora-media",
    "nome": "Hora Média",
    "blocos": [
      {
        "t": "titulo",
        "x": "Oração das Nove (Terça), das Doze (Sexta) e das Quinze Horas (Nona)"
      },
      {
        "t": "texto",
        "x": "V. Vinde, ó Deus, em meu auxílio.\nR. Socorrei-me sem demora.\nGlória ao Pai e ao Filho e ao Espírito Santo. *\nComo era no princípio, agora e sempre. Amém. (Aleluia)."
      },
      {
        "t": "rubrica",
        "x": "O Aleluia entre parênteses é omitido só na Quaresma."
      },
      {
        "t": "rubrica",
        "x": "Depois diz-se o hino correspondente."
      },
      {
        "t": "rubrica",
        "x": "Nestas Horas, não se faz menção das memórias dos Santos."
      },
      {
        "t": "secao",
        "x": "SALMODIA"
      },
      {
        "t": "rubrica",
        "x": "Depois do hino, reza-se a salmodia com suas antífonas próprias."
      },
      {
        "t": "rubrica",
        "x": "Propõem-se duas salmodias do Saltério: uma corrente e outra complementar."
      },
      {
        "t": "rubrica",
        "x": "A salmodia corrente consta de três salmos ou partes de salmos, distribuída ao longo do Saltério."
      },
      {
        "t": "rubrica",
        "x": "A Salmodia complementar consta de salmos invariáveis, escolhidos dentre os denominados salmos graduais."
      },
      {
        "t": "rubrica",
        "x": "Quem reza uma só Hora, toma a salmodia corrente, mesmo nas festas."
      },
      {
        "t": "rubrica",
        "x": "Quem reza mais Horas, numa delas toma a salmodia corrente e, nas outras, a complementar."
      },
      {
        "t": "rubrica",
        "x": "Nas solenidades rezam-se os salmos da salmodia complementar nas três Horas; mas no domingo, tomam-se os salmos do domingo da I Semana do Saltério."
      },
      {
        "t": "rubrica",
        "x": "As solenidades têm antífonas próprias."
      },
      {
        "t": "secao",
        "x": "LEITURA BREVE"
      },
      {
        "t": "rubrica",
        "x": "Depois da salmodia, faz-se a leitura breve."
      },
      {
        "t": "rubrica",
        "x": "Depois da leitura breve, se for oportuno, pode-se guardar algum tempo de silêncio meditativo. Em seguida, se apresenta um brevíssimo responso, ou versículo, que é indicado no mesmo lugar da leitura breve."
      },
      {
        "t": "secao",
        "x": "ORAÇÃO CONCLUSIVA"
      },
      {
        "t": "rubrica",
        "x": "Em seguida, diz-se a oração própria do dia, precedida do convite Oremos, e se acrescenta a conclusão correspondente, isto é:"
      },
      {
        "t": "rubrica",
        "x": "Se a oração se dirige ao Pai:"
      },
      {
        "t": "texto",
        "x": "Por Cristo, nosso Senhor."
      },
      {
        "t": "rubrica",
        "x": "Se se dirige ao Pai, com menção do Filho na parte final:"
      },
      {
        "t": "texto",
        "x": "Que vive e reina para sempre."
      },
      {
        "t": "rubrica",
        "x": "Se se dirige ao Filho:"
      },
      {
        "t": "texto",
        "x": "Vós, que viveis e reinais para sempre."
      },
      {
        "t": "rubrica",
        "x": "No fim da Oração responde-se:"
      },
      {
        "t": "texto",
        "x": "Amém."
      },
      {
        "t": "rubrica",
        "x": "Depois, pelo menos na celebração comunitária, acrescenta-se a aclamação:"
      },
      {
        "t": "texto",
        "x": "Bendigamos ao Senhor.\nR. Graças a Deus."
      }
    ]
  },
  {
    "id": "vesperas",
    "nome": "Vésperas",
    "blocos": [
      {
        "t": "texto",
        "x": "V. Vinde, ó Deus, em meu auxílio.\nR. Socorrei-me sem demora.\nGlória ao Pai e ao Filho e ao Espírito Santo. *\nComo era no princípio, agora e sempre. Amém. (Aleluia)."
      },
      {
        "t": "rubrica",
        "x": "O Aleluia entre parênteses é omitido só na Quaresma."
      },
      {
        "t": "secao",
        "x": "HINO"
      },
      {
        "t": "rubrica",
        "x": "Em seguida, diz-se o hino correspondente."
      },
      {
        "t": "rubrica",
        "x": "Pode-se escolher outro hino aprovado pela Conferência episcopal, que corresponda ao Ofício do dia e do Tempo."
      },
      {
        "t": "secao",
        "x": "SALMODIA"
      },
      {
        "t": "rubrica",
        "x": "Terminado o hino, segue-se a salmodia que consta de dois salmos ou partes de salmos, e de um cântico do Novo Testamento, cada qual com sua antífona."
      },
      {
        "t": "rubrica",
        "x": "Terminada a salmodia, faz-se a leitura breve ou longa."
      },
      {
        "t": "secao",
        "x": "LEITURA BREVE"
      },
      {
        "t": "secao",
        "x": "LEITURA MAIS LONGA"
      },
      {
        "t": "rubrica",
        "x": "Pode-se escolher à vontade uma leitura mais longa, principalmente na celebração com o povo, segundo a norma n. 46 da Instrução."
      },
      {
        "t": "rubrica",
        "x": "Na celebração com o povo, conforme as circunstâncias, pode-se acrescentar uma breve homilia para explicar a leitura."
      },
      {
        "t": "secao",
        "x": "RESPOSTA À PALAVRA DE DEUS"
      },
      {
        "t": "rubrica",
        "x": "Depois da leitura ou da homilia, se for oportuno, pode-se guardar algum tempo de silêncio."
      },
      {
        "t": "rubrica",
        "x": "Em seguida, apresenta-se um canto responsorial ou responsório breve, que se encontra logo depois da leitura breve."
      },
      {
        "t": "rubrica",
        "x": "Outros cantos do mesmo gênero podem ser cantados em seu lugar, uma vez que sejam aprovados pela Conferência Episcopal."
      },
      {
        "t": "secao",
        "x": "CÂNTICO EVANGÉLICO (MAGNÍFICAT) Lc 1,46-55"
      },
      {
        "t": "rubrica",
        "x": "Depois se diz o Cântico evangélico com a antífona correspondente."
      },
      {
        "t": "titulo",
        "x": "A alegria da alma no Senhor"
      },
      {
        "t": "texto",
        "x": "–46 A minha alma engrandece ao Senhor *\n47 e se alegrou o meu espírito em Deus, meu Salvador;\n–48 pois ele viu a pequenez de sua serva, *\ndesde agora as gerações hão de chamar-me de bendita."
      },
      {
        "t": "texto",
        "x": "–49 O Poderoso fez por mim maravilhas *\ne Santo é o seu nome!\n–50 Seu amor, de geração em geração, *\nchega a todos que o respeitam;"
      },
      {
        "t": "texto",
        "x": "–51 demonstrou o poder de seu braço, *\ndispersou os orgulhosos;\n–52 derrubou os poderosos de seus tronos *\ne os humildes exaltou;"
      },
      {
        "t": "texto",
        "x": "–53 De bens saciou os famintos, *\ne despediu, sem nada, os ricos.\n–54 Acolheu Israel, seu servidor, *\nfiel ao seu amor,"
      },
      {
        "t": "texto",
        "x": "–55 como havia prometido aos nossos pais, *\nem favor de Abraão e de seus filhos, para sempre."
      },
      {
        "t": "texto",
        "x": "– Glória ao Pai e ao Filho e ao Espírito Santo. *\nComo era no princípio, agora e sempre. Amém."
      },
      {
        "t": "rubrica",
        "x": "Glória ao Pai para o canto, como no Cântico Evangélico (Benedictus) das Laudes."
      },
      {
        "t": "rubrica",
        "x": "Repete-se a antífona."
      },
      {
        "t": "latim",
        "x": "–46 Magníficat *\nánima mea Dóminum,\n–47 et exultávit spíritus meus *\nin Deo salvatóre meo,\n–48 quia respéxit humilitátem ancíllae suae. *\nEcce enim ex hoc beátam me dicent omnes generatiónes.\n–49 quia fecit mihi magna, qui potens est, *\net sanctum nomen eius,\n–50 et misericórdia eius in progénies et progénies *\ntiméntibus eum.\n–51 Fecit poténtiam in bráchio suo, *\ndispérsit supérbos mente cordis sui;\n–52 depósuit poténtes de sede *\net exaltávit húmiles;\n–53 esuriéntes implévit bonis *\net dívites dimísit inánes.\n–54 Suscépit Israel púerum suum, *\nrecordátus misericórdiae,\n–55 sicut locútus est ad patres nostros, *\nAbraham et sémini eius in saécula.\n– Glória Patri et Fílio *\net Spirítui Sancto.\n– Sicut erat in princípio, et nunc et semper, *\net in saécula saeculórum. Amen."
      },
      {
        "t": "secao",
        "x": "PRECES OU INTERCESSÕES"
      },
      {
        "t": "rubrica",
        "x": "Terminado o cântico, fazem-se as preces ou intercessões."
      },
      {
        "t": "rubrica",
        "x": "Após as preces, todos rezam o Pai-nosso, que pode ser precedido de breve monição, como se propõe no Apêndice."
      },
      {
        "t": "texto",
        "x": "Pai nosso que estais nos céus,\nsantificado seja o vosso nome;\nvenha a nós o vosso reino,\nseja feita a vossa vontade,\nassim na terra como no céu;\no pão nosso de cada dia nos dai hoje;\nperdoai-nos as nossas ofensas,\nassim como nós perdoamos\na quem nos tem ofendido,\ne não nos deixeis cair em tentação,\nmas livrai-nos do mal."
      },
      {
        "t": "latim",
        "x": "Pater noster, qui es in caelis:\nsanctificétur nomen tuum;\nadvéniat regnum tuum;\nfiat volúntas tua, sicut in caelo et in terra.\nPanem nostrum cotidiánum da nobis hódie;\net dimíte nobis débita nostra,\nsicut et nos dimítimus debitóribus nostris;\net ne nos indúcas in tentatiónem;\nsed líbera nos a malo."
      },
      {
        "t": "secao",
        "x": "ORAÇÃO CONCLUSIVA"
      },
      {
        "t": "rubrica",
        "x": "Depois do Pai-nosso diz-se imediatamente, sem o convite Oremos, a oração conclusiva. A conclusão da oração é descrita acima, no Ofício das Leituras."
      },
      {
        "t": "rubrica",
        "x": "Se um sacerdote ou diácono preside o Ofício, é ele quem despede o povo, dizendo:"
      },
      {
        "t": "texto",
        "x": "O Senhor esteja convosco.\nR. Ele está no meio de nós."
      },
      {
        "t": "texto",
        "x": "Abençoe-vos Deus todo-poderoso,\nPai e Filho e Espírito Santo.\nR. Amém."
      },
      {
        "t": "rubrica",
        "x": "Pode usar também outra fórmula de bênção, como na Missa."
      },
      {
        "t": "rubrica",
        "x": "Havendo despedida, acrescenta-se:"
      },
      {
        "t": "texto",
        "x": "Ide em paz e o Senhor vos acompanhe.\nR. Graças a Deus."
      },
      {
        "t": "rubrica",
        "x": "Não havendo sacerdote, ou diácono, e na recitação individual, conclui-se assim:"
      },
      {
        "t": "texto",
        "x": "O Senhor nos abençoe, nos livre de todo o mal\ne nos conduza à vida eterna.\nR. Amém."
      }
    ]
  },
  {
    "id": "completas",
    "nome": "Completas",
    "blocos": [
      {
        "t": "texto",
        "x": "V. Vinde, ó Deus, em meu auxílio.\nR. Socorrei-me sem demora.\nGlória ao Pai e ao Filho e ao Espírito Santo. *\nComo era no princípio, agora e sempre. Amém. (Aleluia).\nO Aleluia entre parênteses é omitido só na Quaresma."
      },
      {
        "t": "rubrica",
        "x": "Depois, recomenda-se o exame de consciência, que na celebração comunitária pode ser inserido num Ato Penitencial semelhante às fórmulas usadas na Missa."
      },
      {
        "t": "secao",
        "x": "HINO"
      },
      {
        "t": "texto",
        "x": "Agora que o clarão da luz se apaga,\na vós nós imploramos, Criador:\ncom vossa paternal misericórdia,\nguardai-nos sob a luz do vosso amor."
      },
      {
        "t": "texto",
        "x": "Os nossos corações sonhem convosco:\nno sono, possam eles vos sentir.\nCantemos novamente a vossa glória\nao brilho da manhã que vai surgir."
      },
      {
        "t": "texto",
        "x": "Saúde concedei-nos nesta vida,\nas nossas energias renovai;\nda noite a pavorosa escuridão\ncom vossa claridade iluminai."
      },
      {
        "t": "texto",
        "x": "Ó Pai, prestai ouvido às nossas preces,\nouvi-nos por Jesus, nosso Senhor,\nque reina para sempre em vossa glória,\nconvosco e o Espírito de Amor."
      },
      {
        "t": "rotulo",
        "x": "Ou"
      },
      {
        "t": "texto",
        "x": "Ó Cristo, dia e esplendor,\nna treva o oculto aclarais.\nSois luz de luz, nós o cremos,\nluz aos fiéis anunciais."
      },
      {
        "t": "texto",
        "x": "Guardai-nos, Deus, nesta noite,\nvelai do céu nosso sono;\nem vós na paz descansemos\nem um tranquilo abandono."
      },
      {
        "t": "texto",
        "x": "Se os olhos pesam de sono,\nvele, fiel, nossa mente.\nA vossa destra proteja\nquem vos amou fielmente."
      },
      {
        "t": "texto",
        "x": "Defensor nosso, atendei-nos\nfreai os planos malvados.\nNo bem guiai vossos servos,\ncom vosso sangue comprados."
      },
      {
        "t": "texto",
        "x": "Ó Cristo, Rei piedoso,\na vós e ao Pai toda a glória,\ncom o Espírito Santo,\neterna honra e vitória."
      },
      {
        "t": "rotulo",
        "x": "Tempo Pascal"
      },
      {
        "t": "texto",
        "x": "Ó Jesus Redentor,\ndo universo Senhor,\nVerbo eterno do Pai,\nLuz da Luz invisível,\nque dos vossos remidos\nvigilante cuidais."
      },
      {
        "t": "texto",
        "x": "Vós, artista do mundo,\ne de todos os tempos\no sinal divisor,\nno silêncio da noite\nrenovai nosso corpo\nque lutando cansou."
      },
      {
        "t": "texto",
        "x": "Afastai o inimigo,\nvós, que os fundos abismos\ndestruís, ó Jesus!\nNão consiga o Maligno\nseduzir os remidos\npelo sangue da Cruz"
      },
      {
        "t": "texto",
        "x": "Quando o corpo cansado\nfor de noite embalado\npelo sono e a calma,\nde tal modo adormeça,\nque ao dormir nossa carne\nnão cochile nossa alma."
      },
      {
        "t": "texto",
        "x": "Escutai-nos, ó Verbo,\npor quem Deus fez o mundo,\ne o conduz e mantém.\nCom o Pai e o Espírito,\nvós reinais sobre os vivos\npelos séculos. Amém."
      },
      {
        "t": "secao",
        "x": "SALMODIA"
      },
      {
        "t": "rubrica",
        "x": "Depois das I Vésperas dos domingos e solenidades, dizem-se os salmos 4 e 133(134); e depois das II Vésperas, o salmo 90(91)."
      },
      {
        "t": "rubrica",
        "x": "É permitido substituir o Completório do dia por um ou outro do domingo."
      },
      {
        "t": "secao",
        "x": "LEITURA BREVE"
      },
      {
        "t": "rubrica",
        "x": "Depois da salmodia, faz-se a leitura breve."
      },
      {
        "t": "rubrica",
        "x": "Segue-se o responsório breve."
      },
      {
        "t": "secao",
        "x": "RESPONSÓRIO BREVE"
      },
      {
        "t": "texto",
        "x": "R. Senhor, em vossas mãos,\n* Eu entrego o meu espírito. R. Senhor.\nV. Vós sois o Deus fiel que salvastes vosso povo.\n* Eu entrego. Glória ao Pai. R. Senhor."
      },
      {
        "t": "rubrica",
        "x": "No Tríduo Pascal, em lugar do responsório breve, se diz a antífona “Jesus Cristo se humilhou” (Próprio do Tempo). Durante a oitava da Páscoa, em lugar do responsório breve, a antífona “Este é o dia”, como no Próprio do Tempo."
      },
      {
        "t": "rotulo",
        "x": "No Tempo Pascal"
      },
      {
        "t": "texto",
        "x": "R. Senhor, em vossas mãos, eu entrego o meu espírito\n* Aleluia, aleluia. R. Senhor.\nV. Vós sois o Deus fiel que salvastes vosso povo.\n* Aleluia, aleluia. Glória ao Pai. R. Senhor."
      },
      {
        "t": "secao",
        "x": "CÂNTICO EVANGÉLICO (NUNC DIMÍTTIS) Lc 2,29-32"
      },
      {
        "t": "rubrica",
        "x": "Segue-se o Cântico de Simeão com sua antífona:"
      },
      {
        "t": "texto",
        "x": "Ant. Salvai-nos, Senhor, quando velamos,\nguardai-nos também quando dormimos!\nNossa mente vigie com o Cristo,\nnosso corpo repouse em sua paz!"
      },
      {
        "t": "titulo",
        "x": "Cristo, luz das nações e glória de seu povo"
      },
      {
        "t": "texto",
        "x": "–29 Deixai, agora, vosso servo ir em paz, *\nconforme prometestes, ó Senhor."
      },
      {
        "t": "texto",
        "x": "–30 Pois meus olhos viram vossa salvação *\n31 que preparastes ante a face das nações:"
      },
      {
        "t": "texto",
        "x": "–32 uma Luz que brilhará para os gentios *\ne para a glória de Israel, o vosso povo."
      },
      {
        "t": "texto",
        "x": "– Glória ao Pai e ao Filho e ao Espírito Santo. *\nComo era no princípio, agora e sempre. Amém."
      },
      {
        "t": "rubrica",
        "x": "Repete-se a antífona."
      },
      {
        "t": "latim",
        "x": "–29 Nunc dimíttis servum tuum, Dómine, *\nsecúndum verbum tuum in pace,\n–30 quia vidérunt óculi mei *\nsalutáre tuum,\n–31 quod parásti *\nante fáciem ómnium populórum,\n–32 lumen ad revelatiónem géntium *\net glóriam plebis tuae Israel.\n– Glória Patri et Fílio *\net Spirítui Sancto.\n– Sicut erat in princípio, et nunc et semper, *\net in saécula saeculórum. Amen."
      },
      {
        "t": "secao",
        "x": "ORAÇÃO CONCLUSIVA"
      },
      {
        "t": "rubrica",
        "x": "Em seguida, se diz a oração própria para cada dia, precedida do convite Oremos. No Fim responde-se: Amém."
      },
      {
        "t": "rubrica",
        "x": "Segue-se a bênção, inclusive quando se reza sozinho:"
      },
      {
        "t": "texto",
        "x": "O Senhor todo-poderoso nos conceda uma noite tranquila e, no fim da vida, uma morte santa.\nR. Amém."
      },
      {
        "t": "secao",
        "x": "Antífonas finais de Nossa Senhora"
      },
      {
        "t": "rubrica",
        "x": "Por fim, canta-se ou reza-se uma das seguintes antífonas de Nossa Senhora:"
      },
      {
        "t": "texto",
        "x": "Ó Mãe do Redentor, do céu ó porta,\nao povo que caiu, socorre e exorta,\npois busca levantar-se, Virgem pura,\nnascendo o Criador da criatura:\ntem piedade de nós e ouve, suave,\no anjo te saudando com seu Ave!"
      },
      {
        "t": "rotulo",
        "x": "Ou"
      },
      {
        "t": "texto",
        "x": "Ave, Rainha do céu;\nave, dos anjos Senhora;\nave, raiz, ave, porta;\nda luz do mundo és aurora.\nExulta, ó Virgem tão bela,\nas outras seguem-te após;\nnós te saudamos: adeus!\nE pede a Cristo por nós!\nVirgem Mãe, ó Maria!"
      },
      {
        "t": "rotulo",
        "x": "Ou"
      },
      {
        "t": "texto",
        "x": "Salve, Rainha, Mãe de misericórdia,\nvida, doçura, esperança nossa, Salve!\nA vós bradamos os degredados filhos de Eva,\na vós suspiramos gemendo e chorando\nneste vale de lágrimas!\nEia, pois, Advogada nossa,\nesses vossos olhos misericordiosos a nós volvei,\ne depois deste desterro mostrai-nos Jesus,\nbendito fruto do vosso ventre!\nÓ clemente, ó piedosa,\nó doce sempre Virgem Maria."
      },
      {
        "t": "rotulo",
        "x": "Ou"
      },
      {
        "t": "texto",
        "x": "À vossa proteção recorremos, santa Mãe de Deus;\nnão desprezeis as nossas súplicas em nossas necessidades,\nmas livrai-nos sempre de todos os perigos,\nó Virgem gloriosa e bendita."
      },
      {
        "t": "rotulo",
        "x": "No Tempo Pascal"
      },
      {
        "t": "texto",
        "x": "Rainha do céu, alegrai-vos, aleluia,\npois o Senhor que merecestes trazer em vosso seio, aleluia,\nressuscitou, como disse, aleluia,\nrogai a Deus por nós, aleluia."
      },
      {
        "t": "rubrica",
        "x": "Pode-se usar outro canto de Nossa Senhora aprovado pela Conferência Episcopal, ou uma das antífonas de Nossa Senhora em latim."
      }
    ]
  }
];
