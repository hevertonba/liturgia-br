import { Indice } from "@/components/editorial/Indice";

// Conteúdo convertido de liturgia-br.blogspot.com/p/conclave-escolha-do-papa.html
// (scripts/migracao/html-para-tsx.mjs) e revisado manualmente.
export default function Conteudo() {
  return (
    <>
      <Indice grupos={[{"titulo":null,"itens":[{"href":"#vacante","rotulo":"Sede Vacante"},{"href":"#eleitores","rotulo":"Os Eleitores"},{"href":"#processo","rotulo":"O Voto"},{"href":"#fumaca","rotulo":"Habemus Papam"}]}]} />
      <div className="ed-corpo">
        <header className="ed-abertura">
          <h1>Conclave</h1>
          <p>O PROCESSO DE ELEIÇÃO DO SUMO PONTÍFICE</p>
        </header>
        <section>
          <p>O Conclave é o procedimento antigo e rigoroso pelo qual o Colégio dos Cardeais elege o Bispo de Roma, Sucessor de São Pedro. O termo deriva do latim <span className="latim">cum clavis</span> (“com chave”), referindo-se ao fato de que os cardeais são trancados “sob chave” do mundo exterior para evitar influências políticas e focar inteiramente na inspiração do Espírito Santo.</p>
          <p>Regido atualmente pela Constituição Apostólica <span className="latim">Universi Dominici Gregis</span> (1996) de São João Paulo II, com modificações de Bento XVI e Francisco, é um dos eventos mais solenes e secretos do mundo.</p>
        </section>
        <section id="vacante">
          <h2>I. Sede Vacante e o Interregno</h2>
          <p>Quando o Papa morre ou renuncia validamente, inicia-se o período da <strong>Sede Vacante</strong>. Neste momento, o governo ordinário da Igreja cessa. Nenhum dogma pode ser definido e nenhuma lei alterada.</p>
          <div className="fase-conclave"><span className="fase-titulo">1. O Cardeal Camerlengo</span> O Cardeal Camerlengo assume a administração dos bens temporais da Santa Sé. Sua primeira função é constatar oficialmente a morte do Papa (tradicionalmente chamando-o três vezes pelo nome de batismo) e selar os aposentos pontifícios.</div>
          <div className="fase-conclave"><span className="fase-titulo">2. Destruição do Anel</span> O <span className="latim">Anulus Piscatoris</span> (Anel do Pescador), símbolo da autoridade petrina usado para selar documentos, é quebrado ou inutilizado publicamente para impedir falsificações e simbolizar o fim do reinado.</div>
          <div className="fase-conclave"><span className="fase-titulo">3. Novendiales</span> Celebram-se os “Novendiales”, nove dias de missas fúnebres pelo pontífice falecido, antes do início da eleição.</div>
        </section>
        <section id="eleitores">
          <h2>II. O Colégio Eleitoral</h2>
          <p>O direito de eleger o Romano Pontífice pertence exclusivamente aos <strong>Cardeais da Santa Igreja Romana</strong>.</p>
          <ul>
            <li><strong>Limite de Idade:</strong> Apenas cardeais com menos de 80 anos no dia do início da Sede Vacante têm direito a voto.</li>
            <li><strong>Número Máximo:</strong> O número de cardeais eleitores não deve exceder 120, embora Papas possam exceder esse limite temporariamente.</li>
            <li><strong>Obrigação:</strong> Todos os cardeais eleitores convocados são obrigados a comparecer, exceto por doença grave ou impedimento legítimo reconhecido.</li>
          </ul>
        </section>
        <section id="processo">
          <h2>III. O Ritual na Capela Sistina</h2>
          <p>Os cardeais entram em procissão na Capela Sistina cantando o <span className="latim">Veni Creator Spiritus</span>, invocando o Espírito Santo.</p>
          <h3>1. O Juramento e Extra Omnes</h3>
          <p>Diante do Evangelho, cada cardeal jura observar fielmente as regras e manter segredo absoluto sobre tudo o que diz respeito à eleição. Violações do segredo implicam em excomunhão automática (<span className="latim">latae sententiae</span>).</p>
          <p>Após o juramento, o Mestre de Cerimônias clama: <strong><span className="latim">EXTRA OMNES!</span></strong> (“Todos para fora!”). Todos os estranhos ao Colégio deixam a capela. As portas são fechadas e vigiadas pela Guarda Suíça.</p>
          <h3>2. O Escrutínio (A Votação)</h3>
          <p>A eleição ocorre por voto secreto em cédulas de papel. São necessários <strong>dois terços</strong> dos votos para eleger um Papa.</p>
          <blockquote>Na cédula retangular está impresso: <br /> <strong>Eligo in Summum Pontificem</strong> <br /> (Elejo como Sumo Pontífice...)</blockquote>
          <p>O cardeal escreve o nome (disfarçando a caligrafia), dobra a cédula duas vezes e, caminhando até o altar sob o afresco do Juízo Final de Michelangelo, declara: <em>“Invoco como testemunha a Cristo Senhor, que me há de julgar, que o meu voto é dado àquele que, segundo Deus, julgo dever ser eleito.”</em> Ele deposita o voto na urna (cálice).</p>
        </section>
        <section id="fumaca">
          <h2>IV. A Fumaça e o Anúncio</h2>
          <p>Após a contagem, as cédulas são queimadas em um forno especial instalado na capela.</p>
          <div className="fumatas">
            <div className="fumata fumata--nera"><strong>Fumata Nera</strong> <span>Fumaça preta</span> <p>Nenhum candidato atingiu 2/3. A igreja continua sem Papa.</p></div>
            <div className="fumata fumata--bianca"><strong>Fumata Bianca</strong> <span>Fumaça branca</span> <p>Habemus Papam! Um novo sucessor de Pedro foi eleito.</p></div>
          </div>
          <h3>A Aceitação</h3>
          <p>Ao ser eleito, o Decano pergunta ao eleito: <em>“Aceitas a tua eleição canônica para Sumo Pontífice?”</em>. Se ele responde <span className="latim">Accepto</span>, ele se torna Papa instantaneamente.</p>
          <p>Em seguida, pergunta-se: <em>“Como queres ser chamado?”</em> O novo Papa escolhe seu nome pontifício (ex: Francisco, Bento, João Paulo).</p>
          <h3>A Sala das Lágrimas</h3>
          <p>O Papa é conduzido à “Sala das Lágrimas”, uma pequena sacristia anexa à Capela Sistina, onde veste pela primeira vez as vestes brancas papais (batina, faixa, solidéu). Chama-se assim pela emoção do peso da responsabilidade que recai sobre o eleito.</p>
          <h3>Urbi et Orbi</h3>
          <p>O Cardeal Protodiácono vai à varanda central da Basílica de São Pedro e anuncia à multidão:</p>
          <blockquote>Annuntio vobis gaudium magnum:<br /> HABEMUS PAPAM!<br /> Eminentissimum ac Reverendissimum Dominum,<br /> Dominum [Nome de Batismo],<br /> Sanctae Romanae Ecclesiae Cardinalem [Sobrenome],<br /> qui sibi nomen imposuit [Nome Papal].</blockquote>
          <p>O novo Papa então aparece e concede sua primeira Bênção Apostólica <em>Urbi et Orbi</em> (à cidade de Roma e ao Mundo).</p>
        </section>
      </div>
    </>
  );
}
