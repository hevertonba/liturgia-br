import { GrupoAbas, ListaAbas, PainelAba } from "@/components/editorial/Abas";

// Conteúdo convertido de liturgia-br.blogspot.com/p/igreja-catolica.html
// (scripts/migracao/html-para-tsx.mjs) e revisado manualmente.
export default function Conteudo() {
  return (
    <>
      <header className="ed-abertura">
        <span className="ed-sobretitulo">Una, Sancta, Catholica et Apostolica</span>
        <h1>A Igreja Católica</h1>
      </header>
      <GrupoAbas inicial="fundacao" ids={["fundacao","papa","marcas","hierarquia","dogmas"]}>
        <ListaAbas abas={[{"id":"fundacao","rotulo":"Fundação e Missão","icone":"fas fa-church"},{"id":"papa","rotulo":"O Santo Padre","icone":"fas fa-key"},{"id":"marcas","rotulo":"As 4 Marcas","icone":"fas fa-cross"},{"id":"hierarquia","rotulo":"Hierarquia","icone":"fas fa-sitemap"},{"id":"dogmas","rotulo":"Dogmas e Doutrina","icone":"fas fa-book-bible"}]} />
        <PainelAba id="fundacao">
          <p className="ed-capitular">“Tu és Pedro, e sobre esta pedra edificarei a minha Igreja, e as portas do inferno não prevalecerão contra ela” (Mt 16,18). A Igreja Católica não é uma mera invenção humana ou uma ONG piedosa; ela é o Corpo Místico de Cristo, nascida do coração transpassado de Jesus na cruz e manifestada ao mundo no dia de Pentecostes pelo derramamento do Espírito Santo.</p>
          <p>A palavra “Igreja” (do grego <em>Ekklesía</em>) significa “convocação”. Deus convoca seu povo de todos os confins da terra. A sua missão no mundo não é política nem puramente social, mas <strong>soteriológica</strong> (salvífica): ela existe para evangelizar, para administrar os sacramentos e para conduzir as almas à bem-aventurança eterna.</p>
          <div className="citacao-magisterio">
            <p>“A Igreja é, em Cristo, como que o sacramento, ou seja, o sinal e o instrumento da união íntima com Deus e da unidade de todo o gênero humano.”</p>
            Constituição Dogmática Lumen Gentium, 1 (Concílio Vaticano II)
          </div>
          <h2>A Tradição, o Magistério e as Escrituras</h2>
          <p>A fé católica repousa sobre um tripé inseparável, instituído pelo próprio Cristo para garantir que a Revelação Divina seja transmitida sem erros através dos séculos:</p>
          <div className="bento-grid">
            <div className="bento-card">
              <h3><i className="fas fa-book-open" aria-hidden="true"></i> Sagrada Escritura</h3>
              <p>A Palavra de Deus escrita sob inspiração do Espírito Santo. A Bíblia foi compilada e canonizada pela própria Igreja Católica nos Concílios de Hipona e Cartago (séc. IV).</p>
            </div>
            <div className="bento-card">
              <h3><i className="fas fa-scroll" aria-hidden="true"></i> Sagrada Tradição</h3>
              <p>A Palavra de Deus não-escrita, transmitida oralmente e através da vivência litúrgica desde os Apóstolos e os Padres da Igreja até os dias de hoje.</p>
            </div>
            <div className="bento-card">
              <h3><i className="fas fa-landmark" aria-hidden="true"></i> O Magistério</h3>
              <p>O ofício de ensinar, confiado exclusivamente ao Papa e aos Bispos em comunhão com ele. É o Magistério que interpreta autenticamente a Escritura e a Tradição.</p>
            </div>
          </div>
        </PainelAba>
        <PainelAba id="papa">
          <p className="ed-capitular">O Romano Pontífice, como Sucessor de São Pedro, é o perpétuo e visível princípio e fundamento da unidade, tanto dos bispos como da multidão dos fiéis. Ele goza, por instituição divina, de poder supremo, pleno, imediato e universal sobre o cuidado das almas.</p>
          <div className="papa-profile">
            <div className="papa-imagem-col"><img src="https://j.pucsp.br/sites/default/files/papa_leao_xiv.jpeg" alt="Sua Santidade" className="papa-foto" loading="lazy" decoding="async" referrerPolicy="no-referrer" /> <img src="https://s2-oglobo.glbimg.com/d-hdQbhQW-Ns02oCXrGNBRkF4Eg=/0x0:741x1024/600x0/smart/filters:gifv():strip_icc()/i.s3.glbimg.com/v1/AUTH_da025474c0c44edd99332dddb09cabe8/internal_photos/bs/2025/i/Y/cmBJVASw6XR0NuGY6hew/brasao-pap.png" alt="Brasão Papal" className="papa-brasao" loading="lazy" decoding="async" referrerPolicy="no-referrer" /></div>
            <div className="papa-info-col">
              <h2 className="papa-titulo">Leão XIV</h2>
              <div className="papa-subtitulo">Sua Santidade, Gloriosamente Reinante</div>
              <p>O pontificado de <strong>Sua Santidade, o Papa Leão XIV</strong>, guia a Barca de Pedro nos tempos atuais. Como Supremo Pastor da Igreja Universal, seu ministério é marcado pela defesa inabalável da fé, pela promoção da Doutrina Social da Igreja e pelo zelo apostólico em manter a unidade do rebanho de Cristo em meio aos desafios da modernidade.</p>
              <h4>Títulos Oficiais do Pontífice:</h4>
              <ul className="papa-titulos-oficiais">
                <li><i className="fas fa-cross" aria-hidden="true"></i> Bispo de Roma</li>
                <li><i className="fas fa-crown" aria-hidden="true"></i> Vigário de Jesus Cristo (Vicarius Christi)</li>
                <li><i className="fas fa-key" aria-hidden="true"></i> Sucessor do Príncipe dos Apóstolos</li>
                <li><i className="fas fa-globe" aria-hidden="true"></i> Sumo Pontífice da Igreja Universal</li>
                <li><i className="fas fa-dove" aria-hidden="true"></i> Primaz da Itália e Arcebispo da Província Romana</li>
                <li><i className="fas fa-hands-holding" aria-hidden="true"></i> Soberano do Estado da Cidade do Vaticano</li>
                <li><i className="fas fa-hands-praying" aria-hidden="true"></i> Servo dos Servos de Deus (Servus Servorum Dei)</li>
              </ul>
              <p>“Ubi Petrus, ibi ecclesia” (Onde está Pedro, ali está a Igreja) - Santo Ambrósio de Milão.</p>
            </div>
          </div>
        </PainelAba>
        <PainelAba id="marcas">
          <p className="ed-capitular">No Símbolo Niceno-Constantinopolitano (o Credo), nós professamos: <em>“Creio na Igreja Una, Santa, Católica e Apostólica”</em>. Estas quatro notas não são qualidades que a Igreja deu a si mesma, mas dons essenciais concedidos por Cristo através do Espírito Santo.</p>
          <div className="bento-grid">
            <div className="bento-card">
              <div className="bento-icon"><i className="fas fa-fingerprint" aria-hidden="true"></i></div>
              <h3>1. Una</h3>
              <p>A Igreja é Única. Ela tem uma só fé, uma só vida sacramental, uma única sucessão apostólica, uma só esperança e uma só caridade. Assim como Deus é um só, a Esposa de Cristo não pode ser dividida em múltiplas “igrejas” independentes.</p>
            </div>
            <div className="bento-card">
              <div className="bento-icon"><i className="fas fa-dove" aria-hidden="true"></i></div>
              <h3>2. Santa</h3>
              <p>A Igreja é Santa não porque seus membros (nós) não pecam, mas porque seu Fundador (Cristo) é santo, porque o Espírito Santo a vivifica, e porque ela possui os meios autênticos de santificação (os 7 Sacramentos) que geram Santos.</p>
            </div>
            <div className="bento-card">
              <div className="bento-icon"><i className="fas fa-globe-americas" aria-hidden="true"></i></div>
              <h3>3. Católica</h3>
              <p>Católica significa “Universal” ou “Segundo o Todo”. Ela foi enviada por Cristo em missão à totalidade do gênero humano. Ela contém a plenitude dos meios de salvação e abraça todas as nações, culturas e tempos, sem fronteiras.</p>
            </div>
            <div className="bento-card">
              <div className="bento-icon"><i className="fas fa-link" aria-hidden="true"></i></div>
              <h3>4. Apostólica</h3>
              <p>A Igreja é edificada sobre o alicerce sólido dos 12 Apóstolos. Ela guarda e transmite ininterruptamente o depósito da fé recebido deles, e continua a ser ensinada, santificada e dirigida pelos sucessores dos Apóstolos: os Bispos, unidos ao Papa.</p>
            </div>
          </div>
        </PainelAba>
        <PainelAba id="hierarquia">
          <p className="ed-capitular">Para apascentar e aumentar continuamente o Povo de Deus, Cristo Senhor instituiu na sua Igreja diversos ministérios que tendem ao bem de todo o Corpo. Os ministros, revestidos do poder sagrado pela <strong>Sacramento da Ordem</strong>, servem a seus irmãos para que todos alcancem a salvação.</p>
          <div className="hierarquia-container">
            <div className="nivel-hierarquia nivel-papa">
              <div className="hierarquia-icon"><i></i></div>
              <div className="hierarquia-texto">
                <h4>O Romano Pontífice (Papa)</h4>
                <p>O Bispo de Roma, sucessor de São Pedro. Exerce o poder supremo, pleno e imediato sobre toda a Igreja Católica. É a cabeça visível do Colégio dos Bispos.</p>
              </div>
            </div>
            <div className="nivel-hierarquia nivel-cardeal">
              <div className="hierarquia-icon"><i></i></div>
              <div className="hierarquia-texto">
                <h4>Colégio dos Cardeais</h4>
                <p>Altos dignitários escolhidos pessoalmente pelo Papa. Sua principal função é aconselhar o Santo Padre na governança da Igreja e, reunidos em Conclave após a morte ou renúncia do Papa, eleger o seu sucessor.</p>
              </div>
            </div>
            <div className="nivel-hierarquia nivel-bispo">
              <div className="hierarquia-icon"><i></i></div>
              <div className="hierarquia-texto">
                <h4>O Episcopado (Bispos e Arcebispos)</h4>
                <p>Os legítimos sucessores dos Apóstolos. Possuem a plenitude do sacramento da Ordem. A eles é confiado o pastoreio de uma Igreja Particular (Diocese ou Arquidiocese), exercendo o múnus de ensinar, santificar e governar.</p>
              </div>
            </div>
            <div className="nivel-hierarquia nivel-padre">
              <div className="hierarquia-icon"><i></i></div>
              <div className="hierarquia-texto">
                <h4>O Presbiterado (Padres)</h4>
                <p>Cooperadores obedientes do Bispo. São consagrados para pregar o Evangelho, apascentar os fiéis e celebrar o culto divino, principalmente a Santa Missa e o Sacramento da Confissão, atuando <em>in persona Christi Capitis</em>.</p>
              </div>
            </div>
            <div className="nivel-hierarquia nivel-diacono">
              <div className="hierarquia-icon"><i></i></div>
              <div className="hierarquia-texto">
                <h4>O Diaconado (Diáconos)</h4>
                <p>Ministros ordenados não para o sacerdócio, mas para o ministério do serviço (caridade, proclamação do Evangelho, batismos e assistência aos casamentos). O diaconado pode ser transitório (rumo ao sacerdócio) ou permanente (homens casados).</p>
              </div>
            </div>
            <div className="nivel-hierarquia nivel-leigo">
              <div className="hierarquia-icon"><i></i></div>
              <div className="hierarquia-texto">
                <h4>Fiéis Leigos e Vida Consagrada</h4>
                <p>A imensa maioria da Igreja. Pelo Batismo, participam do múnus sacerdotal, profético e real de Cristo. A vocação dos leigos é buscar o Reino de Deus ordenando as realidades temporais (política, família, trabalho). Inclui monges, freiras e religiosos consagrados.</p>
              </div>
            </div>
          </div>
        </PainelAba>
        <PainelAba id="dogmas">
          <p className="ed-capitular">O Magistério da Igreja empenha plenamente a autoridade que recebeu de Cristo quando define <strong>Dogmas</strong>. Um dogma é uma verdade contida na Revelação Divina (Bíblia e Tradição) que o Magistério propõe à crença de todos os fiéis de forma definitiva e infalível. Negar um dogma é cair em heresia.</p>
          <h2>Dogmas Fundamentais</h2>
          <div className="bento-grid">
            <div className="bento-card">
              <h3><i></i> Santíssima Trindade</h3>
              <p>O mistério central da fé cristã. Existe um só e único Deus em três Pessoas divinas, consubstanciais, coeternas e coiguais: Pai, Filho e Espírito Santo. Não são três deuses, mas um só Deus verdadeiro.</p>
            </div>
            <div className="bento-card">
              <h3><i></i> União Hipostática</h3>
              <p>Jesus Cristo é o Verbo Divino encarnado. Ele é verdadeira e integralmente Deus e verdadeira e integralmente homem. Ele possui duas naturezas (divina e humana) unidas, sem confusão ou divisão, em uma única Pessoa Divina.</p>
            </div>
            <div className="bento-card">
              <h3><i className="f"></i> Transubstanciação</h3>
              <p>Na Santa Missa, após a consagração, as substâncias do pão e do vinho deixam de existir e tornam-se, real e verdadeiramente, o Corpo, Sangue, Alma e Divindade de Jesus Cristo, permanecendo apenas as aparências (acidentes).</p>
            </div>
            <div className="bento-card">
              <h3><i></i> Infalibilidade Papal</h3>
              <p>Proclamado no Concílio Vaticano I (1870). O Papa goza de infalibilidade imune de erro quando, no exercício do seu múnus de Pastor Supremo (pronunciamento <em>Ex Cathedra</em>), define uma doutrina de fé ou moral que deve ser sustentada por toda a Igreja.</p>
            </div>
          </div>
          <h2>Os Quatro Dogmas Marianos</h2>
          <p>A Virgem Maria ocupa um lugar central e singular na história da Salvação. Tudo o que a Igreja ensina sobre Maria ilumina e protege a fé em Cristo.</p>
          <div className="bento-grid">
            <div className="bento-card">
              <h3>1. Maternidade Divina (Theotokos)</h3>
              <p>Definido no Concílio de Éfeso (431 d.C). Como Jesus é Deus e Maria é a mãe de Jesus, Maria é verdadeiramente a Mãe de Deus.</p>
            </div>
            <div className="bento-card">
              <h3>2. Virgindade Perpétua</h3>
              <p>Definido no Concílio de Latrão (649 d.C). Maria permaneceu real e perpetuamente virgem antes do parto, durante o parto e perpétuamente depois do parto.</p>
            </div>
            <div className="bento-card">
              <h3>3. Imaculada Conceição</h3>
              <p>Definido pelo Papa Pio IX (1854). Maria, desde o primeiro instante de sua concepção, por graça e privilégio singular de Deus e em vista dos méritos de Cristo, foi preservada imune de toda mancha de pecado original.</p>
            </div>
            <div className="bento-card">
              <h3>4. Assunção Aos Céus</h3>
              <p>Definido pelo Papa Pio XII (1950). Terminada a sua vida terrestre, a Virgem Maria foi elevada de corpo e alma à glória celestial.</p>
            </div>
          </div>
        </PainelAba>
      </GrupoAbas>
    </>
  );
}
