import Link from "@/components/site/LinkInterno";
import { AcoesDoHeroi, Afinador, Exercicio, ExtensaoVocal, Inicio, LaboratorioDePartitura, LinhaDeEstudo, MapaDasNotas, MenuDeEstudos, Painel, PautaGregoriana, Transcritor } from "./MusicaSacra";

// Conteúdo convertido de liturgia-br.blogspot.com/p/musica-sacra_01557338060.html
// (scripts/migracao/html-para-tsx.mjs) e revisado manualmente.
export default function Conteudo() {
  return (
    <>
      <header className="lm-hero">
        <div className="lm-hero-inner">
          <span className="lm-eyebrow">Formação · oração · prática</span>
          <h1>Música Sacra</h1>
          <p className="lm-lede">Um espaço para aprender a servir com a voz: conheça a técnica vocal, descubra a notação gregoriana, leia partituras e pratique ouvindo a própria música.</p>
          <AcoesDoHeroi />
        </div>
      </header>
      <Inicio>
        <span className="lm-eyebrow">Seu espaço de estudo musical</span>
        <h2 id="lmHomeTitle">O que vamos estudar hoje?</h2>
        <p className="lm-sub">Escolha um tema para abrir a subpágina dentro do Liturgia.br. O material fica recolhido no menu para a navegação ser mais leve.</p>
        <MenuDeEstudos itens={[{"id":"afinador","icone":"◉","titulo":"Afinador vocal","resumo":"Afine uma nota e ouça referências em tempo real."},{"id":"voz","icone":"♩","titulo":"Descobrir minha voz","resumo":"Explore sua extensão com cuidado e escolha uma linha para estudar."},{"id":"tecnica","icone":"♧","titulo":"Técnica vocal","resumo":"Respiração, aquecimento e vocalizes guiados."},{"id":"formacao","icone":"✎","titulo":"Formar um grupo","resumo":"Roteiro de ensaio, escuta e aprendizagem em comunidade."},{"id":"gregoriano","icone":"✠","titulo":"Canto gregoriano","resumo":"Entenda a tradição, o texto e a oração cantada."},{"id":"notacao","icone":"▤","titulo":"Notação gregoriana","resumo":"Clave, notas quadradas, neumas e custos."},{"id":"leitura","icone":"𝄞","titulo":"Aprender a ler partitura","resumo":"Alturas, claves, armaduras, ritmo e fraseado."},{"id":"partitura","icone":"♫","titulo":"Praticar e ouvir","resumo":"Escreva notação ABC, desenhe e reproduza a partitura."},{"id":"transcritor","icone":"▧","titulo":"Transcrever PDF ou imagem","resumo":"Abra o scanner OMR para converter partitura em notação editável."},{"id":"liturgia-musical","icone":"⌂","titulo":"Música na liturgia","resumo":"Princípios pastorais e serviço do canto."},{"id":"fontes","icone":"↗","titulo":"Repertório e fontes","resumo":"Materiais de referência e cantos para aprender sua voz."}]} />
        <div className="lm-callout"><strong>Comece com calma:</strong> nenhuma ferramenta substitui o ensaio, a orientação de um regente ou o cuidado com a saúde vocal. Use o microfone apenas quando desejar; ele pode ser desligado a qualquer momento.</div>
</Inicio>
      <Painel id="afinador">
        <div className="lm-section-head">
          <div>
            <span className="lm-eyebrow">Ferramenta · usa o microfone do seu dispositivo</span>
            <h2>Afinador vocal</h2>
            <p className="lm-sub">Cante uma nota sustentada e veja a altura aproximada, a frequência e se ela está abaixo ou acima da referência temperada mais próxima.</p>
          </div>
          <span className="lm-rule"></span>
        </div>
        <div className="lm-tool">
          <div className="lm-tool-head">
            <span className="lm-tag">Processamento local</span>
            <h3>Encontre sua nota</h3>
          </div>
          <Afinador />
        </div>
</Painel>
      <Painel id="tecnica">
        <div className="lm-section-head">
          <div>
            <span className="lm-eyebrow">Cuidados para cantar</span>
            <h2>Técnica vocal: servir sem forçar</h2>
            <p className="lm-sub">A técnica dá liberdade e estabilidade à voz. Para o canto litúrgico, clareza, escuta e equilíbrio coletivo importam mais do que volume ou virtuosismo.</p>
          </div>
          <span className="lm-rule"></span>
        </div>
        <div className="lm-grid two">
          <article className="lm-card">
            <h3>Postura e respiração</h3>
            <p>Mantenha os pés estáveis, joelhos soltos e pescoço livre. Inspire sem levantar os ombros; deixe as costelas se expandirem naturalmente. Solte o ar com regularidade, sem empurrar a garganta.</p>
            <ol className="lm-steps">
              <li>Relaxe mandíbula, língua e ombros.</li>
              <li>Inspire em silêncio e sem pressa.</li>
              <li>Solte o ar num “sss” confortável, sem esvaziar até o limite.</li>
              <li>Repita falando uma vogal leve; pare se houver tensão.</li>
            </ol>
          </article>
          <article className="lm-card">
            <h3>Aquecimento de 4 minutos</h3>
            <p>Comece no meio da extensão e só avance se a voz estiver confortável. O objetivo é preparar, não testar o limite.</p>
            <div className="lm-breath">
              <div className="lm-breath-step"><strong>1 min</strong>soltar ombros e respirar</div>
              <div className="lm-breath-step"><strong>1 min</strong>vibração leve de lábios</div>
              <div className="lm-breath-step"><strong>1 min</strong>“mmm” em notas próximas</div>
              <div className="lm-breath-step"><strong>1 min</strong>vogais em volume moderado</div>
            </div>
            <p className="lm-footnote">Desconforto, dor ou rouquidão persistente são sinais para parar e procurar orientação profissional de saúde vocal.</p>
          </article>
        </div>
        <div className="lm-card">
          <h3>Três vocalizes simples</h3>
          <p className="lm-sub">Ouça a nota inicial e cante em região confortável. Os tons de referência são gerados no dispositivo.</p>
          <Exercicio titulo="Vibração de lábios" notas={[60,62,64,62,60]}>Deslize suavemente por três notas vizinhas; mantenha mandíbula relaxada.</Exercicio>
          <Exercicio titulo="Vogal “u”" notas={[60,62,64,65,67,65,64,62,60]}>Cante cinco notas ascendentes e retorne, sem aumentar o volume ao subir.</Exercicio>
          <Exercicio titulo="“Mmm–á”" notas={[60,64,67,64,60]}>Comece com a ressonância suave de “mmm” e abra a vogal sem apertar a garganta.</Exercicio>
        </div>
</Painel>
      <Painel id="gregoriano">
        <div className="lm-section-head">
          <div>
            <span className="lm-eyebrow">Uma tradição viva de oração cantada</span>
            <h2>Canto gregoriano</h2>
            <p className="lm-sub">O canto gregoriano é canto litúrgico monódico, tradicionalmente associado à liturgia romana e transmitido em repertórios e livros próprios. A Constituição <i>Sacrosanctum Concilium</i> reconhece sua especial adequação à liturgia romana e lhe dá lugar de honra, sem excluir outras formas de música sacra que se harmonizem com a ação litúrgica.</p>
          </div>
          <span className="lm-rule"></span>
        </div>
        <div className="lm-grid three">
          <article className="lm-card">
            <span className="lm-tag">Monodia</span>
            <h3>Uma linha melódica</h3>
            <p>Todos cantam a mesma melodia, em uníssono. A atenção se volta para o texto e para o fluxo da oração, não para a exibição individual.</p>
          </article>
          <article className="lm-card">
            <span className="lm-tag">Texto e rito</span>
            <h3>A palavra conduz</h3>
            <p>O texto litúrgico e sua função ajudam a compreender o caráter do canto. A escolha de repertório deve considerar o momento ritual e as normas da Igreja.</p>
          </article>
          <article className="lm-card">
            <span className="lm-tag">Escuta</span>
            <h3>Respirar em conjunto</h3>
            <p>A schola sustenta a oração comum com precisão e serenidade. A clareza das sílabas e a unidade do fraseado ajudam a assembleia a participar.</p>
          </article>
        </div>
        <div className="lm-callout">O canto gregoriano não é simplesmente “música antiga” nem uma melodia qualquer em latim. Seu repertório, seus textos, sua notação e sua relação com o rito formam uma tradição específica.</div>
</Painel>
      <Painel id="notacao">
        <div className="lm-section-head">
          <div>
            <span className="lm-eyebrow">Ler os sinais quadrados</span>
            <h2>Primeiros passos na notação gregoriana</h2>
            <p className="lm-sub">Os livros de canto gregoriano usam pauta de quatro linhas, claves de Dó ou Fá e neumas. A notação registra a altura relativa e os gestos melódicos; sinais adicionais orientam articulação, agrupamento e leitura do texto.</p>
          </div>
          <span className="lm-rule"></span>
        </div>
        <div className="lm-grid two">
          <div className="lm-card">
            <h3>Uma pauta de exemplo</h3>
            <PautaGregoriana />
            <p className="lm-footnote">Esquema ilustrativo criado para esta página; não é uma transcrição de edição litúrgica. A posição real das notas depende da clave e da edição utilizada.</p>
          </div>
          <div className="lm-card">
            <h3>O que observar primeiro</h3>
            <div className="lm-terms">
              <div className="lm-term"><strong>Clave de Dó ou Fá</strong>Marca a linha que representa a nota de referência. Leia a altura a partir dela.</div>
              <div className="lm-term"><strong>Punctum</strong>Nota quadrada básica. A posição na pauta indica a altura.</div>
              <div className="lm-term"><strong>Pes e clivis</strong>Grupos de duas notas: movimento ascendente e descendente, respectivamente.</div>
              <div className="lm-term"><strong>Custos</strong>Sinal no fim da linha que antecipa a altura da nota seguinte.</div>
              <div className="lm-term"><strong>Texto e sílabas</strong>As notas acompanham as sílabas; observe onde começa e termina cada grupo.</div>
              <div className="lm-term"><strong>Barra e respiração</strong>As divisões ajudam a organizar as frases. Não trate cada marca como compasso moderno.</div>
            </div>
          </div>
        </div>
        <div className="lm-callout"><strong>Sobre ritmo:</strong> a notação gregoriana não usa compassos e figuras de duração como a partitura moderna. Edições e escolas de interpretação podem propor sinais rítmicos diferentes. Comece pela leitura da clave, dos neumas, das sílabas e da frase; para estudar um repertório, siga a edição e a orientação do responsável musical.</div>
</Painel>
      <Painel id="leitura">
        <div className="lm-section-head">
          <div>
            <span className="lm-eyebrow">Partitura moderna · do papel ao som</span>
            <h2>Como ler uma partitura</h2>
            <p className="lm-sub">Para compreender uma linha melódica, siga uma ordem simples: descubra a clave, localize as notas, entenda a pulsação e só então cante a frase.</p>
          </div>
          <span className="lm-rule"></span>
        </div>
        <div className="lm-grid two">
          <article className="lm-card">
            <ol className="lm-steps">
              <li><strong>Clave:</strong> define o nome das linhas. Na clave de Sol, a segunda linha de baixo é Sol; na clave de Fá, a quarta é Fá.</li>
              <li><strong>Altura:</strong> as notas sobem e descem alternando linhas e espaços. Acidentes podem alterar a altura indicada.</li>
              <li><strong>Armadura:</strong> sustenidos ou bemóis depois da clave indicam alterações recorrentes da tonalidade.</li>
              <li><strong>Compasso e ritmo:</strong> a fórmula de compasso organiza pulsos e durações. Conte com calma antes de acelerar.</li>
              <li><strong>Fraseado e texto:</strong> observe ligaduras, respirações, acentos e a divisão silábica para cantar com sentido.</li>
            </ol>
          </article>
          <article className="lm-card">
            <h3>Mapa básico das notas</h3>
            <MapaDasNotas />
            <p className="lm-footnote">O mapa mostra notas diatônicas em sequência; acidentes e armadura podem modificar a altura sonora.</p>
          </article>
        </div>
        <div className="lm-card">
          <h3>Conheça as figuras rítmicas</h3>
          <div>
            <table className="lm-table">
              <thead>
                <tr>
                  <th>Figura</th>
                  <th>Nome</th>
                  <th>Valor comum em 4/4</th>
                  <th>Como contar</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>𝅝</td>
                  <td>Semibreve</td>
                  <td>4 tempos</td>
                  <td>1 — 2 — 3 — 4</td>
                </tr>
                <tr>
                  <td>𝅗𝅥</td>
                  <td>Mínima</td>
                  <td>2 tempos</td>
                  <td>1 — 2</td>
                </tr>
                <tr>
                  <td>♩</td>
                  <td>Semínima</td>
                  <td>1 tempo</td>
                  <td>1</td>
                </tr>
                <tr>
                  <td>♫</td>
                  <td>Colcheia</td>
                  <td>meio tempo</td>
                  <td>1 e</td>
                </tr>
              </tbody>
            </table>
          </div>
          <p className="lm-footnote">Os valores relativos mudam conforme a fórmula de compasso. A tabela é um ponto de partida, não substitui a leitura do compasso da peça.</p>
        </div>
</Painel>
      <Painel id="partitura">
        <div className="lm-section-head">
          <div>
            <span className="lm-eyebrow">Laboratório interativo</span>
            <h2>Pratique uma partitura e ouça a leitura</h2>
            <p className="lm-sub">A notação ABC é uma maneira textual compacta de escrever música. Aqui, o abcjs transforma essa notação em pauta e sintetiza as notas no navegador. O exercício carregado é um estudo original simples, não um canto litúrgico nem uma transcrição gregoriana.</p>
          </div>
          <span className="lm-rule"></span>
        </div>
        <div className="lm-tool">
          <div className="lm-tool-head">
            <span className="lm-tag">Escreva · visualize · escute</span>
            <h3>Leitor e reprodutor de partitura</h3>
          </div>
          <LaboratorioDePartitura />
        </div>
        <div className="lm-grid two">
          <article className="lm-card">
            <h3>Um roteiro de prática em cinco passagens</h3>
            <ol className="lm-steps">
              <li>Leia os cabeçalhos, a clave, a fórmula de compasso e a tonalidade.</li>
              <li>Marque uma pulsação lenta e bata o ritmo sem cantar.</li>
              <li>Ouça a frase e acompanhe cada nota com os olhos.</li>
              <li>Cante em vogal confortável; depois acrescente o texto e as respirações.</li>
              <li>Repita sem o áudio e confira apenas os trechos que ainda não estão seguros.</li>
            </ol>
            <p className="lm-footnote">Uma meta por vez ajuda: primeiro ritmo, depois alturas, depois texto e expressão. Evite tentar corrigir tudo em uma repetição.</p>
          </article>
          <article className="lm-card">
            <h3>Como escrever notas ABC</h3>
            <p>As letras A–G representam Lá–Sol. Maiúsculas indicam uma oitava média e minúsculas, a oitava acima. O número após a nota alonga sua duração; uma barra vertical marca o compasso.</p>
            <div className="lm-callout"><code>C D E F | G A B c | c2 B A G | E2 D2 C2 |</code><br />Leia: Dó–Ré–Mi–Fá | Sol–Lá–Si–Dó agudo | Dó longo–Si–Lá–Sol | Mi longo–Ré longo–Dó longo.</div>
            <p className="lm-footnote">A sintaxe ABC tem recursos adicionais para armaduras, acidentes, pausas, ligaduras e mais de uma voz. Este editor foi preparado para exercícios melódicos básicos.</p>
          </article>
        </div>
</Painel>
      <Painel id="liturgia-musical">
        <div className="lm-section-head">
          <div>
            <span className="lm-eyebrow">Formação litúrgica</span>
            <h2>Música a serviço da oração da Igreja</h2>
            <p className="lm-sub">A música não é um intervalo artístico dentro da liturgia: ela serve à ação celebrada e ao texto que a Igreja reza. A formação musical fica mais completa quando une técnica, escuta do rito e fidelidade ao repertório.</p>
          </div>
          <span className="lm-rule"></span>
        </div>
        <div className="lm-grid three">
          <article className="lm-card">
            <h3>Religiosa, sacra e litúrgica</h3>
            <p>Uma música pode ter tema religioso sem ser adequada a qualquer momento da Missa. A música sacra reúne formas musicais a serviço do culto; o canto litúrgico deve respeitar o texto e a função do rito.</p>
          </article>
          <article className="lm-card">
            <h3>Texto e momento ritual</h3>
            <p>Considere o que a celebração pede em cada momento. Nos textos fixos do Ordinário, siga o texto litúrgico aprovado; nos cantos próprios, escolha repertório coerente com a ação celebrada.</p>
          </article>
          <article className="lm-card">
            <h3>Assembleia e schola</h3>
            <p>O coro sustenta e enriquece o canto comum, sem transformar a celebração em apresentação. A escolha de partes para o coro e para a assembleia deve favorecer a participação de cada uma.</p>
          </article>
        </div>
        <div className="lm-grid two">
          <article className="lm-card">
            <h3>Antes de escolher um canto</h3>
            <ul className="lm-checklist">
              <li>O texto é fiel à função litúrgica daquele momento?</li>
              <li>A música favorece oração, unidade e participação?</li>
              <li>Os textos do Ordinário foram preservados integralmente?</li>
              <li>O arranjo sustenta a voz e não encobre a assembleia?</li>
              <li>A escolha respeita as orientações da Igreja local?</li>
            </ul>
          </article>
          <article className="lm-card">
            <h3>Instrumentos e estilo</h3>
            <p>O instrumento deve apoiar o canto e servir à celebração. A Constituição sobre a Sagrada Liturgia menciona o órgão de tubos com estima especial e admite outros instrumentos quando forem adequados ao uso sagrado e à edificação dos fiéis, segundo as normas e a autoridade competente.</p>
            <p className="lm-small">Na prática pastoral, consulte o Missal, os documentos da Igreja e as orientações da diocese.</p>
          </article>
        </div>
</Painel>
      <Painel id="formacao">
        <div className="lm-section-head">
          <div>
            <span className="lm-eyebrow">Formação de cantores e equipes</span>
            <h2>Ensinar música para que mais pessoas possam cantar</h2>
            <p className="lm-sub">Uma boa formação não começa cobrando leitura fluente. Ela constrói escuta, confiança e autonomia em passos pequenos, com metas possíveis para crianças, jovens e adultos iniciantes.</p>
          </div>
          <span className="lm-rule"></span>
        </div>
        <div className="lm-grid two">
          <article className="lm-card">
            <h3>Uma sequência simples de aprendizagem</h3>
            <ol className="lm-learning-plan">
              <li><strong>Ouvir:</strong> o formador apresenta a frase inteira, em tom confortável e sem pressa.</li>
              <li><strong>Imitar:</strong> o grupo repete trechos curtos, primeiro em vogal e depois com o texto.</li>
              <li><strong>Perceber:</strong> todos identificam se a melodia sobe, desce ou repete; marcam respirações e sílabas importantes.</li>
              <li><strong>Ler:</strong> relacionam o som à pauta, ao ritmo e às palavras — sem interromper o sentido musical.</li>
              <li><strong>Rezar e avaliar:</strong> cantam no contexto do rito e conversam sobre clareza, participação e conforto.</li>
            </ol>
          </article>
          <article className="lm-card">
            <h3>Roteiro de ensaio de 30 minutos</h3>
            <div className="lm-breath">
              <div className="lm-breath-step"><strong>3 min</strong>acolhida, objetivo e postura</div>
              <div className="lm-breath-step"><strong>5 min</strong>aquecimento leve em grupo</div>
              <div className="lm-breath-step"><strong>8 min</strong>aprender uma frase por imitação</div>
              <div className="lm-breath-step"><strong>8 min</strong>ler ritmo, texto e entradas</div>
              <div className="lm-breath-step"><strong>4 min</strong>cantar a peça completa</div>
              <div className="lm-breath-step"><strong>2 min</strong>recapitular e combinar prática</div>
            </div>
            <p className="lm-footnote">Ajuste a duração à idade, experiência e energia do grupo. Faça pausas e não transforme o ensaio em teste de extensão vocal.</p>
          </article>
        </div>
        <div className="lm-grid three">
          <article className="lm-card">
            <h3>Para quem está começando</h3>
            <p>Ensine uma coisa de cada vez. Demonstre antes de explicar; use frases curtas e repita sem constranger quem ainda está aprendendo. Deixe a pessoa escolher uma região confortável.</p>
          </article>
          <article className="lm-card">
            <h3>Para quem conduz</h3>
            <p>Dê a entrada com clareza, mantenha pulsação previsível e modele a respiração. Corrija primeiro o que ajuda todo o grupo — texto, ritmo ou nota de referência — em vez de apontar erros individuais em público.</p>
          </article>
          <article className="lm-card">
            <h3>Para avaliar o progresso</h3>
            <p>Observe se o grupo inicia junto, mantém a pulsação, pronuncia o texto e canta sem tensão. Registre uma meta por ensaio e reconheça avanços pequenos e concretos.</p>
          </article>
        </div>
        <div className="lm-callout"><strong>Prática pastoral:</strong> a equipe musical serve à oração da assembleia. Combine estudo técnico com escuta do texto litúrgico, compreensão do momento ritual e orientação do responsável pela música na comunidade.</div>
</Painel>
      <Painel id="voz">
        <div className="lm-section-head">
          <div>
            <span className="lm-eyebrow">Descoberta vocal · estudo por linha</span>
            <h2>Aprender e descobrir a voz</h2>
            <p className="lm-sub">Conhecer uma linha confortável ajuda a estudar um canto com mais segurança. A classificação vocal é feita considerando tessitura, timbre, passagens e conforto — não apenas a nota mais grave ou mais aguda que se consegue alcançar.</p>
          </div>
          <span className="lm-rule"></span>
        </div>
        <div className="lm-grid two">
          <article className="lm-card">
            <h3>Registre uma extensão confortável</h3>
            <p>Ative o afinador vocal primeiro. Cante uma nota confortável no limite grave e depois no limite agudo, sempre sem esforço. Marque cada nota detectada aqui.</p>
            <ExtensaoVocal />
            
          </article>
          <article className="lm-card">
            <h3>Escolha uma linha para estudar</h3>
            <p>Use esta seleção para organizar sua prática. A divisão em naipes varia conforme a obra e a edição.</p><LinhaDeEstudo />
            
            <p className="lm-small">O nome do naipe não substitui uma avaliação individual. Regente ou professor pode ajudar a escolher a tonalidade e a linha adequadas.</p>
          </article>
        </div>
        <div className="lm-card">
          <h3>Como praticar sua voz</h3>
          <ol className="lm-steps">
            <li>Ouça uma vez a melodia ou a linha escolhida antes de cantar.</li>
            <li>Marque a pulsação e leia o texto em voz alta.</li>
            <li>Cante trechos curtos em andamento lento; faça pausas para respirar.</li>
            <li>Depois de firmar sua linha, experimente cantar junto com o arranjo completo.</li>
          </ol>
          <a className="lm-btn" href="https://hinariocatolico.com.br/vozes.html" target="_blank" rel="noopener">Abrir repertório Aprenda sua voz ↗</a>
          <p className="lm-external-note">Partituras, gravações e direitos permanecem na plataforma de origem. O Liturgia.br indica os materiais, sem copiar ou hospedar as faixas.</p>
        </div>
</Painel>
      <Painel id="transcritor">
        <div className="lm-section-head">
          <div>
            <span className="lm-eyebrow">Reconhecimento óptico de partituras</span>
            <h2>Transcritor de partitura · PDF ou imagem</h2>
            <p className="lm-sub">O scanner incorporado permite selecionar PDF ou imagem, reconhecer a notação e abrir o resultado editável e reproduzível no próprio ambiente do serviço.</p>
          </div>
          <span className="lm-rule"></span>
        </div>
        <div className="lm-tool">
          <div className="lm-tool-head">
            <span className="lm-tag">Ferramenta externa incorporada</span>
            <h3>Digitalizar uma partitura</h3>
          </div>
          <Transcritor />
        </div>
</Painel>
      <Painel id="fontes">
        <aside className="lm-card">
          <p className="lm-eyebrow">Para continuar</p>
          <h2>Música, estudo e serviço</h2>
          <p>Use estas ferramentas como apoio de formação. Para repertório litúrgico, confirme sempre os textos, as edições musicais e as orientações pastorais da sua comunidade.</p>
          <Link className="lm-btn" href="/">Voltar à página inicial do Liturgia.br</Link>
        </aside>
        <div className="lm-card">
          <h3>Cantos para aprender sua voz</h3>
          <p>Estas partituras e gravações permanecem no acervo original. Abra a obra na plataforma de origem para escolher a linha e ouvir o material disponível.</p>
          <div className="lm-grid three"><a className="lm-btn alt" href="https://hinariocatolico.com.br/vozes.html?c=en-a-vos-meu-deus-i-domingo-do-advento" target="_blank" rel="noopener">A vós, meu Deus ↗</a><a className="lm-btn alt" href="https://hinariocatolico.com.br/vozes.html?c=en-o-povo-eleito-ii-domingo-do-advento" target="_blank" rel="noopener">Ó povo eleito ↗</a><a className="lm-btn alt" href="https://hinariocatolico.com.br/vozes.html?c=en-batizado-jesus-no-jordao-batismo-do-senhor" target="_blank" rel="noopener">Batizado Jesus no Jordão ↗</a></div>
          <p className="lm-external-note">Créditos, partituras e gravações pertencem ao Hinário Católico; esses links abrem as páginas originais. Nenhum áudio ou partitura desse catálogo foi copiado para o Liturgia.br.</p>
        </div>
        <footer className="lm-refs"><strong>Fontes e ferramentas</strong><br /><a href="https://www.vatican.va/archive/hist_councils/ii_vatican_council/documents/vat-ii_const_19631204_sacrosanctum-concilium_en.html" target="_blank" rel="noopener">Concílio Vaticano II · Sacrosanctum Concilium, capítulo VI, especialmente nn. 112–121</a> · <a href="https://docs.abcjs.net/" target="_blank" rel="noopener">Documentação do abcjs</a> · <a href="https://hinariocatolico.com.br/indice-biblico.html" target="_blank" rel="noopener">Referência de navegação e ferramentas: Hinário Católico</a>. A página e os exercícios interativos acima são conteúdo original do Liturgia.br.</footer>
</Painel>
    </>
  );
}
