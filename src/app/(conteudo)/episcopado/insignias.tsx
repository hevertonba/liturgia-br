// Gerado por scripts/migracao/episcopado.mjs a partir do script da página do Blogger.
import { GrupoAbas, ListaAbas, PainelAba } from "@/components/editorial/Abas";

const ABAS = [{"id":"mitra","rotulo":"Mitra"},{"id":"baculo","rotulo":"Báculo"},{"id":"anel","rotulo":"Anel Episcopal"},{"id":"cruz","rotulo":"Cruz Peitoral"},{"id":"solideu","rotulo":"Solidéu"},{"id":"palio","rotulo":"Pálio"}];

export function Insignias() {
  return (
    <GrupoAbas inicial="mitra" ids={["mitra","baculo","anel","cruz","solideu","palio"]} className="insignias">
      <ListaAbas abas={ABAS} rotulo="Insígnias episcopais" />
      <PainelAba id="mitra" className="insignia">
        <figure className="insignia__figura">
          <img src="https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcS40FifPusvuzNXfqHVeN6AKqyZyeszI8hrEQ&s" alt="A Mitra" loading="lazy" decoding="async" referrerPolicy="no-referrer" />
        </figure>
        <div className="insignia__texto">
          <h3 className="insignia__titulo">A Mitra</h3>
          <p className="insignia__latim" lang="la">Mitra</p>
          <p><strong>Definição e natureza.</strong> É a cobertura de cabeça litúrgica por excelência dos bispos (e de alguns abades). É formada por duas pontas rígidas (cornos) na parte superior e duas faixas de tecido (ínfulas) que caem sobre as costas do prelado. Existem três categorias litúrgicas de Mitra: a <strong>Mitra Preciosa</strong> (ornamentada com pedrarias e bordados em ouro, usada em festas solenes), a <strong>Mitra Aurifrigiata</strong> (de tecido dourado sem pedras, usada em tempos menos solenes ou ao concelebrar) e a <strong>Mitra Simples</strong> (de linho ou seda branca, usada em funerais, na Sexta-Feira Santa e na presença do Papa).</p>
          <div className="insignia__simbolo">
            <p className="insignia__rotulo">Simbolismo teológico</p>
            <p>As duas pontas superiores simbolizam os dois testamentos (Antigo e Novo), cujo profundo conhecimento o Bispo deve possuir para ensinar o rebanho com as Sagradas Escrituras. A oração de imposição da Mitra a descreve como o ‘capacete da salvação’ para que o Bispo se defenda contra os ataques do ‘inimigo antigo’ com a força da Palavra de Deus.</p>
          </div>
          <div className="insignia__uso">
            <p className="insignia__rotulo">Rubricas de uso</p>
            <p>A Mitra só é usada <strong>dentro</strong> de celebrações litúrgicas. O bispo a usa na procissão de entrada, ao fazer a homilia (sentado ou em pé), ao dar a bênção solene, ao conferir sacramentos (como Crisma e Ordem) e sempre que estiver caminhando liturgicamente. É retirada durante a oração eucarística e a leitura do Evangelho.</p>
          </div>
        </div>
      </PainelAba>
      <PainelAba id="baculo" className="insignia">
        <figure className="insignia__figura">
          <img src="https://images.tcdn.com.br/img/img_prod/666632/baculo_3705_cordeiro_com_bandeira_1001859_1_d00069a8bfe7d824fefdf8d0316f25d4_20241009132854.jpg" alt="O Báculo Pastoral" loading="lazy" decoding="async" referrerPolicy="no-referrer" />
        </figure>
        <div className="insignia__texto">
          <h3 className="insignia__titulo">O Báculo Pastoral</h3>
          <p className="insignia__latim" lang="la">Baculus Pastoralis</p>
          <p><strong>Definição e natureza.</strong> Um cajado longo, geralmente de metal (ouro, prata, bronze) ou madeira nobre, cuja extremidade superior é recurvada em formato de caracol, e a extremidade inferior possui uma ponta (esporão). É o símbolo máximo de jurisdição.</p>
          <div className="insignia__simbolo">
            <p className="insignia__rotulo">Simbolismo teológico</p>
            <p>Simboliza diretamente a figura de Cristo, o <strong>Bom Pastor</strong>. O simbolismo antigo resume o Báculo em três funções (segundo Santo Tomás): a extremidade curva serve para <em>atrair as ovelhas desviadas</em>; a haste reta e forte serve para <em>sustentar os fracos e guiar os fortes</em>; a ponta inferior afiada serve para <em>estimular os preguiçosos e afastar os lobos hereges</em> do rebanho.</p>
          </div>
          <div className="insignia__uso">
            <p className="insignia__rotulo">Rubricas de uso</p>
            <p>O bispo carrega o báculo na mão <strong>esquerda</strong>, deixando a direita livre para abençoar o povo. A parte curva (caracol) deve estar sempre apontada <strong>para a frente</strong> (para as ovelhas, indicando jurisdição sobre elas). O Papa não usa báculo curvo, mas sim uma Férula (um cajado terminado em cruz), indicando seu poder ilimitado.</p>
          </div>
        </div>
      </PainelAba>
      <PainelAba id="anel" className="insignia">
        <figure className="insignia__figura">
          <img src="https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcR4dIpE90zfHNMgOMFkZuDW_tiWsD6ZhgA7bw&s" alt="O Anel Episcopal" loading="lazy" decoding="async" referrerPolicy="no-referrer" />
        </figure>
        <div className="insignia__texto">
          <h3 className="insignia__titulo">O Anel Episcopal</h3>
          <p className="insignia__latim" lang="la">Annulus Episcopalis</p>
          <p><strong>Definição e natureza.</strong> Um anel proeminente usado pelo Bispo no dedo anelar da mão direita. Antigamente, era comum que fosse feito de ouro contendo uma pedra preciosa (como a ametista, símbolo de sobriedade e cura) ou o brasão do Bispo para ser usado como sinete para selar documentos oficiais da Diocese com cera.</p>
          <div className="insignia__simbolo">
            <p className="insignia__rotulo">Simbolismo teológico</p>
            <p>O anel é, essencialmente, o símbolo da <strong>fidelidade</strong>. Ele representa o casamento espiritual indissolúvel do Bispo com a Santa Igreja Católica, e de modo específico, com a sua Igreja Particular (Diocese). Ele sela a promessa de proteger a ‘Esposa de Cristo’ em pureza e fé inviolável.</p>
          </div>
          <div className="insignia__uso">
            <p className="insignia__rotulo">Rubricas de uso</p>
            <p>Diferente da Mitra e do Báculo, o Anel é usado <strong>sempre</strong>, tanto dentro quanto fora da liturgia. É costume secular entre os fiéis ajoelhar-se ou fazer uma profunda reverência para beijar o anel do Bispo, em sinal de respeito e submissão à autoridade de Cristo que o prelado carrega.</p>
          </div>
        </div>
      </PainelAba>
      <PainelAba id="cruz" className="insignia">
        <figure className="insignia__figura">
          <img src="https://images.tcdn.com.br/img/img_prod/280297/cruz_peitoral_prata_f7pn_4507_1_20220621175218.jpg" alt="A Cruz Peitoral" loading="lazy" decoding="async" referrerPolicy="no-referrer" />
        </figure>
        <div className="insignia__texto">
          <h3 className="insignia__titulo">A Cruz Peitoral</h3>
          <p className="insignia__latim" lang="la">Crux Pectoralis</p>
          <p><strong>Definição e natureza.</strong> Uma cruz (não um crucifixo necessariamente, pois pode não ter o corpo de Cristo) de tamanho médio, suspensa por uma corrente ou por um cordão eclesiástico. Originalmente, as cruzes peitorais funcionavam como relicários, contendo fragmentos do Lenho da Cruz (Vera Cruz) ou relíquias de mártires.</p>
          <div className="insignia__simbolo">
            <p className="insignia__rotulo">Simbolismo teológico</p>
            <p>Não se trata de uma peça de joalheria ou adorno estético, mas de uma profissão de fé e coragem. Usar a cruz sobre o peito (próximo ao coração) indica que o Bispo abraça a Paixão do Senhor e glorifica a Cruz de Cristo, estando disposto a sofrer e dar a vida pelo seu rebanho.</p>
          </div>
          <div className="insignia__uso">
            <p className="insignia__rotulo">Rubricas de uso</p>
            <p>Quando o Bispo está de hábito coral (Batina violeta), a Cruz é sustentada por um cordão de seda entrelaçado de verde e dourado (para Bispos e Arcebispos) ou vermelho e dourado (para Cardeais). Durante a Santa Missa, a Cruz Peitoral fica <strong>por baixo</strong> da casula e do pálio, embora a prática moderna de deixá-la por fora tenha se popularizado (mesmo não sendo a recomendação cerimonial rigorosa).</p>
          </div>
        </div>
      </PainelAba>
      <PainelAba id="solideu" className="insignia">
        <figure className="insignia__figura">
          <img src="https://dw0jruhdg6fis.cloudfront.net/producao/3972156/G/solidu.jpg" alt="O Solidéu" loading="lazy" decoding="async" referrerPolicy="no-referrer" />
        </figure>
        <div className="insignia__texto">
          <h3 className="insignia__titulo">O Solidéu</h3>
          <p className="insignia__latim" lang="la">Soli Deo / Zucchetto</p>
          <p><strong>Definição e natureza.</strong> Um pequeno barrete hemisférico feito de seda ou tecido fino, composto por oito gomos costurados, que cobre o vértice (o topo) da cabeça do prelado. A cor do Solidéu indica a hierarquia de quem o veste: <strong>Branco</strong> para o Papa, <strong>Vermelho</strong> para os Cardeais, e <strong>Violáceo (Amaranto)</strong> para Bispos e Arcebispos. Padres e Abades usam preto (embora raro hoje em dia).</p>
          <div className="insignia__simbolo">
            <p className="insignia__rotulo">Simbolismo teológico</p>
            <p>O nome vem da expressão latina <em>Soli Deo tollitur</em>, que significa ‘Tira-se somente a Deus’. Historicamente, protegia a cabeça tonsurada (raspada) do frio. Simbolicamente, representa o respeito reverencial constante e a submissão hierárquica.</p>
          </div>
          <div className="insignia__uso">
            <p className="insignia__rotulo">Rubricas de uso</p>
            <p>É usado tanto em trajes civis/corais quanto sob a Mitra na Liturgia. A regra litúrgica mais estrita do Solidéu é a sua retirada: O Bispo deve <strong>tirar o Solidéu</strong> no início do Prefácio da Missa, antes de invocar o Espírito Santo, e só volta a cobrir a cabeça após a purificação dos vasos sagrados. Ele só tira a cobertura da cabeça diante de Deus (o Santíssimo Sacramento).</p>
          </div>
        </div>
      </PainelAba>
      <PainelAba id="palio" className="insignia">
        <figure className="insignia__figura">
          <img src="https://www.arquidiocesedesantarem.org.br/imagens/upload/palio-arquie_27-10-2021-16-00-52.jpg" alt="O Pálio Arquiepiscopal" loading="lazy" decoding="async" referrerPolicy="no-referrer" />
        </figure>
        <div className="insignia__texto">
          <h3 className="insignia__titulo">O Pálio Arquiepiscopal</h3>
          <p className="insignia__latim" lang="la">Pallium</p>
          <p><strong>Definição e natureza.</strong> Uma faixa estreita de tecido circular, tecida exclusivamente com a lã branca de dois cordeiros abençoados pelo Papa no dia de Santa Inês (21 de Janeiro). O Pálio repousa sobre os ombros, possuindo duas pontas curtas (uma caindo no peito, outra nas costas), sendo decorado com seis cruzes de seda preta. É cravado com três alfinetes preciosos.</p>
          <div className="insignia__simbolo">
            <p className="insignia__rotulo">Simbolismo teológico</p>
            <p>É um símbolo de jurisdição fortíssimo. Em primeiro lugar, simboliza o jugo de Cristo. Em segundo, a lã representa a ovelha perdida, doente e fraca que o Bom Pastor coloca sobre os Seus próprios ombros para salvar. Por fim, como o Pálio é entregue pelo Papa, ele é o símbolo máximo do vínculo de comunhão e obediência daquela Província Eclesiástica com a Sé de Pedro (Roma).</p>
          </div>
          <div className="insignia__uso">
            <p className="insignia__rotulo">Rubricas de uso</p>
            <p>O Pálio é insígnia <strong>exclusiva do Papa e dos Arcebispos Metropolitanos</strong> (bispos normais não usam). O Arcebispo só pode usá-lo quando celebra a Missa <strong>dentro do território</strong> da sua Província (sua jurisdição). Se ele viajar para a diocese de outro Arcebispo, não veste o Pálio. O Papa, entretanto, usa o Pálio em qualquer lugar do mundo.</p>
          </div>
        </div>
      </PainelAba>
    </GrupoAbas>
  );
}
