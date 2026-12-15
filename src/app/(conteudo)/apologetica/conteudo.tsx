import { Indice } from "@/components/editorial/Indice";
import { TextoDigitado } from "@/components/editorial/TextoDigitado";

const FRASES_DO_CREDO = [
  "Creio em um só Deus, Pai todo-poderoso, criador do céu e da terra...",
  "Creio em um só Senhor, Jesus Cristo, Filho Unigênito de Deus...",
  "Deus de Deus, Luz da Luz, Deus verdadeiro de Deus verdadeiro...",
  "Gerado, não criado, consubstancial ao Pai...",
  "Por nós, homens, e para nossa salvação desceu dos céus...",
  "E ressuscitou ao terceiro dia conforme as Escrituras.",
  "Creio na Igreja una, santa, católica e apostólica.",
  "Espero a ressurreição dos mortos e a vida do mundo que há de vir. Amém."
];

// Conteúdo convertido de liturgia-br.blogspot.com/p/apologetica.html
// (scripts/migracao/html-para-tsx.mjs) e revisado manualmente.
export default function Conteudo() {
  return (
    <>
      <Indice grupos={[{"titulo":null,"itens":[{"href":"#sec-credo","rotulo":"Credo"},{"href":"#sec-apologetica","rotulo":"O que é"},{"href":"#sec-pilares","rotulo":"Pilares"},{"href":"#sec-deus","rotulo":"Deus"},{"href":"#sec-jesus","rotulo":"Jesus Cristo"},{"href":"#sec-ressurreicao","rotulo":"Ressurreição"},{"href":"#sec-igreja","rotulo":"A Igreja"},{"href":"#sec-dogmas","rotulo":"Dogmas"},{"href":"#sec-maria","rotulo":"Maria"},{"href":"#sec-biblia","rotulo":"Bíblia"},{"href":"#sec-objecoes","rotulo":"Objeções"},{"href":"#sec-doutores","rotulo":"Doutores"},{"href":"#sec-concilios","rotulo":"Concílios"}]}]} />
      <div className="ed-corpo">
      <header className="ed-abertura">
        <p className="ed-sobretitulo">Defesa racional da fé</p>
        <h1>Apologética Católica</h1>
      </header>
      <section className="credo-hero" id="sec-credo">
        <div className="credo-hero-label">Symbolum Nicaeno-Constantinopolitanum · 381 d.C.</div>
        <TextoDigitado className="credo-typed-wrap" frases={FRASES_DO_CREDO} />
        <div className="credo-hero-note">Recitado em todas as Missas dominicais e festas de preceito desde o século IV</div>
      </section>
      <section className="secao" id="sec-apologetica">
        <div>
          <div className="section-tag">I — Fundamento</div>
          <h2>O que é a Apologética</h2>
          <p className="section-intro">A arte e a ciência de defender racionalmente a fé católica, dando razão da esperança que há em nós — sempre com mansidão e respeito (1Pd 3,15).</p>
          <div className="body-text ed-capitular">
            <p>Apologética vem do grego <em>apologia</em> (απολογια) — defesa, resposta, justificação. No contexto cristão, é a disciplina que apresenta as razões intelectuais, históricas e filosóficas da fé católica, respondendo a objeções, esclarecendo mal-entendidos e demonstrando a coerência racional do Evangelho. Não se trata de impor, mas de propor; não de vencer debates, mas de iluminar a verdade.</p>
            <p>São Pedro exorta: <em>“Estai sempre prontos para responder a qualquer pessoa que vos pedir razão da esperança que há em vós; fazei-o, porém, com mansidão e respeito”</em> (1Pd 3,15). Esta é a carta magna da apologética cristã: razão e amor indissociáveis.</p>
            <p>A Igreja sempre cultivou a apologética. Justino Mártir (séc. II) escreveu <em>Apologias</em> ao imperador romano. Orígenes respondeu ao pagão Celso em <em>Contra Celsum</em>. Tertuliano argumentou em favor dos cristãos no <em>Apologeticum</em>. Santo Agostinho refutou os donatistas, os maniqueístas e os pagãos em obras magistrais. São Tomás de Aquino sistematizou a fé contra judeus e muçulmanos na <em>Summa Contra Gentiles</em>.</p>
            <p>A apologética moderna confronta o ateísmo científico (Dawkins, Hitchens, Harris), o agnosticismo filosófico, o relativismo moral pós-moderno e o sincretismo religioso. Pensadores como C.S. Lewis, G.K. Chesterton, Peter Kreeft, Scott Hahn, Frank Sheed e o beato John Henry Newman demonstraram que a fé católica não apenas resiste ao escrutínio racional — ela o exige e o transcende.</p>
          </div>
          <div className="scripture-block">
            <div className="scripture-text">“Estai sempre prontos para responder a qualquer pessoa que vos pedir razão da esperança que há em vós; fazei-o, porém, com mansidão e respeito, tendo uma boa consciência.”</div>
            <div className="scripture-ref">1 Pedro 3,15-16</div>
          </div>
          <div className="quote-block">
            <div className="quote-text">“A fé e a razão são como as duas asas com que o espírito humano se eleva para a contemplação da verdade. Foi Deus quem colocou no coração do homem o desejo de conhecer a verdade e, em última análise, de O conhecer a Ele.”</div>
            <div className="quote-source">João Paulo II — Fides et Ratio, 1998</div>
          </div>
        </div>
      </section>
      <section className="secao" id="sec-pilares">
        <div>
          <div className="section-tag">II — Estrutura</div>
          <h2>Os Três Pilares da Fé</h2>
          <p className="section-intro">A fé católica repousa sobre três fontes interdependentes que formam o Depósito da Fé — a Revelação divina transmitida integralmente à Igreja.</p>
          <div className="pillar-grid">
            <div className="pillar-card">
              <div className="pillar-icon">📖</div>
              <div className="pillar-title">Sagrada Escritura</div>
              <div className="pillar-body">A Palavra de Deus consignada por escrito sob inspiração do Espírito Santo. Composta de 73 livros (46 do AT + 27 do NT), foi determinada pelo Concílio de Trento (1546) e confirmada pelo Vaticano I e II. A Bíblia não surgiu antes da Igreja — a Igreja reconheceu e transmitiu o cânon bíblico.</div>
            </div>
            <div className="pillar-card">
              <div className="pillar-icon">🏛</div>
              <div className="pillar-title">Sagrada Tradição</div>
              <div className="pillar-body">A transmissão viva da Revelação divina através dos Apóstolos e seus sucessores. Inclui a liturgia, os dogmas, a prática sacramental, os escritos dos Padres e a fé vivida do povo de Deus. Escritura e Tradição formam um único Depósito Sagrado (Dei Verbum 10). Sem a Tradição, a própria Escritura não seria reconhecível.</div>
            </div>
            <div className="pillar-card">
              <div className="pillar-icon">⚖</div>
              <div className="pillar-title">Magistério da Igreja</div>
              <div className="pillar-body">A autoridade de ensinar conferida por Cristo a Pedro e aos Apóstolos (Mt 16,18-19; 18,18; Jo 21,15-17). O Magistério não cria novas verdades — interpreta autenticamente a Revelação já dada. Exercido ordinariamente (catequese, encíclicas) e extraordinariamente (definições ex cathedra e concílios ecumênicos).</div>
            </div>
          </div>
          <div className="quote-block">
            <div className="quote-text">“A Santa Tradição e a Sagrada Escritura constituem o único sagrado depósito da Palavra de Deus confiado à Igreja; aderindo a ele, o povo santo unido a seus pastores persevera sempre na doutrina apostólica.”</div>
            <div className="quote-source">Concílio Vaticano II — Dei Verbum, 10</div>
          </div>
        </div>
      </section>
      <section className="secao" id="sec-deus">
        <div>
          <div className="section-tag">III — Teodiceia</div>
          <h2>A Existência de Deus</h2>
          <p className="section-intro">A questão mais fundamental de toda a filosofia. Os principais argumentos clássicos e contemporâneos para a existência de um Ser necessário, criador e transcendente.</p>
          <div className="arg-grid">
            <div className="arg-card">
              <div className="arg-num">Argumento 01</div>
              <div className="arg-title">Cosmológico de Kalam</div>
              <div className="arg-body">Tudo o que começa a existir tem uma causa. O universo começou a existir (Big Bang, Lei da Termodinâmica, expansão cósmica). Logo, o universo tem uma causa — exterior ao espaço, ao tempo e à matéria, pessoal e incriada. Formulado por Al-Kindi, desenvolvido por William Lane Craig.</div>
            </div>
            <div className="arg-card">
              <div className="arg-num">Argumento 02</div>
              <div className="arg-title">As Cinco Vias de Santo Tomás</div>
              <div className="arg-body">Movimento: tudo que se move é movido por outro — há um Primeiro Motor Imóvel. Causalidade: toda causa tem uma causa — há uma Causa Primeira incausada. Contingência: o que pode não existir precisa de uma razão — há um Ser Necessário. Graus de perfeição. Governo inteligente do cosmos. (Summa Theologiae I, q.2, a.3)</div>
            </div>
            <div className="arg-card">
              <div className="arg-num">Argumento 03</div>
              <div className="arg-title">O Ajuste Fino do Universo</div>
              <div className="arg-body">As constantes físicas do universo (constante gravitacional, força eletromagnética, massa do elétron) estão ajustadas com precisão absurda para permitir a vida. A probabilidade de ajuste aleatório é calculada em 1/10^10^123 (Roger Penrose). O design inteligente é a explicação mais racional.</div>
            </div>
            <div className="arg-card">
              <div className="arg-num">Argumento 04</div>
              <div className="arg-title">Ontológico (Santo Anselmo)</div>
              <div className="arg-body">Deus é “aquilo maior do qual nada pode ser pensado” (Proslogion, séc. XI). Se existisse apenas no intelecto, poderia ser pensado maior existindo também na realidade. Logo, o ser máximo necessariamente existe. Kant objetou; Alvin Plantinga reformulou com lógica modal no séc. XX.</div>
            </div>
            <div className="arg-card">
              <div className="arg-num">Argumento 05</div>
              <div className="arg-title">Da Consciência Moral (C.S. Lewis)</div>
              <div className="arg-body">Todo ser humano possui noção de lei moral objetiva — um senso do que deve ser, independente da cultura. Esta lei moral universal pressupõe um Legislador Moral absoluto. O relativismo não explica a indignação universal perante a injustiça; o teísmo, sim.</div>
            </div>
            <div className="arg-card">
              <div className="arg-num">Argumento 06</div>
              <div className="arg-title">Da Experiência Religiosa</div>
              <div className="arg-body">A experiência religiosa é o fenômeno mais universal da história humana — presente em todas as culturas, épocas e civilizações. William Alston (<em>Perceiving God</em>) argumenta que a percepção de Deus é epistemicamente básica como a percepção sensorial.</div>
            </div>
          </div>
          <div className="body-text">
            <p>O Concílio Vaticano I (1870) definiu dogmaticamente que a existência de Deus pode ser conhecida com certeza pela razão natural, a partir das criaturas: <em>“A Santa Madre Igreja sustenta e ensina que Deus, princípio e fim de todas as coisas, pode ser conhecido com certeza pela luz natural da razão humana, partindo das coisas criadas”</em> (Dei Filius, cap. 2).</p>
            <p>Isso não significa que a razão seja suficiente para conhecer o Deus pessoal, trinitário e encarnado — para isso é necessária a Revelação. Mas significa que o ateísmo não é posição racionalmente neutra; ele exige argumento, como o teísmo.</p>
          </div>
          <div className="quote-block">
            <div className="quote-text">“O coração do homem é inquieto enquanto não repousa em Ti.”</div>
            <div className="quote-source">Santo Agostinho — Confissões, Livro I</div>
          </div>
        </div>
      </section>
      <section className="secao" id="sec-jesus">
        <div>
          <div className="section-tag">IV — Cristologia</div>
          <h2>Jesus Cristo: Quem é Ele?</h2>
          <p className="section-intro">A pergunta que Jesus mesmo fez: “E vós, quem dizeis que eu sou?” (Mt 16,15). O dilema de C.S. Lewis: Louco, Mentiroso ou Senhor — não existe quarta opção.</p>
          <div className="body-text ed-capitular">
            <p>Jesus de Nazaré é a figura mais estudada, debatida e influente da história humana. Sua existência histórica é atestada não apenas pelo Novo Testamento — escrito por testemunhas ou discípulos diretos — mas por fontes externas à tradição cristã: o historiador judeu Flávio Josefo (<em>Antiguidades Judaicas</em>, 93 d.C.) menciona “um chamado Cristo”; o historiador romano Tácito (<em>Anais</em>, 116 d.C.) relata a execução de “Christus” sob Pôncio Pilatos; Plínio, o Jovem (c. 112 d.C.) descreve cristãos cantando hinos a Cristo “como a um deus”.</p>
            <p>A questão apologética não é apenas histórica — é teológica. Jesus afirmou explicitamente ser o Filho de Deus (Mc 14,61-62; Jo 10,30; Jo 8,58 — “Antes que Abraão existisse, Eu Sou”), perdoou pecados em nome próprio (Mc 2,5-7 — prerrogativa exclusivamente divina na tradição judaica), recebeu adoração sem a recusar (Mt 28,9; Jo 20,28 — “Meu Senhor e meu Deus!”) e anunciou seu retorno escatológico como Juiz universal (Mt 25,31-46).</p>
            <p>C.S. Lewis formulou o argumento mais devastador contra o “Jesus bom mestre” do deísmo e do moralismo: se Jesus afirmou ser Deus e não o era, então era ou um lunático de proporções homéricas ou um mentiroso deliberado e hipócrita de escala monstruosa. Em qualquer dos casos, não seria “bom mestre”. A única saída lógica que preserva sua bondade é que Ele era exatamente o que afirmava ser: o Senhor.</p>
            <p>O Concílio de Niceia (325) definiu que Jesus Cristo é <em>homoousios</em> — consubstancial ao Pai, não criatura, não semideus, não mensageiro privilegiado, mas a Segunda Pessoa da Santíssima Trindade, Deus verdadeiro de Deus verdadeiro. O Concílio de Calcedônia (451) definiu as duas naturezas — divina e humana — na única Pessoa divina do Verbo.</p>
          </div>
          <div className="scripture-block">
            <div className="scripture-text">“No princípio era o Verbo, e o Verbo estava com Deus, e o Verbo era Deus. Ele estava no princípio com Deus. Tudo foi feito por meio dEle, e sem Ele nada do que foi feito se fez.”</div>
            <div className="scripture-ref">João 1,1-3</div>
          </div>
          <div className="quote-block">
            <div className="quote-text">“Estou tentando aqui impedir que alguém diga a coisa estúpida que as pessoas frequentemente dizem sobre Ele: ‘Estou pronto a aceitar Jesus como um grande mestre de moral, mas não aceito Sua reivindicação de ser Deus.’ Isso é a única coisa que não devemos dizer. Um homem que fosse meramente humano e dissesse as coisas que Jesus disse não seria um grande mestre de moral. Seria um lunático — ou então seria o Diabo do Inferno.”</div>
            <div className="quote-source">C.S. Lewis — Mere Christianity, 1952</div>
          </div>
        </div>
      </section>
      <section className="secao" id="sec-ressurreicao">
        <div>
          <div className="section-tag">V — Fundamento Histórico</div>
          <h2>A Ressurreição Histórica</h2>
          <p className="section-intro">“Se Cristo não ressuscitou, vã é a nossa fé” (1Cor 15,17). Paulo não pede um salto de fé no vazio — apela a fatos verificáveis e a mais de 500 testemunhas vivas.</p>
          <div className="body-text">
            <p>A ressurreição de Jesus Cristo não é um mito pós-morte ou uma experiência espiritual subjetiva dos discípulos — é um evento físico, histórico e verificável que fundamenta toda a fé cristã. Gary Habermas, em décadas de pesquisa, identificou o que chama de “fatos mínimos” — dados aceitos pela grande maioria dos historiadores, inclusive críticos e ateus — que a hipótese da ressurreição explica de forma superior a qualquer alternativa.</p>
          </div>
          <div className="arg-grid">
            <div className="arg-card">
              <div className="arg-num">Fato 01</div>
              <div className="arg-title">Jesus morreu por crucificação</div>
              <div className="arg-body">Atestado por Tácito, Josefo, o Talmude e todo o NT. A teoria do desmaio é descartada pelos médicos: a crucificação, a lança no costado (Jo 19,34 — sangue e água, indicando fluido pericárdico) e o sepultamento garantiam a morte. Nenhum historiador sério defende o desmaio hoje.</div>
            </div>
            <div className="arg-card">
              <div className="arg-num">Fato 02</div>
              <div className="arg-title">O túmulo estava vazio</div>
              <div className="arg-body">O túmulo vazio é atestado implicitamente pelos adversários de Jesus — em vez de produzirem o corpo, os sacerdotes subornaram os guardas para divulgar que os discípulos roubaram o corpo (Mt 28,11-15). Nunca negaram o túmulo vazio — apenas disputaram a explicação.</div>
            </div>
            <div className="arg-card">
              <div className="arg-num">Fato 03</div>
              <div className="arg-title">Aparições pós-morte</div>
              <div className="arg-body">Paulo em 1Cor 15,3-8 (tradição credo de 1-5 anos após a crucificação) lista aparições a Pedro, aos Doze, a mais de 500 irmãos simultaneamente, a Tiago e a todos os apóstolos. Alucinações coletivas não ocorrem; são por definição individuais e subjetivas.</div>
            </div>
            <div className="arg-card">
              <div className="arg-num">Fato 04</div>
              <div className="arg-title">A conversão de Paulo e Tiago</div>
              <div className="arg-body">Paulo era perseguidor ativo dos cristãos (At 8,3; Gl 1,13). Tiago, irmão de Jesus, era cético durante o ministério público (Jo 7,5). Ambos se tornaram pilares da Igreja primitiva após afirmarem ter encontrado o Ressuscitado. Mortes voluntárias de mártires por uma mentira que eles próprios teriam fabricado — impossível psicologicamente.</div>
            </div>
            <div className="arg-card">
              <div className="arg-num">Fato 05</div>
              <div className="arg-title">O nascimento da Igreja</div>
              <div className="arg-body">Em poucas semanas, em Jerusalém — a própria cidade onde Jesus foi executado —, a Igreja nasceu pregando a ressurreição. Os discípulos passaram de fugitivos aterrorizados (Jo 20,19) a mártires impassíveis. Só uma experiência real explica esta transformação radical.</div>
            </div>
            <div className="arg-card">
              <div className="arg-num">Fato 06</div>
              <div className="arg-title">O culto dominical</div>
              <div className="arg-body">Judeus devotos que observavam o Sábado desde o Sinai passaram a se reunir no primeiro dia da semana — o domingo — para “partir o pão” (At 20,7; 1Cor 16,2). Esta mudança radical de dia de culto, tão central na identidade judaica, só se explica pela Ressurreição.</div>
            </div>
          </div>
          <div className="quote-block">
            <div className="quote-text">“A Ressurreição de Jesus é o evento melhor atestado da Antiguidade. Existem mais testemunhas e documentos primários sobre a Ressurreição de Cristo do que sobre a maioria dos eventos que os historiadores aceitam sem questionar.”</div>
            <div className="quote-source">N.T. Wright — The Resurrection of the Son of God, 2003</div>
          </div>
        </div>
      </section>
      <section className="secao" id="sec-igreja">
        <div>
          <div className="section-tag">VI — Eclesiologia</div>
          <h2>A Igreja Fundada por Cristo</h2>
          <p className="section-intro">Cristo não deixou apenas um livro — fundou uma Igreja. A continuidade apostólica, a sucessão episcopal e o primado petrino são dados históricos e teológicos incontornáveis.</p>
          <div className="body-text ed-capitular">
            <p>Cristo prometeu à Sua Igreja uma permanência que nenhum fundador humano ousou prometer: “As portas do Hades não prevalecerão contra ela” (Mt 16,18). Em 2.000 anos de história — perseguições, cismas, escândalos, reformas, guerras, revoluções — a Igreja Católica Romana permanece a única instituição que pode rastrear sua continuidade ininterrupta até os Apóstolos e até o próprio Cristo.</p>
            <p>As quatro marcas da Igreja verdadeira — definidas no Credo de Niceia-Constantinopla — são critérios objetivos de identificação: <strong>Una</strong> (unidade de fé, culto e governo), <strong>Santa</strong> (santidade de origem, meios e fins — não necessariamente de todos os membros), <strong>Católica</strong> (universal, para todos os povos e tempos) e <strong>Apostólica</strong> (sucessão ininterrupta desde os Apóstolos).</p>
            <p>A sucessão apostólica — a transmissão ininterrupta da autoridade episcopal através da imposição das mãos desde os Apóstolos — é atestada pelos Padres mais antigos. Santo Ireneu de Lyon (c. 180 d.C.) lista os bispos de Roma desde Pedro até seu tempo para demonstrar a autenticidade da doutrina. Tertuliano, Cipriano e toda a tradição patrística reconhecem na sucessão episcopal a garantia da autenticidade apostólica.</p>
            <p>O argumento de Frank Sheed em <em>Theology and Sanity</em> é devastador para o protestantismo: se Cristo fundou uma Igreja com autoridade de ensinar, e a Bíblia é o produto dessa Igreja (ela reconheceu o cânon), então a ideia de cada indivíduo interpretar a Bíblia de forma privada contradiz tanto a lógica quanto a história. A <em>sola scriptura</em> não está na Escritura — e é autorrefutante.</p>
          </div>
          <div className="scripture-block">
            <div className="scripture-text">“Tu és Pedro, e sobre esta pedra edificarei a Minha Igreja, e as portas do inferno não prevalecerão contra ela. Dar-te-ei as chaves do Reino dos Céus: tudo o que ligares na terra será ligado nos céus, e tudo o que desligares na terra será desligado nos céus.”</div>
            <div className="scripture-ref">Mateus 16,18-19</div>
          </div>
          <div className="quote-block">
            <div className="quote-text">“Onde estiver o bispo, aí esteja a multidão dos fiéis, assim como onde estiver Jesus Cristo, aí está a Igreja Católica.”</div>
            <div className="quote-source">Santo Inácio de Antioquia — Carta aos Esmirniotas, 8,2 (c. 107 d.C.)</div>
          </div>
        </div>
      </section>
      <section className="secao" id="sec-dogmas">
        <div>
          <div className="section-tag">VII — Dogmática</div>
          <h2>Os Dogmas Católicos</h2>
          <p className="section-intro">Dogma não é opinião arbitrária — é definição solene e irreformável de uma verdade revelada por Deus, proposta infalívelmente pela Igreja. Clique para expandir.</p>
          <div className="accordion">
            <details name="dogmas" className="acc-item">
              <summary className="acc-header">
                <div className="acc-title">A Santíssima Trindade</div>
                <div className="acc-meta">Niceia, 325</div>
                <span className="acc-chevron" aria-hidden="true"></span>
              </summary>
              <div className="acc-body">
                <div className="acc-content">
                  <p>O dogma fundamental do Cristianismo: há um único Deus em três Pessoas distintas — Pai, Filho e Espírito Santo — iguais em essência, co-eternas e co-iguais. Não são três deuses (triteísmo), nem três modos do mesmo Deus (modalismo/sabelianismo), nem uma hierarquia em que o Filho é inferior (arianismo).</p>
                  <p><strong>Definição de Niceia (325):</strong> O Filho é <em>homoousios</em> (consubstancial) ao Pai — não criatura, mas Deus da mesma substância. <strong>Constantinopla (381)</strong> acrescentou a divindade plena do Espírito Santo, que “com o Pai e o Filho é adorado e glorificado”.</p>
                  <p><strong>Analogias de Santo Agostinho</strong> (<em>De Trinitate</em>): o ser humano reflete a Trindade em memória, inteligência e vontade — distintas, mas uma só alma. O amor implica o amante, o amado e o amor que os une.</p>
                  <span className="acc-ref">Conc. Niceia I (325) · Conc. Constantinopla I (381) · Catecismo 232-267</span>
                </div>
              </div>
            </details>
            <details name="dogmas" className="acc-item">
              <summary className="acc-header">
                <div className="acc-title">A Encarnação e as Duas Naturezas de Cristo</div>
                <div className="acc-meta">Calcedônia, 451</div>
                <span className="acc-chevron" aria-hidden="true"></span>
              </summary>
              <div className="acc-body">
                <div className="acc-content">
                  <p>Jesus Cristo é uma única Pessoa divina — a Segunda Pessoa da Trindade, o Verbo eterno — em duas naturezas completas e intactas: <strong>divina e humana</strong>, “sem confusão, sem mudança, sem divisão, sem separação” (Definição de Calcedônia, 451).</p>
                  <p>Erros históricos condenados: <strong>Nestorianismo</strong> (duas pessoas em Cristo), <strong>Monofisismo</strong> (uma só natureza divina que absorveu a humana), <strong>Docetismo</strong> (humanidade apenas aparente), <strong>Arianismo</strong> (Cristo criatura superior, mas não Deus). Todos erram em subestimar ou a divindade ou a humanidade de Cristo.</p>
                  <p>A Encarnação é o coração da redenção: somente um ser verdadeiramente humano podia representar a humanidade; somente um ser verdadeiramente divino podia realizar uma reparação de valor infinito.</p>
                  <span className="acc-ref">Conc. Calcedônia (451) · Catecismo 464-469 · João 1,14 · Filipenses 2,6-8</span>
                </div>
              </div>
            </details>
            <details name="dogmas" className="acc-item">
              <summary className="acc-header">
                <div className="acc-title">A Presença Real na Eucaristia</div>
                <div className="acc-meta">Trento, 1551</div>
                <span className="acc-chevron" aria-hidden="true"></span>
              </summary>
              <div className="acc-body">
                <div className="acc-content">
                  <p>Pela <strong>transubstanciação</strong>, toda a substância do pão converte-se no Corpo de Cristo e toda a substância do vinho converte-se no Seu Sangue, permanecendo apenas os acidentes (aparência, sabor, peso). Cristo está presente real, verdadeira e substancialmente — não apenas simbolicamente ou espiritualmente.</p>
                  <p>Fundamento bíblico: Jo 6,51-58 — Jesus repete insistentemente “Minha carne é verdadeira comida, Meu sangue é verdadeira bebida” usando a palavra grega <em>trogein</em> (mastigar), não <em>phagein</em> (comer genericamente). Muitos discípulos o abandonaram por esta afirmação (Jo 6,66) — e Jesus não os corrigiu.</p>
                  <p>A mais antiga liturgia cristã (Justino Mártir, c. 155 d.C.) já descreve a Eucaristia não como pão comum, mas como o Corpo e Sangue do Verbo encarnado. Santo Inácio de Antioquia (c. 107) chamava os gnósticos de hereges precisamente por negarem a presença real.</p>
                  <span className="acc-ref">Conc. Trento, Sess. XIII (1551) · Catecismo 1374-1381 · Jo 6,51-58 · 1Cor 11,23-29</span>
                </div>
              </div>
            </details>
            <details name="dogmas" className="acc-item">
              <summary className="acc-header">
                <div className="acc-title">A Infalibilidade Papal</div>
                <div className="acc-meta">Vaticano I, 1870</div>
                <span className="acc-chevron" aria-hidden="true"></span>
              </summary>
              <div className="acc-body">
                <div className="acc-content">
                  <p>Quando o Papa fala <em>ex cathedra</em> — na cátedra de Pedro, exercendo seu ofício de Pastor e Doutor de todos os cristãos, definindo doutrina de fé ou costumes a ser abraçada por toda a Igreja — é protegido pelo Espírito Santo do erro formal.</p>
                  <p><strong>O que a infalibilidade NÃO é:</strong> impecabilidade do Papa (ele pode pecar gravemente); infalibilidade em opiniões pessoais, comentários pastorais, alocuções ou encíclicas; garantia de santidade pessoal. <strong>O que É:</strong> preservação carismática do erro em definições solenes e precisas de fé e moral.</p>
                  <p>Usada formalmente apenas duas vezes: <strong>Imaculada Conceição</strong> (Pio IX, 1854) e <strong>Assunção de Maria</strong> (Pio XII, 1950). A promessa de Cristo em Mt 16,18-19 e Jo 16,13 fundamenta teologicamente o carisma.</p>
                  <span className="acc-ref">Conc. Vaticano I, Pastor Aeternus (1870) · Catecismo 891 · Mt 16,18-19 · Jo 16,13</span>
                </div>
              </div>
            </details>
            <details name="dogmas" className="acc-item">
              <summary className="acc-header">
                <div className="acc-title">O Purgatório</div>
                <div className="acc-meta">Florença, 1439 · Trento, 1563</div>
                <span className="acc-chevron" aria-hidden="true"></span>
              </summary>
              <div className="acc-body">
                <div className="acc-content">
                  <p>Existe um estado de purificação final para os que morrem em graça, mas ainda com a mácula dos pecados veniais ou a pena temporal dos pecados graves já perdoados. “Nada de impuro entrará no Céu” (Ap 21,27). A purificação não é segunda chance, mas conclusão do processo de santificação iniciado nesta vida.</p>
                  <p><strong>Fundamento bíblico:</strong> 2Mc 12,43-46 (oração pelos mortos — livro canônico na Bíblia Católica, excluído pelos protestantes); Mt 12,32 (pecado que não será perdoado “nem neste século nem no futuro” — implica remissão possível no futuro); 1Cor 3,15 (“será salvo, mas como que passando pelo fogo”).</p>
                  <p><strong>Tradição:</strong> Tertuliano, Clemente de Alexandria, Orígenes, Santo Agostinho — todos mencionam orações pelos mortos e estado de purificação intermediário. A prática de rezar pelos mortos, universalmente cristã, é absurda se não há purgatório.</p>
                  <span className="acc-ref">Conc. Florença (1439) · Conc. Trento, Sess. XXV (1563) · Catecismo 1030-1032 · 2Mc 12,43-46</span>
                </div>
              </div>
            </details>
            <details name="dogmas" className="acc-item">
              <summary className="acc-header">
                <div className="acc-title">Os Sete Sacramentos</div>
                <div className="acc-meta">Trento, 1547</div>
                <span className="acc-chevron" aria-hidden="true"></span>
              </summary>
              <div className="acc-body">
                <div className="acc-content">
                  <p>Cristo instituiu precisamente sete sacramentos — sinais eficazes da graça, que produzem o que significam: <strong>Batismo</strong> (regeneração), <strong>Confirmação/Crisma</strong> (plenitude do Espírito), <strong>Eucaristia</strong> (alimento), <strong>Penitência/Reconciliação</strong> (perdão), <strong>Unção dos Enfermos</strong> (conforto na doença), <strong>Ordem</strong> (ministério sacerdotal), <strong>Matrimônio</strong> (comunhão conjugal).</p>
                  <p>Os protestantes reduziram a dois (Batismo e Ceia). Mas a Tradição patrística — inclusive dos Padres pré-nicenos — conhece e pratica os sete. O número sete não é arbitrário: cobre os momentos essenciais da vida humana configurando-os à graça de Cristo.</p>
                  <span className="acc-ref">Conc. Trento, Sess. VII (1547) · Catecismo 1210-1666 · Jo 3,5 · Jo 20,22-23 · Tg 5,14</span>
                </div>
              </div>
            </details>
          </div>
        </div>
      </section>
      <section className="secao" id="sec-maria">
        <div>
          <div className="section-tag">VIII — Mariologia</div>
          <h2>Maria e os Dogmas Marianos</h2>
          <p className="section-intro">Os quatro dogmas marianos não são adições medievais à fé — são consequências lógicas e teológicas da Encarnação, enraizadas na Escritura e na mais antiga Tradição.</p>
          <div className="accordion">
            <details name="dogmas" className="acc-item">
              <summary className="acc-header">
                <div className="acc-title">Mãe de Deus — Theotókos</div>
                <div className="acc-meta">Éfeso, 431</div>
                <span className="acc-chevron" aria-hidden="true"></span>
              </summary>
              <div className="acc-body">
                <div className="acc-content">
                  <p>Maria é verdadeiramente <em>Theotókos</em> — Mãe de Deus — porque deu à luz não uma natureza abstrata, mas uma Pessoa: e esta Pessoa é a Segunda Pessoa da Trindade, o Verbo eterno. Ser “mãe” é relação com uma pessoa, não com uma natureza.</p>
                  <p>Nestório propôs que Maria fosse <em>Christotókos</em> (Mãe de Cristo) — implicando que o Filho de Maria fosse pessoa humana distinta do Filho de Deus. O Concílio de Éfeso (431) condenou Nestório e definiu a maternidade divina de Maria.</p>
                  <p>Este é o dogma mais antigo e mais cristológico: defender a Theotókos é defender a unidade de Pessoa em Cristo. Quem recusa à Maria o título de Mãe de Deus inadvertidamente divide Cristo em dois sujeitos.</p>
                  <span className="acc-ref">Conc. Éfeso (431) · Catecismo 495 · Lucas 1,43 · Mateus 1,23</span>
                </div>
              </div>
            </details>
            <details name="dogmas" className="acc-item">
              <summary className="acc-header">
                <div className="acc-title">Virgindade Perpétua</div>
                <div className="acc-meta">Constantinopla II, 553</div>
                <span className="acc-chevron" aria-hidden="true"></span>
              </summary>
              <div className="acc-body">
                <div className="acc-content">
                  <p>Maria permaneceu virgem antes, durante e após o parto de Jesus. <strong>Objeção dos “irmãos de Jesus”:</strong> Mc 3,31 e outros versículos mencionam “irmãos” (<em>adelphoi</em>) de Jesus. Hegesipo e São Jerônimo demonstram que o grego <em>adelphos</em>, como o aramaico <em>aha</em>, denota parentesco amplo — primos, meios-irmãos. Todos os “irmãos” nomeados no NT têm mães identificadas como outras mulheres (Mc 15,40 — “Maria, mãe de Tiago e José”).</p>
                  <p>A tradição patrística é unânime: Santo Agostinho, São Jerônimo, São Ambrósio — todos afirmam a virgindade perpétua. A Igreja Ortodoxa e a Católica concordam neste ponto.</p>
                  <span className="acc-ref">Conc. Constantinopla II (553) · Catecismo 499-501 · Isaías 7,14 · Lucas 1,34-35</span>
                </div>
              </div>
            </details>
            <details name="dogmas" className="acc-item">
              <summary className="acc-header">
                <div className="acc-title">Imaculada Conceição</div>
                <div className="acc-meta">Pio IX, 1854</div>
                <span className="acc-chevron" aria-hidden="true"></span>
              </summary>
              <div className="acc-body">
                <div className="acc-content">
                  <p>Maria foi preservada do pecado original — não por mérito próprio, mas por graça singular de Deus, em vista dos méritos de Cristo. É uma redenção preventiva: como vacina que previne a doença, não como antídoto que cura após a infecção. Cristo é igualmente seu Redentor.</p>
                  <p><strong>Objeção:</strong> “Todos pecaram” (Rm 3,23) inclui Maria? Paulo argumenta a universalidade do pecado contra o particularismo judaico, não como definição metafísica exaustiva. Lucas 1,28 — <em>kecharitomene</em> (cheia de graça) é particípio perfeito: estado permanente e completo de graça, não apenas favorecida momentaneamente.</p>
                  <p>A festa da Conceição de Maria existia no Oriente desde o séc. VII, no Ocidente desde o séc. XI — séculos antes da definição dogmática de 1854. A definição de Pio IX na bula <em>Ineffabilis Deus</em> foi o ponto de chegada de uma longa maturação dogmática.</p>
                  <span className="acc-ref">Pio IX — Ineffabilis Deus (1854) · Catecismo 491-492 · Lucas 1,28 · Gênesis 3,15</span>
                </div>
              </div>
            </details>
            <details name="dogmas" className="acc-item">
              <summary className="acc-header">
                <div className="acc-title">Assunção de Maria</div>
                <div className="acc-meta">Pio XII, 1950</div>
                <span className="acc-chevron" aria-hidden="true"></span>
              </summary>
              <div className="acc-body">
                <div className="acc-content">
                  <p>Maria, terminado o curso de sua vida terrestre, foi assumida em corpo e alma à glória celestial. A definição dogmática é prudente: não especifica se Maria morreu antes ou simplesmente “terminou o curso da vida” — deixa em aberto a questão da <em>dormição</em>.</p>
                  <p>A Tradição é unânime desde os primeiros séculos: nenhuma Igreja local reivindica as relíquias de Maria (ao contrário de Pedro, Paulo, todos os mártires). O silêncio sobre o túmulo de Maria é eloquente. A festa da <em>Dormição</em> (Oriente) e da <em>Assunção</em> (Ocidente) remonta ao séc. V.</p>
                  <p>Teologicamente: quem estava unida a Cristo na concepção, na Cruz (Jo 19,25-27) e em Pentecostes (At 1,14), participa também da Ressurreição gloriosa. É a primícia da ressurreição geral prometida a todos os fiéis.</p>
                  <span className="acc-ref">Pio XII — Munificentissimus Deus (1950) · Catecismo 966 · Apocalipse 12,1 · Lucas 1,48</span>
                </div>
              </div>
            </details>
          </div>
        </div>
      </section>
      <section className="secao" id="sec-biblia">
        <div>
          <div className="section-tag">IX — Hermenêutica</div>
          <h2>Bíblia, Tradição e Magistério</h2>
          <p className="section-intro">A Bíblia não caiu do céu encadernada e indexada. Ela nasceu dentro da Igreja, foi reconhecida pela Igreja e deve ser interpretada dentro da Igreja — não fora dela ou contra ela.</p>
          <div className="body-text ed-capitular">
            <p>A principal objeção protestante à Igreja Católica é a <em>sola scriptura</em> — somente a Escritura como norma da fé. Mas este princípio enfrenta problemas insuperáveis. Primeiro: a <em>sola scriptura</em> não está na Escritura — e uma afirmação que não está na Escritura não pode ser o único critério da fé. Segundo: a Escritura não se interpreta a si mesma — como demonstrado pelos mais de 40.000 denominações protestantes que, a partir da mesma Bíblia, chegam a conclusões contraditórias sobre questões centrais.</p>
            <p>Terceiro e mais decisivo: quem definiu o cânon bíblico? A lista dos 73 livros que constituem a Bíblia não está na Bíblia. Foi definida pelos concílios africanos de Hipona (393), Cartago I (397) e Cartago II (419), confirmada por Inocêncio I (405) e definitivamente pelo Concílio de Trento (1546). A Bíblia é um produto da Tradição e do Magistério da Igreja — não seu juiz.</p>
            <p>A interpretação católica da Escritura obedece a quatro princípios definidos pela <em>Dei Verbum</em> (Vaticano II): atenção ao sentido literário (intenção humana do autor), ao sentido tipológico (conexão AT-NT), ao sentido moral (aplicação à vida cristã) e ao sentido anagógico (orientação escatológica).</p>
            <p>O Magistério não cria novas verdades — <em>interpreta autenticamente</em> a Revelação já dada. A Revelação pública foi encerrada com a morte do último Apóstolo. Mas a compreensão da Igreja aprofunda-se ao longo da história — o que Newman chamou de <em>Desenvolvimento da Doutrina</em>: como uma semente que se torna árvore sem deixar de ser a mesma planta.</p>
          </div>
          <div className="quote-block">
            <div className="quote-text">“Não acreditaria no Evangelho se a autoridade da Igreja Católica não me movesse a isso.”</div>
            <div className="quote-source">Santo Agostinho — Contra a Epístola de Mani (Epístola do Fundamento), 5,6</div>
          </div>
        </div>
      </section>
      <section className="secao" id="sec-objecoes">
        <div>
          <div className="section-tag">X — Apologética Prática</div>
          <h2>Objeções e Respostas</h2>
          <p className="section-intro">As objeções mais comuns contra a fé católica, respondidas com rigor filosófico, dados históricos e argumentos teológicos.</p>
          <div className="qa-list">
            <details name="objecoes" className="qa-item">
              <summary className="qa-question">
                <div className="qa-q-icon" aria-hidden="true">?</div>
                <div className="qa-q-text">“Se Deus existe e é bom, por que existe o mal e o sofrimento?”</div>
                <span className="qa-chevron" aria-hidden="true"></span>
              </summary>
              <div className="qa-answer">
                <div className="qa-answer-inner">
                  <p>Este é o argumento mais emocional contra a existência de Deus — o chamado <strong>Problema do Mal</strong>. Filosoficamente, distinguem-se duas versões: o argumento lógico (impossibilidade lógica de Deus e mal coexistirem — praticamente abandonado por filósofos ateus após Alvin Plantinga) e o argumento evidencial (o mal torna Deus improvável).</p>
                  <p><strong>Quanto ao mal moral:</strong> decorre necessariamente da liberdade. Deus poderia ter criado autômatos incapazes de pecar — mas seria uma degradação, não uma criação à Sua imagem. O amor genuíno exige liberdade genuína; liberdade genuína inclui a possibilidade do rechaço. Deus não é autor do mal moral — é Ele próprio sua vítima suprema na Cruz.</p>
                  <p><strong>Quanto ao sofrimento “natural”:</strong> A perspectiva cristã não promete ausência de sofrimento — promete sua transformação. Cristo não eliminou o sofrimento; ele o redimiu. “O sofrimento do momento presente não tem proporção com a glória que há de ser revelada em nós” (Rm 8,18).</p>
                  <p><strong>Paradoxo apologético:</strong> O próprio argumento do mal pressupõe uma lei moral objetiva (algo é “mau” porque há um padrão do “bem”). Mas uma lei moral objetiva pressupõe um Legislador Moral objetivo — que é Deus. O argumento do mal, levado a sério, pressupõe aquilo que pretende refutar.</p>
                </div>
              </div>
            </details>
            <details name="objecoes" className="qa-item">
              <summary className="qa-question">
                <div className="qa-q-icon" aria-hidden="true">?</div>
                <div className="qa-q-text">“A ciência prova que Deus não existe.”</div>
                <span className="qa-chevron" aria-hidden="true"></span>
              </summary>
              <div className="qa-answer">
                <div className="qa-answer-inner">
                  <p>Esta afirmação contém dois erros filosóficos elementares. Primeiro: <strong>a ciência não pode provar nem refutar a existência de Deus</strong>, porque Deus — por definição — não é um objeto do universo material sujeito a experimentação empírica. A ciência estuda causas secundárias dentro do universo; a teologia pergunta pela causa primeira do universo como um todo.</p>
                  <p>Segundo: a história demonstra que a ciência não apenas não contradiz a fé — frequentemente a corrobora. O <strong>Big Bang</strong> (Georges Lemaître, sacerdote católico) confirmou que o universo tem um começo — exatamente o que a teologia judaico-cristã afirmara. A <strong>Mecânica Quântica</strong> revelou um universo radicalmente não determinista. O <strong>Ajuste Fino</strong> das constantes cosmológicas é um dos maiores enigmas da física contemporânea.</p>
                  <p>Gregor Mendel (genética), Georges Lemaître (cosmologia), Nicolau Copérnico (heliocentrismo), Blaise Pascal (probabilidade), Louis Pasteur (pasteurização) — todos cristãos crentes. A afirmação “ciência refuta Deus” é filosoficamente ingênua e historicamente falsa.</p>
                </div>
              </div>
            </details>
            <details name="objecoes" className="qa-item">
              <summary className="qa-question">
                <div className="qa-q-icon" aria-hidden="true">?</div>
                <div className="qa-q-text">“A Igreja Católica foi fundada por Constantino no séc. IV, não por Cristo.”</div>
                <span className="qa-chevron" aria-hidden="true"></span>
              </summary>
              <div className="qa-answer">
                <div className="qa-answer-inner">
                  <p><strong>Constantino não fundou a Igreja</strong> — ele <em>legalizou</em> uma religião que já existia há 280 anos, que havia suportado 10 perseguições imperiais e produzido centenas de milhares de mártires.</p>
                  <p>Os documentos pré-nicenos (antes de 325) demonstram inconfundivelmente uma Igreja com as características católicas: <strong>Clemente de Roma</strong> (c. 96 d.C.) intervém com autoridade na Igreja de Corinto; <strong>Inácio de Antioquia</strong> (c. 107) menciona a “Igreja Católica”, a Eucaristia como corpo de Cristo, a hierarquia de bispos-presbíteros-diáconos e o primado da Igreja de Roma; <strong>Justino Mártir</strong> (c. 155) descreve a Missa em termos perfeitamente reconhecíveis até hoje.</p>
                  <p>Constantino em 313 publicou o Édito de Milão — de tolerância religiosa, não de criação da Igreja. O Concílio de Niceia (325) não inventou a divindade de Cristo — foi convocado para condenar Ário, que negava o que todos sempre creram. O voto em Niceia foi de 300 bispos contra 2 — Ário era a novidade, não a Igreja.</p>
                </div>
              </div>
            </details>
            <details name="objecoes" className="qa-item">
              <summary className="qa-question">
                <div className="qa-q-icon" aria-hidden="true">?</div>
                <div className="qa-q-text">“Todas as religiões são iguais e levam ao mesmo Deus.”</div>
                <span className="qa-chevron" aria-hidden="true"></span>
              </summary>
              <div className="qa-answer">
                <div className="qa-answer-inner">
                  <p>O sincretismo religioso radical é uma afirmação que se refuta a si mesma. Se todas as religiões são iguais, então a afirmação “todas são iguais” é uma verdade religiosa superior que exclui a afirmação “só a minha é verdadeira” — e o sincretismo torna-se, ele mesmo, a única religião verdadeira. É autorrefutante.</p>
                  <p>Empiricamente: as religiões não ensinam o mesmo. O Islã afirma que Cristo não foi crucificado nem ressuscitou; o Cristianismo afirma que sim — e a questão é histórica, verificável. O Budismo Theravada é fundamentalmente ateu; o Judaísmo monoteísta rejeita a Trindade; o Hinduísmo advaita dissolve toda distinção entre criatura e Criador. Ou estas afirmações contraditórias são todas verdadeiras (o que viola o princípio de não-contradição) ou algumas são falsas.</p>
                  <p>A posição católica reconhece “sementes do Verbo” nas tradições religiosas não-cristãs (Ad Gentes 11; Nostra Aetate) e que a graça de Deus pode operar além dos limites visíveis da Igreja. Mas reconhece também que a Revelação plena e definitiva foi dada em Jesus Cristo — única mediação, único Salvador (1Tm 2,5; At 4,12).</p>
                </div>
              </div>
            </details>
            <details name="objecoes" className="qa-item">
              <summary className="qa-question">
                <div className="qa-q-icon" aria-hidden="true">?</div>
                <div className="qa-q-text">“Os católicos adoram Maria e os santos — isso é idolatria.”</div>
                <span className="qa-chevron" aria-hidden="true"></span>
              </summary>
              <div className="qa-answer">
                <div className="qa-answer-inner">
                  <p>A Teologia Católica distingue três níveis de honra: <strong>Latria</strong> (adoração devida apenas a Deus — adorar Maria como Deus seria idolatria e é heresia condenada pela própria Igreja), <strong>Hiperdúlia</strong> (veneração superior reservada exclusivamente a Maria) e <strong>Dulia</strong> (veneração dos santos como amigos de Deus e intercessores).</p>
                  <p>Pedir a intercessão dos santos é exatamente o que fazemos ao pedir orações a qualquer irmão na fé. A diferença: os santos estão perante Deus — e a morte não interrompe a comunhão dos membros do Corpo de Cristo (Rm 8,38-39). “Deus não é Deus de mortos, mas de vivos” (Mc 12,27).</p>
                  <p>A intercessão mariana está implicitamente nas Bodas de Caná (Jo 2,3-5): Maria apresenta as necessidades ao Filho; Ele age. Este padrão teológico é o da intercessão mariana — não substituição de Cristo, mas mediação subordinada e derivada de Sua única mediação.</p>
                </div>
              </div>
            </details>
            <details name="objecoes" className="qa-item">
              <summary className="qa-question">
                <div className="qa-q-icon" aria-hidden="true">?</div>
                <div className="qa-q-text">“A moral católica é opressiva e não respeita a autonomia individual.”</div>
                <span className="qa-chevron" aria-hidden="true"></span>
              </summary>
              <div className="qa-answer">
                <div className="qa-answer-inner">
                  <p>A objeção pressupõe que a autonomia individual é o valor moral supremo — pressuposto filosófico liberal não demonstrado e não universal. A moral católica parte de outra premissa: o ser humano tem uma natureza objetiva e um fim sobrenatural; a lei moral expressa as condições para que o homem floresça segundo essa natureza e alcance seu fim.</p>
                  <p>G.K. Chesterton argumentou que a lei moral não é uma gaiola que oprime o pássaro — é a forma do pássaro que lhe permite voar. A moral sexual cristã não é repressão arbitrária: é reconhecimento da dignidade do corpo e da sagrada conexão entre sexualidade, amor e geração de vida.</p>
                  <p>Historicamente: foi a Igreja quem aboliu o infanticídio romano, promoveu hospitais para todos, fundou universidades abertas ao mérito intelectual, criou o conceito de direito natural universal (fundamento dos direitos humanos — Francisco de Vitória, Bartolomeu de las Casas) e foi a maior patrona das artes, da música e da arquitetura da história humana.</p>
                </div>
              </div>
            </details>
          </div>
        </div>
      </section>
      <section className="secao" id="sec-doutores">
        <div>
          <div className="section-tag">XI — Patrimônio Intelectual</div>
          <h2>Doutores da Igreja</h2>
          <p className="section-intro">37 Doutores oficialmente reconhecidos pela Igreja — teólogos, filósofos, místicos e pastores cujos escritos constituem o patrimônio intelectual mais rico da história humana.</p>
          <div className="doctors-grid">
            <div className="doctor-card">
              <div className="doctor-name">Santo Agostinho</div>
              <div className="doctor-period">354-430 · Bispo de Hipona</div>
              <div className="doctor-body">Maior teólogo do primeiro milênio. <em>Confissões</em>, <em>Cidade de Deus</em>, <em>De Trinitate</em>. Sistematizou a teologia da graça, do pecado original e da Igreja.</div>
            </div>
            <div className="doctor-card">
              <div className="doctor-name">São Tomás de Aquino</div>
              <div className="doctor-period">1225-1274 · Doutor Angélico</div>
              <div className="doctor-body"><em>Summa Theologiae</em> e <em>Summa Contra Gentiles</em> — síntese definitiva da fé e da razão. Integrou a filosofia aristotélica à teologia cristã.</div>
            </div>
            <div className="doctor-card">
              <div className="doctor-name">São Jerônimo</div>
              <div className="doctor-period">347-420 · Doutor da Escritura</div>
              <div className="doctor-body">Tradutor da Vulgata — tradução latina da Bíblia usada pela Igreja por 1.500 anos. Exegeta incomparável.</div>
            </div>
            <div className="doctor-card">
              <div className="doctor-name">São Boaventura</div>
              <div className="doctor-period">1221-1274 · Doutor Seráfico</div>
              <div className="doctor-body"><em>Itinerarium Mentis in Deum</em> — síntese da mística contemplativa e da teologia escolástica. Ministro-Geral franciscano.</div>
            </div>
            <div className="doctor-card">
              <div className="doctor-name">Santa Teresa de Ávila</div>
              <div className="doctor-period">1515-1582 · Primeira Doutora</div>
              <div className="doctor-body">Primeira mulher declarada Doutora (1970). <em>O Castelo Interior</em> e <em>Caminho de Perfeição</em> — mestras da oração contemplativa.</div>
            </div>
            <div className="doctor-card">
              <div className="doctor-name">São João da Cruz</div>
              <div className="doctor-period">1542-1591 · Doutor Místico</div>
              <div className="doctor-body"><em>Noite Escura da Alma</em> e <em>Subida do Monte Carmelo</em> — análise mais precisa da experiência mística na história da teologia espiritual.</div>
            </div>
            <div className="doctor-card">
              <div className="doctor-name">São Francisco de Sales</div>
              <div className="doctor-period">1567-1622 · Doutor da Suavidade</div>
              <div className="doctor-body"><em>Introdução à Vida Devota</em> e <em>Tratado do Amor de Deus</em>. Demonstrou que a santidade é acessível a todos os estados de vida.</div>
            </div>
            <div className="doctor-card">
              <div className="doctor-name">Santo Atanásio</div>
              <div className="doctor-period">296-373 · Athanasius contra mundum</div>
              <div className="doctor-body">Defendeu sozinho a divindade de Cristo contra o arianismo imperial. <em>Sobre a Encarnação do Verbo</em>. “Atanásio contra o mundo”.</div>
            </div>
            <div className="doctor-card">
              <div className="doctor-name">São Bernardo de Claraval</div>
              <div className="doctor-period">1090-1153 · Doutor Melífluo</div>
              <div className="doctor-body">Reformador cisterciense. <em>De Consideratione</em> e tratados marianos de profundidade incomparável.</div>
            </div>
            <div className="doctor-card">
              <div className="doctor-name">Santa Teresinha do Menino Jesus</div>
              <div className="doctor-period">1873-1897 · Doutora da Igreja</div>
              <div className="doctor-body">A “Pequena Via” — espiritualidade da confiança filial. <em>História de uma Alma</em>. Doutora por João Paulo II em 1997.</div>
            </div>
            <div className="doctor-card">
              <div className="doctor-name">São Pedro Canísio</div>
              <div className="doctor-period">1521-1597 · Segundo Apóstolo da Alemanha</div>
              <div className="doctor-body">Jesuíta, catequista da Reforma Católica. Seus Catecismos formaram gerações de cristãos na Alemanha.</div>
            </div>
            <div className="doctor-card">
              <div className="doctor-name">Beato John Henry Newman</div>
              <div className="doctor-period">1801-1890 · Doutor do Desenvolvimento</div>
              <div className="doctor-body">Convertido do anglicanismo (1845). <em>Ensaio sobre o Desenvolvimento da Doutrina Cristã</em>. Beatificado por Bento XVI em 2010.</div>
            </div>
          </div>
        </div>
      </section>
      <section className="secao" id="sec-concilios">
        <div>
          <div className="section-tag">XII — Magistério Histórico</div>
          <h2>Concílios Ecumênicos</h2>
          <p className="section-intro">21 Concílios Ecumênicos em 2.000 anos — a Igreja aprofundando sua compreensão da Revelação, respondendo a heresias e adaptando-se historicamente sem mudar na substância da fé.</p>
          <div className="timeline">
            <div className="tl-item">
              <div className="tl-year">Niceia I · 325 d.C.</div>
              <div className="tl-title">Consubstancialidade do Filho</div>
              <div className="tl-body">Condenou o arianismo (Ário ensinava que o Filho era criatura superior, não Deus). Definiu o Filho como <em>homoousios</em> — consubstancial ao Pai. Formulou a primeira versão do Credo Niceno. Convocado por Constantino; presidido pelo Papa através de seus legados. Votação: 300 bispos contra 2.</div>
            </div>
            <div className="tl-item">
              <div className="tl-year">Constantinopla I · 381 d.C.</div>
              <div className="tl-title">Divindade do Espírito Santo</div>
              <div className="tl-body">Condenou o macedonianismo (que negava a divindade do Espírito Santo). Ampliou o Credo com a terceira parte sobre o Espírito “Senhor e Vivificador”. Completou o Credo Niceno-Constantinopolitano ainda hoje recitado em todas as Missas dominicais.</div>
            </div>
            <div className="tl-item">
              <div className="tl-year">Éfeso · 431 d.C.</div>
              <div className="tl-title">Theotókos — Mãe de Deus</div>
              <div className="tl-body">Condenou o nestorianismo. Definiu Maria como Theotókos — Mãe de Deus. Confirma a unidade de Pessoa em Cristo: a mesma Pessoa é Filho de Maria e Filho eterno de Deus. Precedido por intensas disputas teológicas entre Cirilo de Alexandria e Nestório de Constantinopla.</div>
            </div>
            <div className="tl-item">
              <div className="tl-year">Calcedônia · 451 d.C.</div>
              <div className="tl-title">Duas Naturezas em Cristo</div>
              <div className="tl-body">Condenou o monofisismo (uma só natureza em Cristo). Definiu as duas naturezas — divina e humana — em uma única Pessoa, “sem confusão, sem mudança, sem divisão, sem separação”. A Definição de Calcedônia permanece normativa para católicos, ortodoxos e a maioria dos protestantes.</div>
            </div>
            <div className="tl-item">
              <div className="tl-year">Trento · 1545-1563</div>
              <div className="tl-title">Resposta à Reforma Protestante</div>
              <div className="tl-body">Definiu o cânon bíblico completo (73 livros), a Tradição como fonte igual à Escritura, a justificação pela fé e pelas obras (contra <em>sola fide</em>), os sete sacramentos, a transubstanciação, o purgatório, a veneração dos santos e das imagens, e o Sacrifício da Missa. Reformou também os abusos internos da Igreja.</div>
            </div>
            <div className="tl-item">
              <div className="tl-year">Vaticano I · 1869-1870</div>
              <div className="tl-title">Infalibilidade Papal e Razão</div>
              <div className="tl-body">Definiu a infalibilidade papal (Pastor Aeternus) e a cognoscibilidade de Deus pela razão natural (Dei Filius). Interrompido pela invasão dos Estados Pontifícios. O único dogma definido foi a infalibilidade — muito mais restrita do que a percepção popular supõe.</div>
            </div>
            <div className="tl-item">
              <div className="tl-year">Vaticano II · 1962-1965</div>
              <div className="tl-title">A Igreja no Mundo Moderno</div>
              <div className="tl-body">Convocado por João XXIII, concluído por Paulo VI. Foi pastoral e não dogmático — não definiu novos dogmas. Documentos maiores: <em>Lumen Gentium</em> (natureza da Igreja), <em>Dei Verbum</em> (Revelação), <em>Gaudium et Spes</em> (Igreja no mundo), <em>Sacrosanctum Concilium</em> (Liturgia), <em>Nostra Aetate</em> (outras religiões), <em>Dignitatis Humanae</em> (liberdade religiosa).</div>
            </div>
          </div>
          <h3>O Credo Niceno-Constantinopolitano Completo</h3>
          <p>Recitado em todas as Missas dominicais e festas de preceito — cada artigo é uma definição dogmática.</p>
          <div className="credo-full">
            <div className="credo-art">
              <div className="credo-art-num">Artigo I</div>
              <div className="credo-art-text">“Creio em um só Deus, Pai todo-poderoso, criador do céu e da terra, de todas as coisas visíveis e invisíveis.”</div>
              <div className="credo-art-exp">Monoteísmo. Deus como criador de toda a realidade — material e espiritual (anjos). Afirma a bondade radical da criação (contra os gnósticos que viam a matéria como má). Deus não é parte do universo — é sua causa transcendente.</div>
            </div>
            <div className="credo-art">
              <div className="credo-art-num">Artigos II-VII</div>
              <div className="credo-art-text">“Creio em um só Senhor, Jesus Cristo, Filho Unigênito de Deus, nascido do Pai antes de todos os séculos. Deus de Deus, Luz da Luz, Deus verdadeiro de Deus verdadeiro; gerado, não criado, consubstancial ao Pai.”</div>
              <div className="credo-art-exp">O coração do Credo de Niceia (325). Cada palavra foi forjada contra o arianismo: “Deus de Deus” (não criatura), “Luz da Luz” (mesma essência), “gerado, não criado” (distinção entre filiação eterna e criação temporal), “consubstancial” (<em>homoousios</em> — mesma natureza divina).</div>
            </div>
            <div className="credo-art">
              <div className="credo-art-num">Artigos VIII-IX</div>
              <div className="credo-art-text">“Por nós, homens, e para nossa salvação desceu dos céus; e pelo Espírito Santo se encarnou no seio da Virgem Maria e se fez homem.”</div>
              <div className="credo-art-exp">A Encarnação: o Verbo eterno assumiu a natureza humana completa — sem deixar de ser Deus — para nos salvar. “Se fez homem”: não aparência de homem (docetismo) nem homem que se tornou Deus (adocionismo), mas Deus que se fez verdadeiramente homem.</div>
            </div>
            <div className="credo-art">
              <div className="credo-art-num">Artigos X-XI</div>
              <div className="credo-art-text">“E por nossa causa foi crucificado sob Pôncio Pilatos; padeceu e foi sepultado. E ressuscitou ao terceiro dia conforme as Escrituras.”</div>
              <div className="credo-art-exp">A Paixão, morte e Ressurreição — evento histórico datado (Pôncio Pilatos) e profeticamente anunciado (Isaías 53; Salmo 22). A Ressurreição não é metáfora — é dado histórico real verificável pelos meios da história.</div>
            </div>
            <div className="credo-art">
              <div className="credo-art-num">Artigos XII-XIV</div>
              <div className="credo-art-text">“E subiu aos céus, e está sentado à direita do Pai. E de novo há de vir em glória para julgar os vivos e os mortos; e o seu reino não terá fim.”</div>
              <div className="credo-art-exp">Ascensão (estado de glória da humanidade de Cristo), Sessão à direita (participação na soberania divina), Parúsia (retorno escatológico), Juízo Universal e o Reino eterno. Toda a escatologia cristã em quatro afirmações.</div>
            </div>
            <div className="credo-art">
              <div className="credo-art-num">Artigos XV-XVII</div>
              <div className="credo-art-text">“Creio no Espírito Santo, Senhor que dá a vida, que procede do Pai e do Filho, que com o Pai e o Filho é adorado e glorificado, que falou pelos profetas.”</div>
              <div className="credo-art-exp">Divindade plena do Espírito Santo (Constantinopla, 381). A processão do Espírito “do Pai e do Filho” (<em>Filioque</em>) — ponto de cisão entre Roma e Constantinopla em 1054. O Espírito como autor da Revelação profética e da Escritura inspirada.</div>
            </div>
            <div className="credo-art">
              <div className="credo-art-num">Artigos XVIII-XXI</div>
              <div className="credo-art-text">“Creio na Igreja una, santa, católica e apostólica. Professo um só batismo para a remissão dos pecados. Espero a ressurreição dos mortos e a vida do mundo que há de vir. Amém.”</div>
              <div className="credo-art-exp">As quatro marcas da Igreja verdadeira. A unicidade e irrepetibilidade do Batismo. A Ressurreição da carne — não apenas da alma — no fim dos tempos. E a vida eterna: a participação definitiva e plena na vida divina.</div>
            </div>
          </div>
          <div className="quote-block">
            <div className="quote-text">“A Igreja é sempre mais velha e mais jovem do que o mundo. Ela é mais velha porque precede o mundo; é mais jovem porque, ao contrário do mundo que envelhece, ela se renova perpetuamente na juventude do Espírito Santo.”</div>
            <div className="quote-source">Romano Guardini — O Espírito da Liturgia</div>
          </div>
        </div>
      </section>
      </div>
    </>
  );
}
