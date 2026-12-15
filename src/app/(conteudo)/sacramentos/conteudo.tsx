import { GrupoAbas, ListaAbas, PainelAba } from "@/components/editorial/Abas";

// Conteúdo convertido de liturgia-br.blogspot.com/p/sacramentos.html
// (scripts/migracao/html-para-tsx.mjs) e revisado manualmente.
export default function Conteudo() {
  return (
    <>
      <header className="ed-abertura">
        <span className="ed-sobretitulo">Sinais Eficazes da Graça</span>
        <h1>Os Sete Sacramentos</h1>
      </header>
      <GrupoAbas inicial="visao" ids={["visao","iniciacao","cura","servico","sacramentais"]}>
        <ListaAbas abas={[{"id":"visao","rotulo":"Visão Geral","icone":"fas fa-book-open"},{"id":"iniciacao","rotulo":"Iniciação","icone":"fas fa-dove"},{"id":"cura","rotulo":"Cura","icone":"fas fa-hand-holding-medical"},{"id":"servico","rotulo":"Serviço","icone":"fas fa-users"},{"id":"sacramentais","rotulo":"Sacramentais","icone":"fas fa-cross"}]} />
        <PainelAba id="visao">
          <p className="ed-capitular">“Os sacramentos são sinais eficazes da graça, instituídos por Cristo e confiados à Igreja, por meio dos quais nos é dispensada a vida divina” (CIC 1131). Eles não são meros símbolos vazios; eles <em>realizam</em> aquilo que significam. Agem <strong>ex opere operato</strong> (pela própria obra realizada), ou seja, a graça é conferida em virtude da ação salvífica de Cristo, independentemente da santidade pessoal do ministro.</p>
          <p>A teologia escolástica, liderada por São Tomás de Aquino, define que todo sacramento válido necessita imperativamente de três elementos fundamentais:</p>
          <div className="ficha-tecnica">
            <div className="ficha-item">
              <div className="ficha-label"><i className="fas fa-tint" aria-hidden="true"></i> Matéria</div>
              <div className="ficha-valor-texto">O sinal visível e sensível utilizado no rito (ex: a água, o pão, o óleo, a imposição de mãos). É o elemento físico que Deus usa para tocar a humanidade.</div>
            </div>
            <div className="ficha-item">
              <div className="ficha-label"><i className="fas fa-comment" aria-hidden="true"></i> Forma</div>
              <div className="ficha-valor-texto">As palavras essenciais e imutáveis proferidas pelo ministro que dão sentido sobrenatural à matéria, efetuando o sacramento.</div>
            </div>
            <div className="ficha-item">
              <div className="ficha-label"><i className="fas fa-user-tie" aria-hidden="true"></i> Ministro</div>
              <div className="ficha-label">{"& Intenção"}</div>
              <div className="ficha-valor-texto">Aquele que realiza o sacramento <em>in persona Christi</em> (na pessoa de Cristo), tendo a intenção de fazer o que a Igreja faz.</div>
            </div>
          </div>
        </PainelAba>
        <PainelAba id="iniciacao">
          <div className="sacramento-card">
            <div className="sac-header">
              <div className="sac-icon"><i className="fas fa-water" aria-hidden="true"></i></div>
              <div className="sac-title">
                <div className="sac-latin">Sacramentum Baptismi</div>
                <h2>Batismo</h2>
              </div>
            </div>
            <p className="ed-capitular">É o fundamento de toda a vida cristã, a porta da vida no Espírito e a porta que abre o acesso aos demais sacramentos. Pelo Batismo somos libertos do pecado original, regenerados como filhos de Deus e incorporados à Igreja.</p>
            <div className="ficha-tecnica">
              <div className="ficha-item">
                <div className="ficha-label">A Matéria</div>
                <div className="ficha-valor">A Água Natural</div>
                <div className="ficha-valor-texto">Derramada três vezes sobre a cabeça (infusão) ou por imersão total.</div>
              </div>
              <div className="ficha-item">
                <div className="ficha-label">A Forma</div>
                <div className="ficha-valor">A Fórmula Trinitária</div>
                <div className="ficha-valor-texto">“[Nome], eu te batizo em nome do Pai, e do Filho, e do Espírito Santo.”</div>
              </div>
              <div className="ficha-item">
                <div className="ficha-label">Ministro</div>
                <div className="ficha-valor-texto"><strong>Ordinário:</strong> Bispo, Presbítero ou Diácono.<br /><strong>Extraordinário:</strong> Qualquer pessoa (mesmo não batizada) em caso de morte iminente, tendo a intenção correta.</div>
              </div>
              <div className="ficha-item">
                <div className="ficha-label">Efeitos Espirituais</div>
                <div className="ficha-valor-texto">Purificação dos pecados, novo nascimento no Espírito e imprime na alma um <em>caráter espiritual indelével</em>.</div>
              </div>
              <div className="citacao-biblica">“Ide, pois, fazei discípulos de todas as nações, batizando-os em nome do Pai, e do Filho, e do Espírito Santo.” <span className="citacao-ref">Evangelho de São Mateus 28, 19</span></div>
            </div>
          </div>
          <div className="sacramento-card">
            <div className="sac-header">
              <div className="sac-icon"><i className="fas fa-fire-flame-curved" aria-hidden="true"></i></div>
              <div className="sac-title">
                <div className="sac-latin">Sacramentum Confirmationis</div>
                <h2>Confirmação (Crisma)</h2>
              </div>
            </div>
            <p className="ed-capitular">O sacramento que aperfeiçoa a graça batismal; é o sacramento que dá o Espírito Santo para enraizar-nos mais profundamente na filiação divina, incorporar-nos mais solidamente a Cristo e tornar mais firme nosso vínculo com a Igreja.</p>
            <div className="ficha-tecnica">
              <div className="ficha-item">
                <div className="ficha-label">A Matéria</div>
                <div className="ficha-valor">O Santo Crisma</div>
                <div className="ficha-valor-texto">Óleo de oliveira misturado com bálsamo, consagrado pelo Bispo na Quinta-feira Santa, aplicado com a imposição das mãos.</div>
              </div>
              <div className="ficha-item">
                <div className="ficha-label">A Forma</div>
                <div className="ficha-valor">O Selo do Espírito</div>
                <div className="ficha-valor-texto">“[Nome], recebe por este sinal o dom do Espírito Santo.”</div>
              </div>
              <div className="ficha-item">
                <div className="ficha-label">Ministro</div>
                <div className="ficha-valor-texto"><strong>Ordinário:</strong> O Bispo.<br /><strong>Extraordinário:</strong> O Presbítero dotado de faculdade pelo Bispo ou pela Lei (ex: Vigília Pascal).</div>
              </div>
              <div className="ficha-item">
                <div className="ficha-label">Efeitos Espirituais</div>
                <div className="ficha-valor-texto">Efusão especial do Espírito Santo, como no Pentecostes. Imprime caráter indelével e dá força para defender a fé.</div>
              </div>
              <div className="citacao-biblica">“Então lhes impuseram as mãos e eles receberam o Espírito Santo.” <span className="citacao-ref">Atos dos Apóstolos 8, 17</span></div>
            </div>
          </div>
          <div className="sacramento-card">
            <div className="sac-header">
              <div className="sac-icon"><i className="fas fa-wine-glass" aria-hidden="true"></i></div>
              <div className="sac-title">
                <div className="sac-latin">Sacramentum Eucharistiæ</div>
                <h2>Eucaristia</h2>
              </div>
            </div>
            <p className="ed-capitular">A Santíssima Eucaristia é a fonte e o ápice de toda a vida cristã. Nela, o próprio Cristo, vivo e glorioso, está presente de maneira verdadeira, real e substancial (Corpo, Sangue, Alma e Divindade) sob as espécies do pão e do vinho, através do mistério da <em>Transubstanciação</em>.</p>
            <div className="ficha-tecnica">
              <div className="ficha-item">
                <div className="ficha-label">A Matéria</div>
                <div className="ficha-valor">Pão e Vinho</div>
                <div className="ficha-valor-texto">Pão de trigo ázimo (sem fermento no rito latino) e vinho de uva puro, no qual se mistura uma gota de água.</div>
              </div>
              <div className="ficha-item">
                <div className="ficha-label">A Forma</div>
                <div className="ficha-valor">Palavras da Instituição</div>
                <div className="ficha-valor-texto">“Isto é o meu Corpo... Este é o cálice do meu Sangue...” proferidas in persona Christi.</div>
              </div>
              <div className="ficha-item">
                <div className="ficha-label">Ministro</div>
                <div className="ficha-valor-texto">Exclusivamente o sacerdote validamente ordenado (Bispo ou Presbítero). Ninguém mais pode realizar a consagração.</div>
              </div>
              <div className="ficha-item">
                <div className="ficha-label">Efeitos Espirituais</div>
                <div className="ficha-valor-texto">Aumenta a união com Cristo, separa-nos do pecado venial, preserva-nos dos pecados mortais e constrói a Igreja.</div>
              </div>
              <div className="citacao-biblica">“Quem come a minha carne e bebe o meu sangue tem a vida eterna, e eu o ressuscitarei no último dia.” <span className="citacao-ref">Evangelho de São João 6, 54</span></div>
            </div>
          </div>
        </PainelAba>
        <PainelAba id="cura">
          <div className="sacramento-card">
            <div className="sac-header">
              <div className="sac-icon"><i className="fas fa-cross" aria-hidden="true"></i></div>
              <div className="sac-title">
                <div className="sac-latin">Sacramentum Pænitentiæ</div>
                <h2>Penitência (Confissão)</h2>
              </div>
            </div>
            <p className="ed-capitular">Cristo instituiu o sacramento da Penitência para todos os membros pecadores de sua Igreja. Aqueles que caem em pecado grave perdem a graça batismal; este sacramento oferece uma nova possibilidade de converter-se e recuperar a justificação.</p>
            <div className="ficha-tecnica">
              <div className="ficha-item">
                <div className="ficha-label">A Matéria (Quasi-Matéria)</div>
                <div className="ficha-valor">Os Atos do Penitente</div>
                <div className="ficha-valor-texto">A contrição (arrependimento de coração), a confissão (acusação vocal dos pecados) e a satisfação (cumprimento da penitência).</div>
              </div>
              <div className="ficha-item">
                <div className="ficha-label">A Forma</div>
                <div className="ficha-valor">A Absolvição</div>
                <div className="ficha-valor-texto">“...Eu te absolvo dos teus pecados em nome do Pai, e do Filho, e do Espírito Santo.”</div>
              </div>
              <div className="ficha-item">
                <div className="ficha-label">Ministro</div>
                <div className="ficha-valor-texto">Somente o sacerdote (Bispo ou Presbítero) que possui a faculdade de absolver, dada pela autoridade da Igreja.</div>
              </div>
              <div className="citacao-biblica">“Àqueles a quem perdoardes os pecados, lhes serão perdoados; àqueles a quem os retiverdes, lhes serão retidos.” <span className="citacao-ref">Evangelho de São João 20, 23</span></div>
            </div>
          </div>
          <div className="sacramento-card">
            <div className="sac-header">
              <div className="sac-icon"><i className="fas fa-hand-holding-medical" aria-hidden="true"></i></div>
              <div className="sac-title">
                <div className="sac-latin">Unctio Infirmorum</div>
                <h2>Unção dos Enfermos</h2>
              </div>
            </div>
            <p className="ed-capitular">Pela sagrada Unção dos Enfermos e pela oração dos presbíteros, toda a Igreja encomenda os doentes ao Senhor, para que os alivie e os salve. Não é um sacramento apenas para os que estão em agonia (Extrema-Unção), mas para os que começam a correr perigo de morte por doença ou velhice.</p>
            <div className="ficha-tecnica">
              <div className="ficha-item">
                <div className="ficha-label">A Matéria</div>
                <div className="ficha-valor">Óleo dos Enfermos</div>
                <div className="ficha-valor-texto">Óleo de oliveira abençoado pelo Bispo, aplicado na fronte e nas mãos do enfermo.</div>
              </div>
              <div className="ficha-item">
                <div className="ficha-label">A Forma</div>
                <div className="ficha-valor">Oração de Unção</div>
                <div className="ficha-valor-texto">“Por esta santa unção e pela sua infinita misericórdia, o Senhor venha em teu auxílio com a graça do Espírito Santo...”</div>
              </div>
              <div className="ficha-item">
                <div className="ficha-label">Efeitos Espirituais</div>
                <div className="ficha-valor-texto">Conforto, paz e coragem para suportar o sofrimento cristãmente. Perdão dos pecados (se não pôde confessar-se) e, às vezes, o restabelecimento da saúde física.</div>
              </div>
              <div className="citacao-biblica">“Alguém dentre vós está doente? Mande chamar os presbíteros da Igreja, para que orem sobre ele, ungindo-o com óleo no nome do Senhor.” <span className="citacao-ref">Epístola de São Tiago 5, 14</span></div>
            </div>
          </div>
        </PainelAba>
        <PainelAba id="servico">
          <div className="sacramento-card">
            <div className="sac-header">
              <div className="sac-icon"><i className="fas fa-hands-holding" aria-hidden="true"></i></div>
              <div className="sac-title">
                <div className="sac-latin">Sacramentum Ordinis</div>
                <h2>A Ordem</h2>
              </div>
            </div>
            <p className="ed-capitular">O sacramento graças ao qual a missão confiada por Cristo a seus Apóstolos continua a ser exercida na Igreja até o fim dos tempos. Compreende três graus: o episcopado (Bispos), o presbiterado (Padres) e o diaconado (Diáconos).</p>
            <div className="ficha-tecnica">
              <div className="ficha-item">
                <div className="ficha-label">A Matéria</div>
                <div className="ficha-valor">Imposição das Mãos</div>
                <div className="ficha-valor-texto">O gesto apostólico da imposição das mãos do Bispo sobre a cabeça do ordenando.</div>
              </div>
              <div className="ficha-item">
                <div className="ficha-label">A Forma</div>
                <div className="ficha-valor">Oração Consecratória</div>
                <div className="ficha-valor-texto">A prece própria que pede a Deus a efusão do Espírito Santo e de seus dons apropriados ao ministério.</div>
              </div>
              <div className="ficha-item">
                <div className="ficha-label">Ministro</div>
                <div className="ficha-valor-texto">Exclusivamente o Bispo validamente ordenado, sucessor dos Apóstolos.</div>
              </div>
              <div className="ficha-item">
                <div className="ficha-label">Efeitos Espirituais</div>
                <div className="ficha-valor-texto">Graça do Espírito Santo para atuar como instrumento de Cristo. Confere um caráter espiritual indelével que não pode ser repetido.</div>
              </div>
              <div className="citacao-biblica">“Por esse motivo, te exorto a reavivar a chama do dom de Deus que recebeste pela imposição das minhas mãos.” <span className="citacao-ref">2ª Epístola a Timóteo 1, 6</span></div>
            </div>
          </div>
          <div className="sacramento-card">
            <div className="sac-header">
              <div className="sac-icon"><i className="fas fa-ring" aria-hidden="true"></i></div>
              <div className="sac-title">
                <div className="sac-latin">Sacramentum Matrimonii</div>
                <h2>Matrimônio</h2>
              </div>
            </div>
            <p className="ed-capitular">A aliança matrimonial, pela qual o homem e a mulher constituem entre si uma comunhão íntima de toda a vida, ordenada por sua índole natural ao bem dos cônjuges e à procriação. Entre batizados, foi elevada por Cristo à dignidade de sacramento.</p>
            <div className="ficha-tecnica">
              <div className="ficha-item">
                <div className="ficha-label">A Matéria</div>
                <div className="ficha-valor">O Consentimento livre</div>
                <div className="ficha-valor-texto">A doação mútua manifestada fisicamente e a consumação do ato conjugal (uma só carne).</div>
              </div>
              <div className="ficha-item">
                <div className="ficha-label">A Forma</div>
                <div className="ficha-valor">O “Sim” aceito</div>
                <div className="ficha-valor-texto">A declaração de consentimento mútuo (“Eu te recebo...”) aceita em nome da Igreja.</div>
              </div>
              <div className="ficha-item">
                <div className="ficha-label">Ministro</div>
                <div className="ficha-valor-texto"><strong>Os próprios noivos</strong> são os ministros da graça de Cristo mutuamente. O sacerdote assiste e abençoa como testemunha qualificada da Igreja.</div>
              </div>
              <div className="citacao-biblica">“Por isso o homem deixará seu pai e sua mãe e se unirá à sua mulher, e serão os dois uma só carne. Este mistério é grande; mas eu o digo em relação a Cristo e à Igreja.” <span className="citacao-ref">Epístola aos Efésios 5, 31-32</span></div>
            </div>
          </div>
        </PainelAba>
        <PainelAba id="sacramentais">
          <h2>O que são os Sacramentais?</h2>
          <p className="ed-capitular">Diferente dos 7 Sacramentos que foram instituídos diretamente por Cristo, os sacramentais “são sinais sagrados instituídos pela Igreja, por meio dos quais se produzem efeitos, mormente espirituais, obtidos pela intercessão da mesma Igreja” (CIC 1667).</p>
          <p>Eles não conferem a graça do Espírito Santo da mesma maneira que os sacramentos <em>(ex opere operato)</em>, mas pela oração da Igreja <em>(ex opere operantis Ecclesiae)</em>, eles preparam os homens para receber a graça e dispõem-nos a cooperar com ela. Todo sacramental fundamenta-se na fé e na intercessão da Esposa de Cristo.</p>
          <div className="sacramentais-grid">
            <div className="sacramental-card">
              <i className="fas fa-hands-praying" aria-hidden="true"></i>
              <h3>As Bênçãos</h3>
              <p>O sacramental mais importante. Toda bênção é louvor a Deus e oração para obter seus dons. Em Cristo, os cristãos são abençoados por Deus Pai “com toda a sorte de bênçãos espirituais” (Ef 1,3).</p>
            </div>
            <div className="sacramental-card">
              <i className="fas fa-droplet" aria-hidden="true"></i>
              <h3>Água Benta</h3>
              <p>Faz memória do nosso Batismo. Ao traçar o sinal da cruz com água benta, o fiel atualiza sua consagração a Cristo e expulsa as insídias do inimigo.</p>
            </div>
            <div className="sacramental-card">
              <i className="fas fa-cross" aria-hidden="true"></i>
              <h3>Objetos de Devoção</h3>
              <p>Crucifixos, rosários, escapulários, medalhas (como a de São Bento) e imagens sagradas. Não são amuletos mágicos, mas extensões da oração da Igreja e lembretes visuais da fé.</p>
            </div>
            <div className="sacramental-card">
              <i className="fas fa-shield-halved" aria-hidden="true"></i>
              <h3>Exorcismos</h3>
              <p>Quando a Igreja pede publicamente, com autoridade e em nome de Cristo, que uma pessoa ou objeto seja protegido contra o domínio do Maligno. O exorcismo solene só pode ser feito por um padre autorizado.</p>
            </div>
            <div className="sacramental-card">
              <i className="fas fa-fire" aria-hidden="true"></i>
              <h3>Cinzas e Ramos</h3>
              <p>Sinais litúrgicos temporais. As cinzas lembram nossa mortalidade e necessidade de conversão. Os ramos abençoados celebram a realeza de Cristo e sua vitória sobre a morte.</p>
            </div>
            <div className="sacramental-card">
              <i className="fas fa-church" aria-hidden="true"></i>
              <h3>Consagrações (Dedicação)</h3>
              <p>A dedicação de uma igreja, a consagração de um altar, ou a bênção de sinos e órgãos. Estes ritos separam permanentemente estes objetos do uso profano para o culto divino.</p>
            </div>
          </div>
        </PainelAba>
      </GrupoAbas>
    </>
  );
}
