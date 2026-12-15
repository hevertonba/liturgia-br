import { Passos } from "@/components/editorial/Passos";

// Conteúdo convertido de liturgia-br.blogspot.com/p/lectio-divina.html
// (scripts/migracao/html-para-tsx.mjs) e revisado manualmente.
export default function Conteudo() {
  return (
    <>
      <header className="ed-abertura">
        <h1>Lectio Divina</h1>
        <p className="ed-latim">A Leitura Orante e a Escada dos Monges</p>
      </header>
      <section>
        <p><span className="ed-capitular-letra">A</span> venerável tradição da Igreja nos entrega a <strong>Lectio Divina</strong> não apenas como um método de leitura, mas como um encontro íntimo e transformador com a Palavra viva de Deus. O termo latino, que se traduz como “Leitura Divina”, remonta aos primeiros Padres do Deserto e foi formalizado no século XII por Guigo II, o Cartuxo, que a descreveu como uma escada de quatro degraus que eleva a alma da terra aos céus.</p>
        <p>A ignorância das Escrituras, como nos alerta São Jerônimo, é a ignorância do próprio Cristo. Portanto, a Leitura Orante exige de nós reverência, silêncio interior e o auxílio indispensável do Espírito Santo, que é o verdadeiro autor e intérprete dos textos sagrados.</p>
        <span className="rubrica">Antes de iniciar a leitura, o fiel deve persignar-se e invocar o Espírito Santo, colocando-se em uma postura de humildade e escuta.</span>
      </section>
      <div className="ed-ornamento">☩</div>
      <section>
        <h2>Os Quatro Degraus da Escada</h2>
        <p>A estrutura clássica da Lectio Divina é composta por quatro momentos inseparáveis. Eles não são regras rígidas, mas movimentos naturais de um diálogo de amor com o Criador.</p>
        <div className="degraus-grid">
          <div className="degrau-card">
            <div className="degrau-numero">I</div>
            <div className="degrau-titulo">Lectio (Leitura)</div>
            <p><strong>O que diz o texto em si?</strong> Lê-se a passagem bíblica lenta e atentamente. Mastiga-se a Palavra. Observam-se os personagens, o contexto, as ações e as palavras exatas usadas pelo autor sagrado.</p>
            <span className="rubrica">Lê-se o texto duas ou três vezes, até que ele se torne familiar.</span>
          </div>
          <div className="degrau-card">
            <div className="degrau-numero">II</div>
            <div className="degrau-titulo">Meditatio (Meditação)</div>
            <p><strong>O que o texto diz para mim, hoje?</strong> A Palavra é atualizada. Deus fala à realidade presente da alma. Qual palavra ou frase iluminou o coração? Que verdade de fé está sendo revelada à minha vida?</p>
            <span className="rubrica">Faz-se silêncio prolongado, permitindo que a Escritura penetre a mente.</span>
          </div>
          <div className="degrau-card">
            <div className="degrau-numero">III</div>
            <div className="degrau-titulo">Oratio (Oração)</div>
            <p><strong>O que eu digo a Deus em resposta?</strong> É o momento do diálogo. A partir do que foi meditado, a alma responde a Deus com louvor, ação de graças, petição de perdão ou súplica por graças necessárias.</p>
            <span className="rubrica">A oração deve brotar espontaneamente das emoções suscitadas pelo texto.</span>
          </div>
          <div className="degrau-card">
            <div className="degrau-numero">IV</div>
            <div className="degrau-titulo">Contemplatio (Contemplação)</div>
            <p><strong>Qual é o dom e a conversão que Deus me concede?</strong> O repouso em Deus. Já não são necessárias muitas palavras. É o momento de ver a realidade com o olhar de Cristo e assumir o compromisso (Ação) de viver o que foi rezado.</p>
            <span className="rubrica">Permanece-se em adoração silenciosa, repousando na presença divina.</span>
          </div>
        </div>
      </section>
      <div className="ed-ornamento">☩</div>
      <section>
        <div className="citacao-magisterio">“A leitura atenta e orante da Palavra, não a consideração puramente acadêmica da mesma, mas a ‘Lectio divina’, alimentada e sustentada pela oração, é a via principal para encontrarmos Deus, porque, como recorda Santo Ambrósio, ‘a Ele falamos, quando rezamos; a Ele escutamos, quando lemos os divinos oráculos’.” — Papa Bento XVI (Verbum Domini, 86)</div>
      </section>
      <section className="guia-interativo" id="guia-oracao" aria-labelledby="guia-titulo">
        <h2 id="guia-titulo">Guia Prático de Oração</h2>
        <p className="guia-intro">Utilize este guia para realizar sua Lectio Divina agora. Tenha sua Bíblia ou a Liturgia Diária em mãos.</p>
        <Passos botoes={["Iniciar a Lectio","Avançar para a Meditação","Avançar para a Oração","Avançar para a Contemplação","Concluir Oração"]} rotulos={["Preparação","Lectio","Meditatio","Oratio","Contemplatio"]}>
          <div>
            <span className="rubrica">Ajoelhe-se ou sente-se em postura reta. Faça o sinal da Cruz.</span>
            <p><strong>Oração Preparatória:</strong> Vinde, Espírito Santo, enchei os corações dos vossos fiéis e acendei neles o fogo do Vosso amor. Enviai o Vosso Espírito e tudo será criado, e renovareis a face da terra.</p>
          </div>
          <div>
            <h3>I. Lectio (A Leitura)</h3>
            <span className="rubrica">Abra o texto sagrado escolhido para hoje (ex: Evangelho do dia).</span>
            <p>Leia o texto vagarosamente, em voz alta e pausada. Tente compreender o que a Palavra diz em si mesma. Retenha os verbos, as ações e as palavras que mais chamam a atenção.</p>
          </div>
          <div>
            <h3>II. Meditatio (A Meditação)</h3>
            <span className="rubrica">Feche os olhos por alguns instantes ou fixe o olhar em um crucifixo.</span>
            <p>Deixe o texto julgar a sua vida. O que Deus quer dizer a você através destas palavras hoje? Mastigue a frase que mais tocou o seu coração.</p>
          </div>
          <div>
            <h3>III. Oratio (A Oração)</h3>
            <span className="rubrica">Fale com Deus como um amigo fala com outro.</span>
            <p>Responda à Palavra. Peça perdão pelas falhas que o texto iluminou, agradeça pelas graças recebidas ou suplique forças para viver a vontade divina. Apresente seu coração ao Senhor.</p>
          </div>
          <div>
            <h3>IV. Contemplatio (A Contemplação)</h3>
            <span className="rubrica">Faça completo silêncio interior e exterior.</span>
            <p>Abandone-se no amor de Deus. Apenas contemple e adore o mistério. Qual propósito prático e concreto você levará desta oração para o seu dia?</p>
          </div>
        </Passos>
      </section>
    </>
  );
}
