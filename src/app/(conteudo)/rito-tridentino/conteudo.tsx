import { Indice } from "@/components/editorial/Indice";

// Conteúdo convertido de liturgia-br.blogspot.com/p/rito-tridentino.html
// (scripts/migracao/html-para-tsx.mjs) e revisado manualmente.
export default function Conteudo() {
  return (
    <>
      <Indice grupos={[{"titulo":null,"itens":[{"href":"#introducao","rotulo":"1. O Rito de São Pio V"},{"href":"#fundamentos","rotulo":"2. Fundamentos Teológicos"},{"href":"#pilares","rotulo":"3. Os Três Pilares Visíveis"},{"href":"#comparacao","rotulo":"4. Vetus Ordo vs. Novus Ordo"},{"href":"#estrutura","rotulo":"5. Estrutura da Missa"},{"href":"#ultimo-evangelho","rotulo":"6. O Último Evangelho"}]}]} />
      <div className="ed-corpo">
        <header id="introducao" className="ed-abertura">
          <h1>Usus Antiquior</h1>
          <div className="ed-latim">A Missa Tridentina e o Rito Romano Antigo</div>
        </header>
        <p className="ed-capitular">A Missa Tridentina, também conhecida como Forma Extraordinária do Rito Romano, <span className="latim">Usus Antiquior</span> ou Missa de São Pio V, é a forma litúrgica do rito eucarístico que guiou a Igreja Católica de rito latino por muitos séculos antes do Concílio Vaticano II. Mais do que um idioma ou um conjunto de rubricas antigas, ela é a cristalização da fé católica em oração — a mais alta expressão do dogma através da adoração.</p>
        <p>Codificada após o Concílio de Trento (1545-1563) pelo Papa São Pio V através da bula <span className="latim">Quo Primum Tempore</span> em 1570, a Missa não foi “inventada” neste período, mas sim purificada de acréscimos locais, padronizando o venerável rito da cidade de Roma, cujas orações fundamentais (como o Cânon Romano) remontam aos primeiros séculos do Cristianismo (séculos IV e VI, com o Papa São Gregório Magno).</p>
        <figure className="ed-figura">
          <img src="https://commons.wikimedia.org/wiki/Special:FilePath/Elevation_Tridentine_Mass_2.jpg?width=1024" alt="Elevação da Hóstia na Missa Tridentina" className="img-destaque" loading="lazy" decoding="async" referrerPolicy="no-referrer" />
          <figcaption>A Elevação da Sagrada Hóstia no momento da Consagração. <small>Foto: JoeJ10, CC BY-SA 4.0, via Wikimedia Commons.</small></figcaption>
        </figure>
        <h2 id="fundamentos">O Fundamento Teológico: O Sacrifício</h2>
        <p>O coração pulsante da Missa Tridentina é a ênfase absoluta na Missa como <strong>Sacrifício Propiciatório</strong>. A liturgia antiga faz com que cada palavra, gesto e genuflexão grite a realidade do Calvário. O altar não é primariamente visto como a “mesa de uma ceia”, mas como a rocha do sacrifício onde Cristo se imola incruentamente.</p>
        <blockquote>A lei da oração estabelece a lei da crença (<span className="latim">Lex orandi, lex credendi</span>). O rito antigo, com suas dezenas de sinais da cruz sobre as oblatas e sua profunda reverência corpórea, ensina aos fiéis a magnitude do mistério sem a necessidade de uma única palavra vernacular.</blockquote>
        <p>Esta perspectiva molda toda a atitude do sacerdote e dos fiéis: não há lugar para entretenimento ou horizontalidade. O foco é estritamente vertical, direcionado a Deus Pai, oferecendo-Lhe o Cordeiro sem mancha para a remissão dos pecados dos vivos e dos mortos.</p>
        <h2 id="pilares">Os Três Pilares Visíveis da Forma Extraordinária</h2>
        <h3>1. A Orientação Litúrgica (<span className="latim">Ad Orientem</span>)</h3>
        <p>Talvez o choque visual mais forte para quem frequenta a Missa Tridentina pela primeira vez seja a posição do sacerdote. Ele não “dá as costas ao povo”, como a má catequese popularizou, mas atua <span className="latim">in persona Christi capitis</span>, liderando o rebanho. Sacerdote e povo olham na mesma direção: para o Oriente litúrgico, aguardando o sol da justiça, Cristo, que virá julgar os vivos e os mortos. O padre e a congregação caminham juntos em direção a Deus.</p>
        <h3>2. O Latim: A Língua Sagrada</h3>
        <p>O latim atua como um véu sagrado sobre o mistério eucarístico. A utilização de uma língua morta e imutável tem dois propósitos vitais: primeiro, garantir a preservação da teologia exata através dos séculos, sem que as palavras percam ou mudem de significado com as variações culturais; segundo, criar uma atmosfera de transcendência. A língua do dia a dia fica fora do templo, e entra-se na língua da Igreja Universal.</p>
        <h3>3. O Silêncio Místico</h3>
        <p>Na Missa Tradicional, grande parte do Ofertório e todo o Cânon Romano são rezados pelo padre em voz baixa (<span className="latim">submissa voce</span>). O silêncio não é um vácuo, mas um espaço denso de adoração. Enquanto o padre sussurra as palavras sacrossantas na cruz do altar, o fiel participa não necessariamente respondendo em voz alta, mas unindo suas dores e preces ao sacrifício de Cristo no silêncio do seu coração.</p>
        <figure className="ed-figura">
          <img src="https://commons.wikimedia.org/wiki/Special:FilePath/Mass_of_Saint_Gregory_(1440)_by_Robert_Campin.jpg?width=800" alt="A Missa de São Gregório" className="img-destaque" loading="lazy" decoding="async" referrerPolicy="no-referrer" />
          <figcaption>Missa de São Gregório (Séc. XV). A arte demonstra o mistério da Paixão jorrando sobre o altar. <small>Robert Campin, c. 1440. Domínio público.</small></figcaption>
        </figure>
        <h2 id="comparacao">Quadro Comparativo: Vetus Ordo vs. Novus Ordo</h2>
        <p>Abaixo, apresentamos uma tabela objetiva destacando as principais diferenças litúrgicas estruturais entre o Missal de 1962 (Missa Tridentina) e o Missal de 1970 (Missa Nova promulgada por São Paulo VI).</p>
        <div className="comparacao-container">
          <table className="tabela-liturgica">
            <thead>
              <tr>
                <th>O Rito Antigo (Vetus Ordo / 1962)</th>
                <th>O Rito Novo (Novus Ordo / 1970)</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td className="t-old"><span className="t-topico">Direção da Oração</span> O sacerdote celebra <em>ad orientem</em>, virado para Deus junto com o povo (para o tabernáculo e a cruz).</td>
                <td className="t-new"><span className="t-topico">Direção da Oração</span> A celebração padrão é <em>versus populum</em>, com o sacerdote virado para a assembleia.</td>
              </tr>
              <tr>
                <td className="t-old"><span className="t-topico">Língua Litúrgica</span> Estritamente em Latim, exceto pela homilia e alguns avisos pastorais.</td>
                <td className="t-new"><span className="t-topico">Língua Litúrgica</span> Predominantemente no vernáculo (língua local), embora o Latim ainda seja permitido.</td>
              </tr>
              <tr>
                <td className="t-old"><span className="t-topico">A Sagrada Comunhão</span> Recebida obrigatoriamente de joelhos e diretamente na boca (distribuída apenas por ministros ordenados).</td>
                <td className="t-new"><span className="t-topico">A Sagrada Comunhão</span> Pode ser recebida de pé ou de joelhos, na boca ou nas mãos. Permite o uso de Ministros Extraordinários leigos.</td>
              </tr>
              <tr>
                <td className="t-old"><span className="t-topico">Orações Eucarísticas</span> Usa-se única e exclusivamente o venerável Cânon Romano (Oração Eucarística I), proclamado em silêncio.</td>
                <td className="t-new"><span className="t-topico">Orações Eucarísticas</span> Possui uma multiplicidade de Orações Eucarísticas (I, II, III, IV, etc.), proclamadas em voz alta.</td>
              </tr>
              <tr>
                <td className="t-old"><span className="t-topico">Ciclo de Leituras</span> Ciclo anual único de leituras (Epístola e Evangelho). Foco teológico centrado na penitência, graça e sacrifício.</td>
                <td className="t-new"><span className="t-topico">Ciclo de Leituras</span> Ciclo de 3 anos para domingos e 2 anos para dias de semana. Adição constante de leituras do Antigo Testamento.</td>
              </tr>
            </tbody>
          </table>
        </div>
        <h2 id="estrutura">A Estrutura do Rito</h2>
        <p>A Missa divide-se essencialmente em duas grandes partes, traçando o seu formato desde os tempos apostólicos: a Missa dos Catecúmenos (focada na Palavra e instrução) e a Missa dos Fiéis (o Sacrifício propriamente dito).</p>
        <div className="missa-timeline">
          <div className="timeline-step">
            <h3 className="t-title">1. Asperges e Orações ao Pé do Altar</h3>
            <p className="t-desc">Aos domingos, ocorre a aspersão da água benta. No altar, o padre e os coroinhas rezam o Salmo 42 (<em>Judica me, Deus</em>) e o <em>Confiteor</em> (Confesso). O sacerdote reconhece a sua indignidade humana antes de subir os degraus (o Calvário) do altar de Deus.</p>
          </div>
          <div className="timeline-step">
            <h3 className="t-title">2. Intróito, Kyrie e Glória</h3>
            <p className="t-desc">O sacerdote beija o altar e dirige-se ao lado da Epístola para o Intróito. Retorna ao centro para alternar com os ministros o <em>Kyrie Eleison</em> (clamor à Trindade, com 9 invocações) e entoa o hino angélico <em>Gloria in excelsis Deo</em>.</p>
          </div>
          <div className="timeline-step">
            <h3 className="t-title">3. Epístola, Gradual e Evangelho</h3>
            <p className="t-desc">Lidas em latim (frequentemente com o padre voltado para o missal). Antes de ler o Evangelho no lado esquerdo do altar, o padre reza o <em>Munda cor meum</em>, pedindo a Deus que purifique seus lábios como fez com o profeta Isaías, com um carvão ardente.</p>
          </div>
          <div className="timeline-step">
            <h3 className="t-title">4. O Ofertório (Missa dos Fiéis)</h3>
            <p className="t-desc">Um ofertório teologicamente denso e riquíssimo. O sacerdote oferece a hóstia chamando-a já de <em>Immaculata Hostia</em> (Hóstia Imaculada), antecipando a consagração. O cálice é oferecido pedindo que suba aos céus como um “suave odor”.</p>
          </div>
          <div className="timeline-step">
            <h3 className="t-title">5. O Cânon Romano</h3>
            <p className="t-desc">O coração do mistério. O sacerdote adentra no “Santo dos Santos”. O sino toca, o silêncio preenche a nave da igreja. Em voz baixa, ajoelha-se, consagra o pão e o vinho nas palavras de Cristo, eleva-os para adoração e realiza inúmeros sinais da cruz, confirmando o sacrifício imolado.</p>
          </div>
          <div className="timeline-step">
            <h3 className="t-title">6. Rito da Comunhão</h3>
            <p className="t-desc">Após o <em>Pater Noster</em>, o padre toma a comunhão sob as duas espécies. Os fiéis aproximam-se da mesa da comunhão (balaústre). O padre, fazendo o sinal da cruz com a hóstia sobre o cibório, diz: <span className="rubrica-txt">“Corpus Domini nostri Jesu Christi custodiat animam tuam in vitam aeternam. Amen.”</span> e deposita o sacramento diretamente na língua do fiel ajoelhado.</p>
          </div>
        </div>
        <h2 id="ultimo-evangelho">O Último Evangelho (In Principio Erat Verbum)</h2>
        <p className="ed-capitular">A conclusão da Missa de São Pio V possui um rito próprio de imensa profundidade. Após a bênção final, o sacerdote não se retira imediatamente. Ele dirige-se ao lado do Evangelho e proclama o Prólogo do Evangelho de São João (João 1, 1-14).</p>
        <p>A leitura deste texto não é meramente decorativa. Ela é o testemunho dogmático fulminante da Igreja contra todas as heresias. Ela declara a divindade eterna de Cristo e a realidade cósmica da Encarnação.</p>
        <blockquote><span className="latim">“In principio erat Verbum, et Verbum erat apud Deum, et Deus erat Verbum... Et Verbum caro factum est, et habitavit in nobis.”</span><br /><br /> (No princípio era o Verbo, e o Verbo estava junto de Deus, e o Verbo era Deus... E o Verbo se fez carne, e habitou entre nós.)</blockquote>
        <p>Neste exato momento em que se diz <span className="latim">“Et Verbum caro factum est”</span>, o sacerdote e todos os fiéis ajoelham-se no chão em adoração. É a reverência corporal perante o mistério absoluto: o Deus inatingível tornou-se matéria, e essa mesma matéria, há poucos instantes no altar, tornou-se alimento para a vida eterna.</p>
      </div>
    </>
  );
}
