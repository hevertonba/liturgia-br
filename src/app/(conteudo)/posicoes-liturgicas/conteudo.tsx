import { SeloTempoLiturgico } from "@/components/liturgia/TempoLiturgico";

// Conteúdo convertido de liturgia-br.blogspot.com/p/posicoes-liturgicas.html
// (scripts/migracao/html-para-tsx.mjs) e revisado manualmente.
export default function Conteudo() {
  return (
    <>
      <header className="ed-abertura">
        <h1>Posições e Gestos na Liturgia</h1>
        <p className="ed-lead">O corpo também reza. Descubra o profundo significado teológico por trás de cada postura da assembleia e de cada gesto sagrado durante a Santa Missa.</p>
        <SeloTempoLiturgico alvo=".pg-posicoes" />
      </header>
      <article className="sessao teologia">
        <h2>A Teologia do Corpo na Liturgia</h2>
        <p>O Cristianismo é a religião da Encarnação: “O Verbo se fez carne” (Jo 1,14). Por isso, a Igreja Católica nunca viu a oração como um ato exclusivamente mental ou espiritual. Nós não somos anjos (espíritos puros); somos corpo e alma. <strong>Na liturgia, o homem inteiro deve cultuar a Deus.</strong></p>
        <div className="destaque-teologico">
          <h3>A Unidade da Assembleia</h3>
          <p>A atitude comum do corpo, exigida a todos os participantes, é sinal da unidade da assembleia cristã. Quando todos se ajoelham juntos ou ficam em pé juntos, isso exprime e fomenta a unidade espiritual daqueles que participam da mesma fé. Não se trata de militarismo, mas de comunhão visível.</p>
        </div>
        <div className="destaque-teologico">
          <h3>O Reflexo do Interior</h3>
          <p>Os gestos exteriores são a manifestação das disposições interiores do coração. Ajoelhar-se sem humildade é teatro; no entanto, a verdadeira humildade interior <em>exige</em> e encontra sua expressão perfeita no ato de dobrar os joelhos diante do Criador.</p>
        </div>
        <div className="citacao">“Não ignoremos a sabedoria do corpo... Na liturgia, os gestos não são simples etiquetas, são atitudes do espírito que tomam forma visível.” — Romano Guardini, Teólogo e Liturgista</div>
      </article>
      <article className="sessao">
        <h2>I. Posições Corporais (Posturas)</h2>
        <p>A Instrução Geral do Missal Romano (IGMR) determina com precisão quando o fiel deve estar em pé, sentado ou de joelhos, não deixando isso ao mero “sentimento” individual, mas à sabedoria da Tradição.</p>
        <div className="rito">
          <h3>1. Em Pé (Estar de Pé)</h3>
          <p>É a atitude do ressuscitado. Na antiguidade clássica, o escravo não podia falar em pé com seu senhor; ao nos colocar em pé, a Igreja nos lembra da nossa dignidade de filhos livres adotados por Deus. É também a posição do peregrino pronto para a marcha, de vigilância e de respeito.</p>
          <p><strong>Quando ficar em pé na Missa:</strong></p>
          <ul>
            <li>Do início da Missa (canto de entrada) até o fim da Oração Coleta.</li>
            <li>No momento da Aclamação ao Evangelho (Aleluia) e durante a sua proclamação.</li>
            <li>Durante a Profissão de Fé (Credo) e a Oração dos Fiéis.</li>
            <li>Desde o “Orai, irmãos e irmãs” (sobre as oferendas) até o fim da Missa, com exceção do momento da Consagração e após a Comunhão.</li>
          </ul>
        </div>
        <div className="rito">
          <h3>2. Sentado</h3>
          <p>É a posição do discípulo que ouve o seu mestre. Exprime a atitude de recolhimento, de meditação, de tranquilidade para acolher a Palavra que está sendo semeada no coração.</p>
          <p><strong>Quando ficar sentado na Missa:</strong></p>
          <ul>
            <li>Durante as leituras que precedem o Evangelho (Primeira Leitura, Salmo e Segunda Leitura).</li>
            <li>Durante a Homilia do sacerdote.</li>
            <li>Enquanto se preparam os dons no altar (Ofertório).</li>
            <li>Após a Sagrada Comunhão, enquanto se guarda o silêncio sagrado para a ação de graças pessoal.</li>
          </ul>
        </div>
        <div className="rito">
          <h3>3. De Joelhos (Ajoelhado)</h3>
          <p>Ajoelhar-se é o gesto supremo de adoração a Deus, de humildade, de penitência e de pequenez da criatura diante do Criador. O próprio Cristo rezou de joelhos no Getsêmani. São Paulo diz que “ao nome de Jesus se dobre todo joelho” (Fl 2,10).</p>
          <p><strong>Quando ficar de joelhos na Missa:</strong></p>
          <ul>
            <li>Durante a Consagração: desde o final do canto do “Santo” até a proclamação do Mistério da Fé (no Brasil e em muitos lugares, costuma-se ajoelhar desde a imposição das mãos do padre sobre as oblatas).</li>
            <li>No momento do “Eis o Cordeiro de Deus”, como ato de adoração imediata antes de receber a Comunhão (recomendado).</li>
            <li>Opcionalmente, durante os momentos de silêncio após comungar.</li>
          </ul>
        </div>
      </article>
      <article className="sessao">
        <h2>II. Gestos Litúrgicos (Ações Corporais)</h2>
        <p>Os movimentos específicos realizados pelas mãos, cabeça ou corpo inteiro servem para sublinhar momentos particulares de reverência, fé e contrição.</p>
        <div className="rito">
          <h3>Sinal da Cruz</h3>
          <p>É o “selo” do cristão, a síntese de toda a nossa fé. Ao traçá-lo, professamos os dois maiores mistérios: a Santíssima Trindade (Pai, Filho e Espírito Santo) e a Redenção na Cruz (movimento vertical e horizontal).</p>
          <ul>
            <li><strong>Sinal da Cruz Grande:</strong> Feito sobre si mesmo no início da Missa, na bênção final, e ao ser aspergido com água benta.</li>
            <li><strong>Pequeno Sinal da Cruz (Tríplice):</strong> Feito com o polegar sobre a <strong>testa</strong> (para que a Palavra purifique os pensamentos), sobre os <strong>lábios</strong> (para que a Palavra seja proclamada) e sobre o <strong>peito/coração</strong> (para que a Palavra seja guardada e amada). Realizado no início da proclamação do Evangelho.</li>
          </ul>
        </div>
        <div className="rito">
          <h3>Bater no Peito</h3>
          <p>Gesto de contrição e dor pelos próprios pecados. É um apontar para si mesmo como culpado, lembrando a atitude do publicano no templo (Lc 18,13). Realiza-se durante o Ato Penitencial (no <em>Confiteor</em> - “Confesso a Deus Todo-Poderoso”), nas palavras: <em>“por minha culpa, minha culpa, minha tão grande culpa”</em> (bate-se três vezes).</p>
        </div>
        <div className="rito">
          <h3>Genuflexão</h3>
          <p>Diferente de ficar “de joelhos” (ambos os joelhos no chão), a genuflexão é feita dobrando-se o <strong>joelho direito até o chão</strong>, junto ao calcanhar esquerdo, mantendo o tronco ereto. É um ato de adoração <strong>exclusivo a Deus</strong>.</p>
          <p>A genuflexão é feita sempre que se passa diante do <strong>Sacrário</strong> (onde está o Santíssimo Sacramento) e diante da Cruz exposta para adoração solene (ex: Sexta-Feira Santa).</p>
        </div>
        <div className="rito">
          <h3>A Inclinação (Vênia)</h3>
          <p>A inclinação significa a reverência e a honra que se presta às próprias pessoas ou aos seus símbolos. Existem duas espécies:</p>
          <ul>
            <li><strong>Inclinação de Cabeça:</strong> Faz-se quando se pronuncia o nome de Jesus, da Virgem Maria e do Santo em cuja honra se celebra a Missa, além do nome das Três Pessoas Divinas.</li>
            <li><strong>Inclinação de Corpo (Profunda):</strong> É uma reverência acentuada (inclinando os ombros e a cabeça). Faz-se diante do <strong>Altar</strong> (se não houver sacrário nele), pois o altar representa o próprio Cristo. Também se faz durante a recitação do Credo, nas palavras relativas à Encarnação (<em>“E por obra do Espírito Santo se encarnou...”</em>).</li>
          </ul>
        </div>
        <div className="rito">
          <h3>Mãos Postas e Erguidas</h3>
          <p><strong>Mãos Postas:</strong> Palma contra palma, dedos estendidos e apontados para cima, na altura do peito. É a atitude clássica de oração, que exprime submissão (gesto feudal do vassalo perante o suserano) e concentração da alma voltada para Deus. É a postura adequada quando nos deslocamos (ex: procissão para comungar) ou quando oramos em silêncio.</p>
          <p><strong>Mãos Erguidas (Atitude Orante):</strong> Gesto sacerdotal por excelência. O sacerdote estende e eleva as mãos nas orações presidenciais (Coleta, Oração Eucarística, Pai Nosso) imitando Cristo na Cruz oferecendo a si mesmo ao Pai. <em>(Nota litúrgica: Durante o Pai Nosso, a IGMR prevê que o padre mantenha as mãos erguidas; a assembleia não tem a obrigação litúrgica de imitar esse gesto, sendo as mãos postas a atitude mais tradicional e recomendada aos leigos).</em></p>
        </div>
        <div className="rito">
          <h3>O Ósculo (Beijo) e o Abraço da Paz</h3>
          <p>O beijo litúrgico é sinal de amor, veneração e respeito. O sacerdote e o diácono beijam o altar ao chegar e ao partir, bem como o Evangeliário após a proclamação. O Rito da Paz (aperto de mão, abraço ou inclinação) entre os fiéis antes da comunhão é a expressão mútua de paz, comunhão e caridade eclesial antes de se aproximarem do mesmo Pão.</p>
        </div>
      </article>
    </>
  );
}
