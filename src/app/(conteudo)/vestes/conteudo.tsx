import { Indice } from "@/components/editorial/Indice";

// Conteúdo convertido de liturgia-br.blogspot.com/p/vestes.html
// (scripts/migracao/html-para-tsx.mjs) e revisado manualmente.
export default function Conteudo() {
  return (
    <>
      <Indice grupos={[{"titulo":"Introdução","itens":[{"href":"#sentido","rotulo":"O Sentido Sagrado"},{"href":"#cores","rotulo":"As Cores Litúrgicas"}]},{"titulo":"Vestes Interiores","itens":[{"href":"#amito","rotulo":"1. Amito (Capacete)"},{"href":"#alva","rotulo":"2. Alva (Pureza)"},{"href":"#cingulo","rotulo":"3. Cíngulo (Castidade)"}]},{"titulo":"Insígnias & Extras","itens":[{"href":"#estola","rotulo":"4. Estola (Autoridade)"},{"href":"#manipulo","rotulo":"O Manípulo (Trad.)"}]},{"titulo":"Vestes Exteriores","itens":[{"href":"#casula","rotulo":"5. Casula (Caridade)"},{"href":"#dalmatica","rotulo":"Dalmática (Diácono)"},{"href":"#pluvial","rotulo":"Pluvial (Capa)"},{"href":"#veu","rotulo":"Véu Umeral"}]},{"titulo":"Hábito Coral","itens":[{"href":"#batina","rotulo":"Batina & Sobrepeliz"}]}]} />
      <div className="ed-corpo">
        <header className="ed-abertura">
          <h1>Vestes e Paramentos</h1>
          <div className="ed-latim">Sacerdos in Aeternum</div>
          <p>O TRATADO DAS VESTES LITÚRGICAS</p>
        </header>
        <section id="sentido">
          <h2>I. A Teologia da Paramentação</h2>
          <p>Ao entrar na sacristia, o sacerdote inicia uma transformação espiritual e visível. Ele deixa de lado o homem velho, com sua identidade profana e pessoal, para revestir-se do “Homem Novo”, que é o próprio Cristo. As vestes sagradas não são “uniformes de trabalho” ou adornos estéticos vazios, mas <strong>sacramentais</strong>.</p>
          <p>A paramentação esconde a humanidade falha do padre (suas roupas civis desaparecem) para que, no altar, os fiéis não vejam o “Padre João” ou o “Padre Pedro”, mas vejam <em>Alter Christus</em> (um outro Cristo) agindo <em>in persona Christi capitis</em> (na pessoa de Cristo Cabeça).</p>
          <div className="nota-historica"><strong>Nota Histórica:</strong> A maioria das vestes litúrgicas deriva das roupas civis usadas no Império Romano Greco-Romano (séc. I a IV). Enquanto a moda secular mudou com as invasões bárbaras (que trouxeram calças e túnicas curtas), a Igreja “congelou” o vestuário antigo no presbitério, sacralizando-o com o passar dos séculos.</div>
        </section>
        <section id="cores">
          <h2>II. As Cores Litúrgicas</h2>
          <p>A Igreja, como sábia pedagoga, utiliza as cores para expressar visualmente o caráter dos mistérios da fé celebrados, guiando a alma do fiel desde a penitência até a glória da ressurreição.</p>
          <div className="grid-cores">
            <div className="card-cor">
              <div className="amostra-cor" style={{"background":"var(--lit-branco)"}}></div>
              <h3 className="nome-cor">Branco ou Dourado</h3>
              <div className="desc-cor">Páscoa, Natal, Festas do Senhor, Virgem Maria e Santos não-mártires. Simboliza a luz, glória, alegria e pureza.</div>
            </div>
            <div className="card-cor">
              <div className="amostra-cor" style={{"background":"var(--lit-vermelho)"}}></div>
              <h3 className="nome-cor">Vermelho</h3>
              <div className="desc-cor">Domingo de Ramos, Sexta-feira Santa, Pentecostes e Festas de Mártires. Simboliza o fogo do Espírito e o sangue derramado.</div>
            </div>
            <div className="card-cor">
              <div className="amostra-cor" style={{"background":"var(--lit-verde)"}}></div>
              <h3 className="nome-cor">Verde</h3>
              <div className="desc-cor">Tempo Comum. Simboliza a esperança, o crescimento da Igreja e a peregrinação cotidiana rumo ao Céu.</div>
            </div>
            <div className="card-cor">
              <div className="amostra-cor" style={{"background":"var(--lit-roxo)"}}></div>
              <h3 className="nome-cor">Roxo / Violáceo</h3>
              <div className="desc-cor">Advento, Quaresma e Ofício dos Defuntos. Simboliza a penitência, a espera e a purificação.</div>
            </div>
            <div className="card-cor">
              <div className="amostra-cor" style={{"background":"var(--lit-rosa)"}}></div>
              <h3 className="nome-cor">Rosa (Opcional)</h3>
              <div className="desc-cor">Domingos <em>Gaudete</em> (Advento) e <em>Laetare</em> (Quaresma). Uma breve interrupção de alegria no meio da penitência.</div>
            </div>
            <div className="card-cor">
              <div className="amostra-cor" style={{"background":"var(--lit-preto)"}}></div>
              <h3 className="nome-cor">Preto (Opcional)</h3>
              <div className="desc-cor">Missas de Requiem (Finados e Exéquias). Simboliza o luto profundo e a morte. (Substituído frequentemente pelo roxo hoje).</div>
            </div>
          </div>
          <p>* O <strong>Azul</strong> é um privilégio papal concedido apenas a alguns países (como Espanha, Portugal e Brasil) para a Solenidade da Imaculada Conceição.</p>
        </section>
        <section>
          <h2>III. O Rito de Paramentação</h2>
          <p>Abaixo segue a ordem cronológica e correta da vestição do celebrante antes da Santa Missa, do interior para o exterior. Cada veste possui uma oração própria.</p>
          <div className="veste-container" id="amito">
            <div className="veste-header"><h3 className="veste-nome">1. O Amito</h3> <span className="veste-latim">Amictus</span></div>
            <div className="veste-body">
              <div>
                <p>Um retângulo de linho branco colocado primeiro sobre a cabeça e depois baixado sobre os ombros e pescoço, amarrado com fitas.</p>
                <p><strong>Função Prática:</strong> Cobrir o colarinho clerical ou a roupa civil, além de absorver o suor do pescoço para proteger as ricas vestes exteriores.</p>
                <p><strong>Simbolismo:</strong> É o “Capacete da Salvação” (Ef 6,17). Protege a mente do sacerdote contra pensamentos profanos, distrações e ataques do demônio durante o Sacrifício. Recorda também o pano com o qual vendaram os olhos de Cristo na Paixão.</p>
                <div className="oracao-box"><span className="oracao-titulo">Oratio ad Amictum</span> <em>Impone, Domine, capiti meo galeam salutis, ad expugnandos diabolicos incursus.</em><br /><br /> Colocai, Senhor, sobre a minha cabeça o capacete da salvação, para repelir os ataques diabólicos.</div>
              </div>
              <div className="simbolo-visual">
                <img src="https://apostoladoliturgico.com.br/wp-content/uploads/2022/09/Amito-Bordado-Cruz-4.jpg" alt="O Amito Litúrgico" loading="lazy" decoding="async" referrerPolicy="no-referrer" />
                <div className="legenda-imagem">O Amito de linho com a cruz central e as fitas.</div>
              </div>
            </div>
          </div>
          <div className="veste-container" id="alva">
            <div className="veste-header"><h3 className="veste-nome">2. A Alva (Túnica)</h3> <span className="veste-latim">Alba</span></div>
            <div className="veste-body">
              <div>
                <p>Veste longa e ampla de tecido branco que desce do pescoço até os tornozelos, cobrindo todo o corpo do ministro. É a veste básica para todos os ministros do altar (padres, diáconos e acólitos).</p>
                <p><strong>Simbolismo:</strong> Simboliza a pureza da alma lavada pelo Batismo e a inocência necessária para aproximar-se do Altar de Deus. Historicamente, recorda a veste branca com que Herodes vestiu Cristo para ridicularizá-lo e tratá-lo como louco (Lc 23,11).</p>
                <div className="oracao-box"><span className="oracao-titulo">Oratio ad Albam</span> <em>Dealba me, Domine, et munda cor meum; ut, in sanguine Agni dealbatus, gaudiis perfruar sempiternis.</em><br /><br /> Purificai-me, Senhor, e limpai o meu coração, para que, lavado no Sangue do Cordeiro, eu goze das alegrias eternas.</div>
              </div>
              <div className="simbolo-visual">
                <img src="https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSFEqHBOZoIrZ-IqaSVoxzUW8EcJ8GGm650dg&s" alt="A Alva" loading="lazy" decoding="async" referrerPolicy="no-referrer" />
                <div className="legenda-imagem">Alva branca, frequentemente ornada com rendas na barra (roquete).</div>
              </div>
            </div>
          </div>
          <div className="veste-container" id="cingulo">
            <div className="veste-header"><h3 className="veste-nome">3. O Cíngulo</h3> <span className="veste-latim">Cingulum</span></div>
            <div className="veste-body">
              <div>
                <p>Um cordão longo, geralmente branco ou na cor litúrgica do dia, com borlas nas pontas, utilizado para ajustar a alva à cintura do sacerdote, evitando que ela arraste no chão.</p>
                <p><strong>Simbolismo:</strong> Bíblicamente, “cingir os rins” significa preparar-se para o trabalho árduo ou para uma viagem. Espiritualmente, o cíngulo amarra e mortifica os “rins” (sede bíblica das paixões e da luxúria), simbolizando a castidade, a continência e o domínio sobre os desejos carnais. Recorda também as cordas com as quais Cristo foi açoitado.</p>
                <div className="oracao-box"><span className="oracao-titulo">Oratio ad Cingulum</span> <em>Praecinge me, Domine, cingulo puritatis, et exstingue in lumbis meis humorem libidinis; ut maneat in me virtus continentiae et castitatis.</em><br /><br /> Cingi-me, Senhor, com o cíngulo da pureza e extingui nos meus rins o ardor da concupiscência, para que permaneça em mim a virtude da continência e da castidade.</div>
              </div>
              <div className="simbolo-visual">
                <img src="https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSI-hlKThyaNFNZS0Qyvf0dYjlY3ihXo40uRw&s" alt="O Cíngulo" loading="lazy" decoding="async" referrerPolicy="no-referrer" />
                <div className="legenda-imagem">O cíngulo com suas borlas nas extremidades.</div>
              </div>
            </div>
          </div>
          <div className="veste-container" id="manipulo">
            <div className="veste-header"><h3 className="veste-nome">O Manípulo (Forma Extraordinária)</h3> <span className="veste-latim">Manipulus</span></div>
            <div className="veste-body">
              <div>
                <p>Uma faixa de tecido na cor litúrgica, pendurada no antebraço esquerdo do celebrante, subdiácono e diácono. No Rito Romano Ordinário (Pós-Vaticano II) seu uso tornou-se opcional e caiu em desuso, mas é estritamente obrigatório no Rito Tridentino.</p>
                <p><strong>Simbolismo:</strong> Originalmente, era um lenço de linho (*mappula*) que os cônsules romanos usavam para enxugar o suor do rosto. Na liturgia, passou a simbolizar o trabalho árduo, o suor, as lágrimas e as dores suportadas pelo sacerdote na vinha do Senhor, na esperança da colheita eterna. Recorda as cordas que ataram as mãos de Cristo.</p>
                <div className="oracao-box"><span className="oracao-titulo">Oratio ad Manipulum</span> <em>Merear, Domine, portare manipulum fletus et doloris; ut cum exsultatione recipiam mercedem laboris.</em><br /><br /> Mereça eu, Senhor, trazer o manípulo de lágrimas e de dor, para que com alegria receba o prêmio do meu trabalho.</div>
              </div>
              <div className="simbolo-visual">
                <img src="https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQLZyCyenf0G3bzJAUAuukcFOtiVA_39GgkhQ&s" alt="O manípulo" loading="lazy" decoding="async" referrerPolicy="no-referrer" />
                <div className="legenda-imagem">O manípulo, usado no braço esquerdo.</div>
              </div>
            </div>
          </div>
          <div className="veste-container" id="estola">
            <div className="veste-header"><h3 className="veste-nome">4. A Estola</h3> <span className="veste-latim">Stola</span></div>
            <div className="veste-body">
              <div>
                <p>A insígnia máxima da <strong>Ordem Sacra</strong>. Uma longa faixa de tecido na cor litúrgica, colocada sobre o pescoço. Nenhum ato sacramental (Missa, Confissão, Unção, Batismo) pode ser realizado sem a estola.</p>
                <p><strong>Uso por Grau:</strong></p>
                <ul>
                  <li><strong>Diácono:</strong> Usa atravessada (do ombro esquerdo descendo para o lado direito), pois não possui a plenitude do sacerdócio.</li>
                  <li><strong>Padre:</strong> Usa em torno do pescoço. No rito antigo, os padres cruzam a estola sobre o peito e a prendem com o cíngulo, simbolizando a cruz que devem carregar.</li>
                  <li><strong>Bispo:</strong> Sempre usa pendente reta, pois como sumo sacerdote, não cruza a estola.</li>
                </ul>
                <p><strong>Simbolismo:</strong> Simboliza o jugo de Cristo (“Meu jugo é suave”, Mt 11,30) e a autoridade espiritual. É também a “veste da imortalidade”, a graça santificante perdida por Adão e Eva e restaurada por Cristo.</p>
                <div className="oracao-box"><span className="oracao-titulo">Oratio ad Stolam</span> <em>Redde mihi, Domine, stolam immortalitatis, quam perdidi in praevaricatione primi parentis...</em><br /><br /> Restitui-me, Senhor, a estola da imortalidade, que perdi na prevaricação do primeiro pai; e, embora me aproxime indigno dos Vossos sagrados mistérios, possa contudo merecer a alegria eterna.</div>
              </div>
              <div className="simbolo-visual">
                <img src="https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQXEeHufOyO_bLVM9r_LpMyLAQZ_9uqWhDlLw&s" alt="Estola" loading="lazy" decoding="async" referrerPolicy="no-referrer" />
                <div className="legenda-imagem">Estola sacerdotal, com a cruz central beijada pelo padre ao vesti-la.</div>
              </div>
            </div>
          </div>
          <div className="veste-container" id="casula">
            <div className="veste-header"><h3 className="veste-nome">5. A Casula</h3> <span className="veste-latim">Casula / Planeta</span></div>
            <div className="veste-body">
              <div>
                <p>A veste suprema do Sacerdote celebrante da Missa. Colocada sobre todas as outras (do latim *casula*, pequena casa/tenda).</p>
                <p><strong>Evolução:</strong> Nos primeiros séculos, era um manto circular amplo (Casula Gótica ou Cônica). Na Idade Média, para facilitar o movimento dos braços ao elevar a Hóstia, as laterais foram cortadas, criando a “Casula Romana” (formato de violão). Após o Vaticano II, retornou-se ao formato gótico mais amplo.</p>
                <p><strong>Simbolismo:</strong> Representa a <strong>Caridade</strong>, que é “o vínculo da perfeição” e deve cobrir tudo (Col 3,14). Por não ter mangas separadas, lembra ao padre que ele não tem “braços próprios” para agir, mas age na Pessoa de Cristo. Recorda a túnica inconsútil (sem costura) de Jesus, sorteada pelos soldados na cruz.</p>
                <div className="oracao-box"><span className="oracao-titulo">Oratio ad Casulam</span> <em>Domine, qui dixisti: Iugum meum suave est et onus meum leve: fac, ut istud portare sic valeam, quod consequar tuam gratiam. Amen.</em><br /><br /> Senhor, que dissestes: O meu jugo é suave e o meu fardo é leve: fazei que eu o possa levar de modo a alcançar a vossa graça. Amém.</div>
              </div>
              <div className="simbolo-visual">
                <img src="https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSimFjgwmOpFs4SlaVxBTUro21b84CLMwlGrg&s" alt="Casula" loading="lazy" decoding="async" referrerPolicy="no-referrer" />
                <div className="legenda-imagem">Casula (geralmente ornamentada com a Cruz nas costas).</div>
              </div>
            </div>
          </div>
        </section>
        <section>
          <h2>IV. Vestes Auxiliares e Diaconais</h2>
          <div>
            <div className="veste-container" id="dalmatica">
              <div className="veste-header"><h3 className="veste-nome">Dalmática</h3></div>
              <div className="veste-body">
                <p>A veste exterior própria do <strong>Diácono</strong>. Diferencia-se da casula por possuir mangas (largas e curtas) e costuras laterais (às vezes abertas).</p>
                <img src="https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTppqHKskqVJX6mipQDjwaTktcAf6t_WPnulg&s" alt="Dalmática" loading="lazy" decoding="async" referrerPolicy="no-referrer" />
                <p><strong>Simbolismo:</strong> As mangas simbolizam que o diácono tem os braços livres para o serviço prático (a *diakonia*, o serviço da mesa e dos pobres). A dalmática é chamada a “veste da alegria e da justiça”.</p>
              </div>
            </div>
            <div className="veste-container" id="pluvial">
              <div className="veste-header"><h3 className="veste-nome">Pluvial (Capa de Asperges)</h3></div>
              <div className="veste-body">
                <p>Uma longa capa redonda, aberta na frente e presa ao peito por um fecho (o *racional* ou *morse*). Originalmente era usada para proteger da chuva (*pluvia*) nas procissões.</p>
                <img src="https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSHJWGVFfkQeCN9dN9u8KH3f0B-U1LhywOTiA&s" alt="Pluvial" loading="lazy" decoding="async" referrerPolicy="no-referrer" />
                <p><strong>Uso:</strong> <strong>Não é usada para celebrar a Missa</strong>. É usada em Procissões (Corpus Christi), Bênçãos do Santíssimo Sacramento, Asperges e Ofício Divino solene. Simboliza a dignidade régia da Igreja.</p>
              </div>
            </div>
            <div className="veste-container" id="veu">
              <div className="veste-header"><h3 className="veste-nome">Véu Umeral</h3></div>
              <div className="veste-body">
                <p>Um xale longo e retangular, ornamentado, colocado sobre os ombros (*úmeros*) do sacerdote ou diácono. Possui pequenos bolsos internos para colocar as mãos.</p>
                <img src="https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQOBTynRgw9XIewyQfjS-8o7cvCr6aXdj8z0A&s" alt="Véu" loading="lazy" decoding="async" referrerPolicy="no-referrer" />
                <p><strong>Uso:</strong> Usado exclusivamente para pegar a Custódia (Ostensório) ou a Âmbula com o Santíssimo Sacramento. Indica profunda reverência: as mãos humanas nuas não tocam diretamente a morada do Rei dos Reis.</p>
              </div>
            </div>
          </div>
        </section>
        <section>
          <h2>V. O Hábito Coral (Clérigos e Bispos)</h2>
          <p>Fora da celebração da Missa (na administração de sacramentos rápidos, assistência em coro ou vida diária), os clérigos usam outras vestes de fundação.</p>
          <div className="veste-container" id="batina">
            <div className="veste-body">
              <h3>Batina (Talar) e Sobrepeliz</h3>
              <p>A <strong>Batina</strong> é a veste preta com 33 botões (os anos de Cristo) que cobre todo o corpo do padre. Lembra ao sacerdote sua morte para o mundo. O Papa usa branca; os Bispos, violácea; e os Cardeais, escarlate (vermelha).</p>
              <img src="https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTlqoIrlzYrxRfJzsOUuKVLXZDXQ-VdD66umQ&s" alt="Batina" loading="lazy" decoding="async" referrerPolicy="no-referrer" />
              <p>Para administrar sacramentos fora da Missa, coloca-se a <strong>Sobrepeliz</strong>: uma túnica branca de mangas largas que vai até os joelhos, vestida <em>sobre as peles</em> (originalmente, roupas de frio na Europa), encimada pela Estola. <img src="https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSV1lSbmjMD9oPO7MTQ6lKv3hauxfVXobZINw&s" alt="Sobrepeliz" loading="lazy" decoding="async" referrerPolicy="no-referrer" /></p>
              <h3>Insígnias Episcopais (O Bispo)</h3>
              <p>O Bispo, possuindo a plenitude do Sacerdócio, adiciona símbolos ao celebrar a Missa Pontifical:</p>
              <ul>
                <li><strong>Mitra:</strong> O “chapéu” litúrgico alto e pontudo. Símbolo do esplendor da santidade e do “capacete da defesa” da fé. (Possui duas faixas pendentes atrás, as ínfulas).</li>
                <li><strong>Báculo:</strong> O cajado de pastor. Símbolo do cuidado com as ovelhas (guiar, puxar e defender). A parte curva aponta para o povo (jurisdição).</li>
                <li><strong>Solidéu:</strong> O pequeno barrete de seda no topo da cabeça. Só é retirado diante do Santíssimo Sacramento (<em>Soli Deo tollitur</em> - “Só a Deus é tirado”).</li>
                <li><strong>Anel Episcopal:</strong> Símbolo da fidelidade e do “casamento” do Bispo com a sua Diocese (Igreja local).</li>
                <li><strong>Cruz Peitoral:</strong> Cruz usada sobre o peito, próxima ao coração.</li>
              </ul>
            </div>
          </div>
        </section>
      </div>
    </>
  );
}
