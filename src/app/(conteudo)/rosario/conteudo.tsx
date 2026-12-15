import { CalendarioSemanal, CoroasDeMisterios, GuiaRosario, MisteriosDoDia } from "./Rosario";
import { Compartilhar } from "@/components/editorial/Compartilhar";

// Conteúdo convertido de liturgia-br.blogspot.com/p/rosario.html
// (scripts/migracao/html-para-tsx.mjs) e revisado manualmente.
export default function Conteudo() {
  return (
    <>
      <section className="rs-hero" aria-labelledby="rsTitle">
        <div className="rs-hero-main">
          <div className="rs-hero-copy">
            <span className="rs-eyebrow">Escola de oração · contemplar Cristo com Maria</span>
            <h1 id="rsTitle">Santo Rosário</h1>
            <p>
              Um roteiro completo para rezar o terço ou percorrer as quatro coroas do Rosário. Encontre as orações, os vinte
              mistérios, a jaculatória de Fátima e a Ladainha de Nossa Senhora — com um guia interativo para acompanhar cada
              dezena.
            </p>
            <div className="rs-hero-actions">
              <a className="rs-btn" href="#guia">
                Começar a rezar →
              </a>{" "}
              <a className="rs-btn secondary" href="#misterios">
                Conhecer os mistérios
              </a>
              <Compartilhar
                titulo="Santo Rosário · Liturgia.br"
                texto="Roteiro completo para rezar o terço ou o Santo Rosário."
                className="rs-btn secondary"
              />
            </div>
          </div>
        </div>
        <MisteriosDoDia />
      </section>
      <nav className="rs-nav" aria-label="Nesta página">
        <a href="#entenda">Terço e Rosário</a>
        <a href="#como-rezar">Como rezar</a>
        <a href="#guia">Rezar agora</a>
        <a href="#intencoes">Intenções</a>
        <a href="#misterios">Os 20 mistérios</a>
        <a href="#oracoes">Orações completas</a>
        <a href="#ladainha">Ladainha</a>
      </nav>
      <section className="rs-section" id="entenda" aria-labelledby="rsUnderstandTitle">
        <header className="rs-section-head">
          <h2 className="rs-section-title" id="rsUnderstandTitle">
            <span className="rs-mark" aria-hidden="true">
              ✦
            </span>{" "}
            Terço e Rosário
          </h2>
          <p className="rs-lede">
            O Rosário é uma oração cristológica e contemplativa: com Maria, percorremos os acontecimentos da vida de Jesus. São
            João Paulo II o descreveu como uma oração simples na forma e profunda na contemplação.
          </p>
        </header>
        <div className="rs-grid-2">
          <article className="rs-card">
            <h3>O terço</h3>
            <p>
              É a oração de uma coroa com cinco dezenas: meditamos cinco mistérios, rezando em cada um um Pai-Nosso, dez
              Ave-Marias e um Glória ao Pai. A jaculatória de Fátima é uma invocação devocional muito difundida e pode ser
              acrescentada após cada dezena.
            </p>
            <p>
              Na prática mais comum, rezamos a coroa indicada para o dia da semana. A escolha pode ser adaptada por motivo
              pastoral, litúrgico ou pessoal.
            </p>
          </article>
          <article className="rs-card">
            <h3>O Rosário completo</h3>
            <p>
              O conjunto tradicional contempla vinte mistérios, organizados em quatro coroas: gozosos, luminosos, dolorosos e
              gloriosos. Cada coroa tem cinco dezenas. Pode-se rezar o conjunto ao longo dos dias ou, se desejar, rezar as quatro
              coroas em sequência.
            </p>
            <p>
              O Vaticano apresenta a distribuição semanal como orientação, não como obrigação que limite a liberdade de meditação.
            </p>
          </article>
        </div>
        <div className="rs-callout">
          <strong>Importante:</strong> a oração não é uma corrida de contagem. Anuncie o mistério, faça uma breve pausa e procure
          contemplar o Evangelho enquanto reza. O centro de cada dezena é Jesus Cristo.
        </div>
      </section>
      <section className="rs-section" id="como-rezar" aria-labelledby="rsHowTitle">
        <header className="rs-section-head">
          <h2 className="rs-section-title" id="rsHowTitle">
            <span className="rs-mark" aria-hidden="true">
              ✦
            </span>{" "}
            Como rezar o terço
          </h2>
          <p className="rs-lede">
            Este roteiro reúne a forma popular de oração usada no Brasil e as orientações de recitação do Vaticano. Oferecimento,
            ato de contrição, Credo e três Ave-Marias são práticas tradicionais de abertura; pode haver variações legítimas.
          </p>
        </header>
        <div className="rs-step-list" aria-label="Etapas do terço">
          <div className="rs-step">
            <strong>Preparação</strong>Faça o sinal da Cruz. Apresente a intenção e, se desejar, reze o oferecimento e o ato de
            contrição.
          </div>
          <div className="rs-step">
            <strong>Orações iniciais</strong>Na cruz, reze o Credo. Na primeira conta grande, o Pai-Nosso. Nas três pequenas, três
            Ave-Marias; conclua com o Glória.
          </div>
          <div className="rs-step">
            <strong>Anuncie o mistério</strong>Leia o título e a referência bíblica. Faça silêncio breve e ofereça a dezena por
            uma intenção.
          </div>
          <div className="rs-step">
            <strong>Reze a dezena</strong>Um Pai-Nosso, dez Ave-Marias, um Glória ao Pai e, se desejar, a jaculatória de Fátima.
          </div>
          <div className="rs-step">
            <strong>Repita cinco vezes</strong>Contemple os cinco mistérios da coroa do dia. Em cada dezena, mantenha a meditação
            em Cristo.
          </div>
          <div className="rs-step">
            <strong>Conclusão mariana</strong>Reze a Salve-Rainha. Pode acrescentar o agradecimento e a Ladainha Lauretana,
            conforme o costume.
          </div>
          <div className="rs-step">
            <strong>Encerre</strong>Faça o sinal da Cruz. A oração a São Miguel ou a consagração mariana são devoções opcionais.
          </div>
          <div className="rs-step">
            <strong>Se for o Rosário completo</strong>Percorra as quatro coroas, totalizando vinte dezenas. As orações de abertura
            e encerramento são feitas uma vez.
          </div>
        </div>
        <div className="rs-section">
          <CalendarioSemanal />
        </div>
      </section>
      <section className="rs-section" id="guia" aria-labelledby="rsGuideTitle">
        <header className="rs-section-head">
          <h2 className="rs-section-title" id="rsGuideTitle">
            <span className="rs-mark" aria-hidden="true">
              ✦
            </span>{" "}
            Rezar agora
          </h2>
          <p className="rs-lede">
            O guia mostra uma oração por vez e acompanha as dez Ave-Marias de cada dezena. Você controla o ritmo; nada é
            reproduzido automaticamente.
          </p>
        </header>
        <GuiaRosario />
      </section>
      <section className="rs-section" id="intencoes" aria-labelledby="rsIntentionTitle">
        <header className="rs-section-head">
          <h2 className="rs-section-title" id="rsIntentionTitle">
            <span className="rs-mark" aria-hidden="true">
              ✦
            </span>{" "}
            Intenções para oferecer
          </h2>
          <p className="rs-lede">
            Antes de começar, faça um momento de silêncio. Você pode oferecer o Rosário por uma necessidade concreta, pela Igreja
            ou por alguém que confia à oração.
          </p>
        </header>
        <div className="rs-card">
          <ul>
            <li>Pela Igreja, pelo Papa, pelos bispos, sacerdotes, diáconos e todo o povo de Deus.</li>
            <li>Pelas vocações sacerdotais, religiosas e missionárias.</li>
            <li>Pela paz no mundo e pelo fim das guerras.</li>
            <li>Pelas famílias, pelos doentes, pelos pobres e por todos os que sofrem.</li>
            <li>Pelas almas dos fiéis defuntos e por aqueles que mais necessitam de oração.</li>
            <li>Pelas intenções particulares que trazemos no coração.</li>
          </ul>
          <p>Faça agora uma breve pausa para apresentar sua intenção.</p>
        </div>
      </section>
      <section className="rs-section" id="misterios" aria-labelledby="rsMysteryTitle">
        <header className="rs-section-head">
          <h2 className="rs-section-title" id="rsMysteryTitle">
            <span className="rs-mark" aria-hidden="true">
              ✦
            </span>{" "}
            Os vinte mistérios
          </h2>
          <p className="rs-lede">
            Cada título vem acompanhado de uma referência bíblica para a leitura e de uma breve proposta de meditação. As
            referências ajudam a encontrar o texto na Bíblia; não substituem a leitura orante da passagem.
          </p>
        </header>
        <CoroasDeMisterios />
      </section>
      <section className="rs-section" id="oracoes" aria-labelledby="rsPrayerTitle">
        <header className="rs-section-head">
          <h2 className="rs-section-title" id="rsPrayerTitle">
            <span className="rs-mark" aria-hidden="true">
              ✦
            </span>{" "}
            Orações completas
          </h2>
          <p className="rs-lede">
            Abra cada oração para rezar ou consultar. As fórmulas devocionais podem apresentar pequenas variações de tradução
            entre livros e comunidades; os textos abaixo formam um roteiro tradicional em português.
          </p>
        </header>
        <details className="rs-prayer">
          <summary>Sinal da Cruz e oferecimento</summary>
          <div className="rs-prayer-body">
            <p>
              <strong>
                Pelo sinal da Santa Cruz, livrai-nos, Deus, nosso Senhor, dos nossos inimigos. Em nome do Pai, e do Filho, e do
                Espírito Santo. Amém.
              </strong>
            </p>
            <p>
              <strong>Oferecimento do Rosário</strong>
              <br />
              Divino Jesus, nós vos oferecemos este Rosário que vamos rezar, meditando nos mistérios da nossa Redenção.
              Concedei-nos, por intercessão da Virgem Maria, vossa Mãe Santíssima, as virtudes de que precisamos para bem rezá-lo
              e a graça de vivermos segundo o Evangelho. Amém.
            </p>
            <p className="rs-note">
              Também se pode iniciar apenas com a fórmula breve: “Em nome do Pai, e do Filho, e do Espírito Santo. Amém.”
            </p>
          </div>
        </details>
        <details className="rs-prayer">
          <summary>Invocação inicial do roteiro do Vaticano</summary>
          <div className="rs-prayer-body">
            <p>
              Ó Deus, vinde em nosso auxílio. Senhor, socorrei-nos e salvai-nos. Glória ao Pai, ao Filho e ao Espírito Santo. Como
              era no princípio, agora e sempre. Amém.
            </p>
            <p className="rs-note">Esta invocação pode ser rezada no início do Rosário, depois do sinal da Cruz.</p>
          </div>
        </details>
        <details className="rs-prayer">
          <summary>Ato de contrição (opcional)</summary>
          <div className="rs-prayer-body">
            <p>
              Meu Deus, eu me arrependo de todo o coração de vos ter ofendido, porque sois tão bom e amável. Prometo, com a vossa
              graça, esforçar-me para não mais pecar. Meu Jesus, misericórdia. Amém.
            </p>
          </div>
        </details>
        <details className="rs-prayer">
          <summary>Creio — Símbolo dos Apóstolos</summary>
          <div className="rs-prayer-body">
            <p>
              Creio em Deus Pai todo-poderoso, criador do céu e da terra. E em Jesus Cristo, seu único Filho, nosso Senhor, que
              foi concebido pelo poder do Espírito Santo; nasceu da Virgem Maria; padeceu sob Pôncio Pilatos, foi crucificado,
              morto e sepultado; desceu à mansão dos mortos; ressuscitou ao terceiro dia; subiu aos céus; está sentado à direita
              de Deus Pai todo-poderoso, donde há de vir a julgar os vivos e os mortos. Creio no Espírito Santo, na santa Igreja
              Católica, na comunhão dos santos, na remissão dos pecados, na ressurreição da carne e na vida eterna. Amém.
            </p>
          </div>
        </details>
        <details className="rs-prayer">
          <summary>Pai-Nosso</summary>
          <div className="rs-prayer-body">
            <p>
              Pai nosso, que estais nos céus, santificado seja o vosso nome; venha a nós o vosso Reino; seja feita a vossa
              vontade, assim na terra como no céu. O pão nosso de cada dia nos dai hoje; perdoai-nos as nossas ofensas, assim como
              nós perdoamos a quem nos tem ofendido; e não nos deixeis cair em tentação, mas livrai-nos do mal. Amém.
            </p>
          </div>
        </details>
        <details className="rs-prayer">
          <summary>Ave-Maria</summary>
          <div className="rs-prayer-body">
            <p>
              Ave-Maria, cheia de graça, o Senhor é convosco; bendita sois vós entre as mulheres, e bendito é o fruto do vosso
              ventre, Jesus. Santa Maria, Mãe de Deus, rogai por nós, pecadores, agora e na hora da nossa morte. Amém.
            </p>
          </div>
        </details>
        <details className="rs-prayer">
          <summary>Glória ao Pai</summary>
          <div className="rs-prayer-body">
            <p>Glória ao Pai, e ao Filho, e ao Espírito Santo. Como era no princípio, agora e sempre. Amém.</p>
          </div>
        </details>
        <details className="rs-prayer">
          <summary>Jaculatória de Fátima (após cada dezena, opcional)</summary>
          <div className="rs-prayer-body">
            <p>
              Ó meu Jesus, perdoai-nos, livrai-nos do fogo do inferno; levai as almas todas para o Céu, especialmente as que mais
              precisarem.
            </p>
            <p className="rs-note">
              É uma invocação devocional muito difundida após cada dezena. O roteiro do Vaticano também permite acrescentar uma
              invocação à escolha.
            </p>
          </div>
        </details>
        <details className="rs-prayer">
          <summary>Salve-Rainha</summary>
          <div className="rs-prayer-body">
            <p>
              Salve, Rainha, Mãe de misericórdia, vida, doçura e esperança nossa, salve! A vós bradamos, os degredados filhos de
              Eva. A vós suspiramos, gemendo e chorando neste vale de lágrimas. Eia, pois, advogada nossa, esses vossos olhos
              misericordiosos a nós volvei. E, depois deste desterro, mostrai-nos Jesus, bendito fruto do vosso ventre. Ó
              clemente, ó piedosa, ó doce sempre Virgem Maria. Rogai por nós, Santa Mãe de Deus, para que sejamos dignos das
              promessas de Cristo. Amém.
            </p>
          </div>
        </details>
        <details className="rs-prayer">
          <summary>Agradecimento do Rosário</summary>
          <div className="rs-prayer-body">
            <p>
              Infinitas graças vos damos, soberana Rainha, pelos benefícios que todos os dias recebemos de vossas mãos liberais.
              Dignai-vos, agora e para sempre, tomar-nos debaixo do vosso poderoso amparo e, para mais vos obrigar, vos saudamos
              com uma Salve-Rainha.
            </p>
          </div>
        </details>
        <details className="rs-prayer">
          <summary>Consagração a Nossa Senhora (opcional)</summary>
          <div className="rs-prayer-body">
            <p>
              Ó minha Senhora e minha Mãe, eu me ofereço todo(a) a vós e, em prova da minha devoção para convosco, vos consagro,
              neste dia, os meus olhos, os meus ouvidos, a minha boca, o meu coração e inteiramente todo o meu ser. E, porque
              assim sou vosso(a), ó incomparável Mãe, guardai-me e defendei-me como coisa e propriedade vossa. Amém.
            </p>
          </div>
        </details>
      </section>
      <section className="rs-section" id="ladainha" aria-labelledby="rsLitanyTitle">
        <header className="rs-section-head">
          <h2 className="rs-section-title" id="rsLitanyTitle">
            <span className="rs-mark" aria-hidden="true">
              ✦
            </span>{" "}
            Ladainha de Nossa Senhora
          </h2>
          <p className="rs-lede">
            A Ladainha Lauretana é uma súplica responsorial. Uma pessoa proclama cada invocação; todos respondem conforme
            indicado. Pode ser rezada ao final do Rosário ou em outro momento de oração mariana.
          </p>
        </header>
        <div className="rs-litany-intro">
          <strong>Resposta inicial:</strong> tende piedade de nós.<strong>Resposta às invocações de Maria:</strong> rogai por nós.
        </div>
        <div className="rs-litany-grid">
          <section className="rs-litany-group">
            <h3>Súplica à Santíssima Trindade</h3>
            <ul>
              <li>
                Senhor, tende piedade de nós.<span className="rs-response">Todos: Senhor, tende piedade de nós.</span>
              </li>
              <li>
                Cristo, tende piedade de nós.<span className="rs-response">Todos: Cristo, tende piedade de nós.</span>
              </li>
              <li>
                Senhor, tende piedade de nós.<span className="rs-response">Todos: Senhor, tende piedade de nós.</span>
              </li>
              <li>
                Cristo, ouvi-nos.<span className="rs-response">Todos: Cristo, atendei-nos.</span>
              </li>
              <li>
                Deus Pai do céu.<span className="rs-response">Todos: Tende piedade de nós.</span>
              </li>
              <li>
                Deus Filho, Redentor do mundo.<span className="rs-response">Todos: Tende piedade de nós.</span>
              </li>
              <li>
                Deus Espírito Santo.<span className="rs-response">Todos: Tende piedade de nós.</span>
              </li>
              <li>
                Santíssima Trindade, que sois um só Deus.<span className="rs-response">Todos: Tende piedade de nós.</span>
              </li>
            </ul>
          </section>
          <section className="rs-litany-group">
            <h3>Mãe de Deus</h3>
            <ul>
              <li>
                Santa Maria.<span className="rs-response">Todos: Rogai por nós.</span>
              </li>
              <li>Santa Mãe de Deus.</li>
              <li>Santa Virgem das virgens.</li>
              <li>Mãe de Cristo.</li>
              <li>Mãe da Igreja.</li>
              <li>Mãe de misericórdia.</li>
              <li>Mãe da divina graça.</li>
              <li>Mãe da esperança.</li>
              <li>Mãe puríssima.</li>
              <li>Mãe castíssima.</li>
              <li>Mãe sempre virgem.</li>
              <li>Mãe imaculada.</li>
              <li>Mãe digna de amor.</li>
              <li>Mãe admirável.</li>
              <li>Mãe do bom conselho.</li>
              <li>Mãe do Criador.</li>
              <li>Mãe do Salvador.</li>
            </ul>
            <p className="rs-note">A resposta “Rogai por nós” é dita por todos após cada invocação acima.</p>
          </section>
          <section className="rs-litany-group">
            <h3>Virgem e imagens de perfeição</h3>
            <ul>
              <li>
                Virgem prudentíssima.<span className="rs-response">Todos: Rogai por nós.</span>
              </li>
              <li>Virgem venerável.</li>
              <li>Virgem louvável.</li>
              <li>Virgem poderosa.</li>
              <li>Virgem clemente.</li>
              <li>Virgem fiel.</li>
              <li>Espelho de perfeição.</li>
              <li>Sede da Sabedoria.</li>
              <li>Fonte de nossa alegria.</li>
              <li>Vaso espiritual.</li>
              <li>Tabernáculo da eterna glória.</li>
              <li>Moradia consagrada a Deus.</li>
              <li>Rosa mística.</li>
              <li>Torre de Davi.</li>
              <li>Torre de marfim.</li>
              <li>Casa de ouro.</li>
              <li>Arca da aliança.</li>
              <li>Porta do céu.</li>
              <li>Estrela da manhã.</li>
            </ul>
            <p className="rs-note">A resposta “Rogai por nós” é dita por todos após cada invocação acima.</p>
          </section>
          <section className="rs-litany-group">
            <h3>Saúde e auxílio</h3>
            <ul>
              <li>
                Saúde dos enfermos.<span className="rs-response">Todos: Rogai por nós.</span>
              </li>
              <li>Refúgio dos pecadores.</li>
              <li>Socorro dos migrantes.</li>
              <li>Consoladora dos aflitos.</li>
              <li>Auxílio dos cristãos.</li>
            </ul>
            <p className="rs-note">A resposta “Rogai por nós” é dita por todos após cada invocação acima.</p>
          </section>
          <section className="rs-litany-group">
            <h3>Rainha de todos os Santos</h3>
            <ul>
              <li>
                Rainha dos Anjos.<span className="rs-response">Todos: Rogai por nós.</span>
              </li>
              <li>Rainha dos Patriarcas.</li>
              <li>Rainha dos Profetas.</li>
              <li>Rainha dos Apóstolos.</li>
              <li>Rainha dos Mártires.</li>
              <li>Rainha dos confessores da fé.</li>
              <li>Rainha das Virgens.</li>
              <li>Rainha de todos os Santos.</li>
              <li>Rainha concebida sem pecado original.</li>
              <li>Rainha assunta ao céu.</li>
              <li>Rainha do santo Rosário.</li>
              <li>Rainha da paz.</li>
            </ul>
            <p className="rs-note">A resposta “Rogai por nós” é dita por todos após cada invocação acima.</p>
          </section>
          <section className="rs-litany-group">
            <h3>Cordeiro de Deus</h3>
            <ul>
              <li>
                Cordeiro de Deus, que tirais os pecados do mundo.<span className="rs-response">Todos: Perdoai-nos, Senhor.</span>
              </li>
              <li>
                Cordeiro de Deus, que tirais os pecados do mundo.<span className="rs-response">Todos: Ouvi-nos, Senhor.</span>
              </li>
              <li>
                Cordeiro de Deus, que tirais os pecados do mundo.<span className="rs-response">Todos: Tende piedade de nós.</span>
              </li>
              <li>
                Rogai por nós, Santa Mãe de Deus.
                <span className="rs-response">Todos: Para que sejamos dignos das promessas de Cristo.</span>
              </li>
            </ul>
          </section>
        </div>
        <details className="rs-prayer">
          <summary>Oração conclusiva do Rosário</summary>
          <div className="rs-prayer-body">
            <p>
              <strong>Oremos.</strong>
              <br />Ó Deus, cujo Unigênito, por sua vida, morte e ressurreição, nos alcançou o prêmio da salvação eterna,
              concedei-nos, nós vos pedimos, que, meditando estes mistérios do Santíssimo Rosário da Bem-aventurada Virgem Maria,
              imitemos o que eles contêm e alcancemos o que prometem. Por Cristo, nosso Senhor. Amém.
            </p>
          </div>
        </details>
      </section>
      <section className="rs-section" id="outras-oracoes" aria-labelledby="rsOtherTitle">
        <header className="rs-section-head">
          <h2 className="rs-section-title" id="rsOtherTitle">
            <span className="rs-mark" aria-hidden="true">
              ✦
            </span>{" "}
            Outras orações devocionais
          </h2>
          <p className="rs-lede">
            Podem ser acrescentadas conforme o costume pessoal ou comunitário; não substituem as orações próprias da dezena.
          </p>
        </header>
        <details className="rs-prayer">
          <summary>Oração a São Miguel Arcanjo (opcional)</summary>
          <div className="rs-prayer-body">
            <p>
              São Miguel Arcanjo, defendei-nos no combate; sede o nosso refúgio contra as maldades e ciladas do demônio.
              Ordene-lhe Deus, instantemente o pedimos; e vós, Príncipe da milícia celeste, pela virtude divina, precipitai no
              inferno a Satanás e a todos os espíritos malignos que andam pelo mundo para perder as almas. Amém.
            </p>
          </div>
        </details>
        <details className="rs-prayer">
          <summary>Invocação: “Ó Maria concebida sem pecado” (opcional)</summary>
          <div className="rs-prayer-body">
            <p>Ó Maria, concebida sem pecado, rogai por nós, que recorremos a vós.</p>
          </div>
        </details>
        <div className="rs-callout">
          As jaculatórias são breves invocações. Não há uma única lista universal que precise ser recitada integralmente. A oração
          de Fátima é a mais difundida para o fim de cada dezena; outras invocações podem ser usadas com liberdade e reverência.
        </div>
      </section>
      <section className="rs-section" id="fontes" aria-labelledby="rsSourcesTitle">
        <header className="rs-section-head">
          <h2 className="rs-section-title" id="rsSourcesTitle">
            <span className="rs-mark" aria-hidden="true">
              ✦
            </span>{" "}
            Fontes e orientação
          </h2>
          <p className="rs-lede">
            A distribuição dos mistérios, a estrutura de meditação e a Ladainha foram conferidas em fontes da Santa Sé. O roteiro
            popular de abertura e a jaculatória de Fátima foram comparados com material da CNBB.
          </p>
        </header>
        <ul className="rs-source-list">
          <li>
            <a href="https://www.vatican.va/special/rosary/documents/misteri_po.html" target="_blank" rel="noopener noreferrer">
              Vaticano · Os Mistérios do Santo Rosário
            </a>
          </li>
          <li>
            <a
              href="https://www.vatican.va/special/rosary/documents/litanie-lauretane_po.html"
              target="_blank"
              rel="noopener noreferrer"
            >
              Vaticano · Ladainha de Nossa Senhora
            </a>
          </li>
          <li>
            <a
              href="https://www.vatican.va/content/john-paul-ii/pt/apost_letters/2002/documents/hf_jp-ii_apl_20021016_rosarium-virginis-mariae.html"
              target="_blank"
              rel="noopener noreferrer"
            >
              São João Paulo II · Rosarium Virginis Mariae
            </a>
          </li>
          <li>
            <a href="https://cnbbne3.org.br/aprenda-a-rezar-o-santo-rosario/" target="_blank" rel="noopener noreferrer">
              CNBB Regional Nordeste 3 · Aprenda a rezar o Santo Rosário
            </a>
          </li>
        </ul>
        <p className="rs-footer-note">
          A ordem semanal é uma orientação tradicional. A carta apostólica <em>Rosarium Virginis Mariae</em>, n. 38, reconhece a
          possibilidade de adaptações pessoais, comunitárias e pastorais. As meditações e os frutos apresentados nesta página são
          sínteses catequéticas para ajudar a oração; leia a Sagrada Escritura para meditar cada passagem.
        </p>
      </section>
    </>
  );
}
