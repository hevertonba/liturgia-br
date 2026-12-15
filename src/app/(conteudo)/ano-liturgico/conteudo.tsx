import Link from "@/components/site/LinkInterno";
import { Indice } from "@/components/editorial/Indice";
import { SeloTempoLiturgico } from "@/components/liturgia/TempoLiturgico";
import { SeloCiclo, TabelaAnoLiturgico } from "./Calendario";

// Conteúdo convertido de liturgia-br.blogspot.com/p/ano-liturgico.html
// (scripts/migracao/html-para-tsx.mjs) e revisado manualmente.
export default function Conteudo() {
  return (
    <>
      <Indice grupos={[{"titulo":null,"itens":[{"href":"#o-que-e","rotulo":"O que é"},{"href":"#roda","rotulo":"A Roda"},{"href":"#tempos","rotulo":"Os Tempos"},{"href":"#cores","rotulo":"As Cores"},{"href":"#festas","rotulo":"As Festas"},{"href":"#ciclos","rotulo":"Os Ciclos"},{"href":"#oficio","rotulo":"Ofício Divino"},{"href":"#devocoes","rotulo":"Devoções"},{"href":"#tabela","rotulo":"Calendário"}]}]} />
      <div className="ed-corpo">
      <header className="ed-abertura ano-abertura">
        <h1>O <em>Ano Litúrgico</em> da Igreja Católica</h1>
        <p className="ed-lead">A Igreja santifica o tempo celebrando o Mistério Pascal de Cristo ao longo de um ciclo anual de festas, tempos e memórias. Conheça cada etapa desta jornada sagrada.</p>
        <SeloTempoLiturgico alvo=".pg-ano" prefixo="Tempo atual" />
        <ul className="ano-abertura__selos">
          <li>6 Tempos Litúrgicos</li>
          <li>Ciclos A, B e C</li>
          <li>4 Semanas do Saltério</li>
          <li>7 Horas Canônicas</li>
        </ul>
      </header>
      <section className="secao" id="o-que-e">
        <div>
          <div className="section-label">Fundamento</div>
          <h2>O que é o <em>Ano Litúrgico</em></h2>
          <div className="intro-grid">
            <div className="intro-text">
              <p>O Ano Litúrgico é o ciclo anual pelo qual a Igreja Católica celebra e revive os mistérios da salvação operados por Jesus Cristo — desde a Encarnação até a Ascensão, Pentecostes e a espera pela Parúsia.</p>
              <p>Não se trata de uma simples comemoração histórica, mas de uma <em>atualização sacramental</em> dos eventos da redenção. Cada tempo litúrgico tem sua própria espiritualidade, suas cores, suas orações e sua maneira de nos conduzir ao encontro com Deus.</p>
              <p>O ano litúrgico não coincide com o ano civil. Ele começa no <strong>1º Domingo do Advento</strong>, geralmente no final de novembro ou início de dezembro, e encerra com a Solenidade de <strong>Cristo Rei do Universo</strong>, no último domingo do Tempo Comum.</p>
              <p>A principal referência normativa é a <em>Sacrosanctum Concilium</em> (Constituição sobre a Sagrada Liturgia do Concílio Vaticano II, 1963) e o <em>Calendário Romano Geral</em>, promulgado por Paulo VI em 1969 e revisado por João Paulo II e Bento XVI.</p>
              <p>Cada dia da semana também possui um caráter próprio: o <strong>Domingo</strong> é o Dia do Senhor, a pequena Páscoa semanal; a <strong>Sexta-feira</strong> é dia de penitência em memória da Paixão; o <strong>Sábado</strong> é dedicado à Virgem Maria.</p>
            </div>
            <div className="intro-stats">
              <div className="stat-card">
                <div className="stat-num">52</div>
                <div className="stat-label">Domingos por ano</div>
                <div className="stat-desc">O domingo é o fundamento e núcleo de todo o ano litúrgico, dia da Ressurreição do Senhor.</div>
              </div>
              <div className="stat-card">
                <div className="stat-num">6</div>
                <div className="stat-label">Tempos litúrgicos</div>
                <div className="stat-desc">Advento · Natal · Tempo Comum I · Quaresma · Páscoa · Tempo Comum II</div>
              </div>
              <div className="stat-card">
                <div className="stat-num">3</div>
                <div className="stat-label">Ciclos anuais (A, B, C)</div>
                <div className="stat-desc">Cada ciclo privilegia um evangelista sinótico: Mateus, Marcos e Lucas.</div>
              </div>
              <div className="stat-card">
                <div className="stat-num">2</div>
                <div className="stat-label">Ciclos feriais (I e II)</div>
                <div className="stat-desc">Para os dias de semana (de ano em ano), garantindo ampla proclamação da Escritura.</div>
              </div>
              <div className="stat-card">
                <div className="stat-num">~3.000</div>
                <div className="stat-label">Santos no calendário</div>
                <div className="stat-desc">Entre memórias obrigatórias, facultativas, festas e solenidades de santos.</div>
              </div>
            </div>
          </div>
        </div>
      </section>
      <section className="wheel-section secao" id="roda">
        <div>
          <div className="section-label">Visualização</div>
          <h2>A <em>Roda</em> do Ano Litúrgico</h2>
          <p className="section-lead">O diagrama circular ilustra como os tempos litúrgicos se sucedem ao longo do ano, girando em torno do eixo central: o Mistério Pascal de Cristo.</p>
          <div className="wheel-layout">
            <div className="wheel-img-wrap"><img src="https://static.wixstatic.com/media/8619ac_9d66660652a8481a8f0524f11738acef~mv2.png/v1/fill/w_568,h_574,al_c,q_85,usm_0.66_1.00_0.01,enc_avif,quality_auto/8619ac_9d66660652a8481a8f0524f11738acef~mv2.png" alt="Roda do Ano Litúrgico" className="wheel-img" loading="lazy" decoding="async" referrerPolicy="no-referrer" /></div>
            <div className="wheel-legend">
              <div className="wheel-item">
                <div className="wheel-dot" style={{"background":"#6a0dad"}}></div>
                <div>
                  <div className="wheel-item-title">Advento</div>
                  <div className="wheel-item-sub">4 semanas de espera e preparação para o Natal. Cor: Roxo (penitência e esperança).</div>
                </div>
              </div>
              <div className="wheel-item">
                <div className="wheel-dot" style={{"background":"#c9a84c"}}></div>
                <div>
                  <div className="wheel-item-title">Tempo do Natal</div>
                  <div className="wheel-item-sub">Do Natal (25/Dez) à Epifania (6/Jan) e Batismo do Senhor. Cor: Branco/Dourado.</div>
                </div>
              </div>
              <div className="wheel-item">
                <div className="wheel-dot" style={{"background":"#2e7d32"}}></div>
                <div>
                  <div className="wheel-item-title">Tempo Comum I</div>
                  <div className="wheel-item-sub">Após o Batismo do Senhor até a 4ª feira de Cinzas. Cor: Verde.</div>
                </div>
              </div>
              <div className="wheel-item">
                <div className="wheel-dot" style={{"background":"#6a0dad"}}></div>
                <div>
                  <div className="wheel-item-title">Quaresma</div>
                  <div className="wheel-item-sub">40 dias de penitência e conversão até o Tríduo Pascal. Cor: Roxo/Violeta.</div>
                </div>
              </div>
              <div className="wheel-item">
                <div className="wheel-dot" style={{"background":"#d4af37"}}></div>
                <div>
                  <div className="wheel-item-title">Tempo Pascal</div>
                  <div className="wheel-item-sub">50 dias de aleluia, da Páscoa a Pentecostes. Cor: Branco/Dourado.</div>
                </div>
              </div>
              <div className="wheel-item">
                <div className="wheel-dot" style={{"background":"#2e7d32"}}></div>
                <div>
                  <div className="wheel-item-title">Tempo Comum II</div>
                  <div className="wheel-item-sub">Após Pentecostes até Cristo Rei. O maior tempo do ano. Cor: Verde.</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
      <section className="secao" id="tempos">
        <div>
          <div className="section-label">Aprofundamento</div>
          <h2>Os <em>Tempos</em> Litúrgicos</h2>
          <p className="section-lead">Cada tempo do Ano Litúrgico possui espiritualidade, leituras, orações e práticas próprias. Conheça cada um em profundidade.</p>
          <div className="tempos-grid">
            <div className="tempo-card">
              <div className="tempo-header" style={{"background":"linear-gradient(135deg,#3a0070,#6a0dad)"}}>
                <div className="tempo-badge"><span className="tempo-cor" style={{"background":"#9c4dcc"}}></span> Roxo · Esperança</div>
                <div className="tempo-name">Advento</div>
                <div className="tempo-latin">Adventus Domini</div>
              </div>
              <div className="tempo-body">
                <p className="tempo-desc">O Advento (“vinda” em latim) é o início do Ano Litúrgico. A Igreja contempla simultaneamente três venidas do Senhor: a histórica (Encarnação), a interior (na alma por graça) e a escatológica (no fim dos tempos). É tempo de vigilância, conversão e alegria esperançosa.</p>
                <div className="tempo-info-list">
                  <div className="info-item"><i className="fas fa-calendar-alt" aria-hidden="true"></i><strong>Duração:</strong> 4 semanas (22 a 28 dias), do 1º domingo a 24/Dez</div>
                  <div className="info-item"><i className="fas fa-palette" aria-hidden="true"></i><strong>Cor:</strong> Roxo/Violeta. No 3º domingo (Gaudete) pode-se usar Rosa</div>
                  <div className="info-item"><i className="fas fa-book" aria-hidden="true"></i><strong>Espírito:</strong> Conversão, oração, penitência moderada, esperança</div>
                  <div className="info-item"><i className="fas fa-cross" aria-hidden="true"></i><strong>Destaque:</strong> Coroa do Advento com 4 velas (3 roxas + 1 rosa)</div>
                  <div className="info-item"><i className="fas fa-music" aria-hidden="true"></i><strong>Aleluia:</strong> Não é cantado; usa-se aclamação alternativa</div>
                  <div className="info-item"><i className="fas fa-star" aria-hidden="true"></i><strong>Patronos:</strong> João Batista (precursor), Nossa Senhora (Imaculada, 8/Dez)</div>
                  <div className="info-item"><i className="fas fa-ban" aria-hidden="true"></i><strong>Proibido:</strong> Enfeites de Natal antes da vigília (pastoralmente)</div>
                </div>
                <span className="tempo-semanas"><i className="fas fa-circle-dot" aria-hidden="true"></i> 4 semanas</span>
              </div>
            </div>
            <div className="tempo-card">
              <div className="tempo-header" style={{"background":"linear-gradient(135deg,#7a5c00,#c9a84c)"}}>
                <div className="tempo-badge"><span className="tempo-cor" style={{"background":"#fff"}}></span> Branco · Alegria</div>
                <div className="tempo-name">Tempo do Natal</div>
                <div className="tempo-latin">Tempus Nativitatis</div>
              </div>
              <div className="tempo-body">
                <p className="tempo-desc">O Tempo do Natal celebra o grande mistério da Encarnação: o Filho de Deus feito carne no seio de Maria. A alegria da salvação se manifesta plenamente. A Igreja contempla a infância de Jesus, a visita dos magos, a fuga ao Egito e o início da vida oculta em Nazaré.</p>
                <div className="tempo-info-list">
                  <div className="info-item"><i className="fas fa-calendar-alt" aria-hidden="true"></i><strong>Duração:</strong> De 25/Dez ao Batismo do Senhor (≈ 2 semanas)</div>
                  <div className="info-item"><i className="fas fa-palette" aria-hidden="true"></i><strong>Cor:</strong> Branco (ou dourado). Na Missa de Galo: excepcional</div>
                  <div className="info-item"><i className="fas fa-star" aria-hidden="true"></i><strong>Festas principais:</strong> Sagrada Família (Dom. após Natal), Santa Maria (1/Jan), Epifania (6/Jan), Batismo do Senhor</div>
                  <div className="info-item"><i className="fas fa-book" aria-hidden="true"></i><strong>Espírito:</strong> Contemplação, ação de graças, adoração ao Menino Deus</div>
                  <div className="info-item"><i className="fas fa-music" aria-hidden="true"></i><strong>Aleluia:</strong> Cantado com solenidade</div>
                  <div className="info-item"><i className="fas fa-cross" aria-hidden="true"></i><strong>Destaque:</strong> Presépio, canto do “In Principio” no Evangelho de João</div>
                </div>
                <span className="tempo-semanas"><i className="fas fa-circle-dot" aria-hidden="true"></i> ~2 semanas</span>
              </div>
            </div>
            <div className="tempo-card">
              <div className="tempo-header" style={{"background":"linear-gradient(135deg,#1b5e20,#2e7d32)"}}>
                <div className="tempo-badge"><span className="tempo-cor" style={{"background":"#66bb6a"}}></span> Verde · Crescimento</div>
                <div className="tempo-name">Tempo Comum</div>
                <div className="tempo-latin">Tempus per Annum</div>
              </div>
              <div className="tempo-body">
                <p className="tempo-desc">O Tempo Comum (“per annum”) não é tempo vazio ou de segundo plano — é o tempo do crescimento espiritual ordinário, da escuta sistemática do Evangelho e da aplicação da mensagem de Cristo à vida cotidiana. O verde simboliza a esperança viva e o crescimento da fé. É dividido em dois períodos: antes da Quaresma e após Pentecostes.</p>
                <div className="tempo-info-list">
                  <div className="info-item"><i className="fas fa-calendar-alt" aria-hidden="true"></i><strong>Duração:</strong> ~33-34 semanas no total (o maior tempo do ano)</div>
                  <div className="info-item"><i className="fas fa-palette" aria-hidden="true"></i><strong>Cor:</strong> Verde</div>
                  <div className="info-item"><i className="fas fa-book" aria-hidden="true"></i><strong>Espírito:</strong> Discipulado, crescimento, missão, vida cristã cotidiana</div>
                  <div className="info-item"><i className="fas fa-star" aria-hidden="true"></i><strong>Destaque II:</strong> Ss. Trindade, Corpus Christi, Sagrado Coração, Cristo Rei</div>
                  <div className="info-item"><i className="fas fa-music" aria-hidden="true"></i><strong>Aleluia:</strong> Cantado normalmente</div>
                  <div className="info-item"><i className="fas fa-cross" aria-hidden="true"></i><strong>Encerra:</strong> Na solenidade de Cristo Rei (último dom. do ano litúrgico)</div>
                </div>
                <span className="tempo-semanas"><i className="fas fa-circle-dot" aria-hidden="true"></i> 33–34 semanas</span>
              </div>
            </div>
            <div className="tempo-card">
              <div className="tempo-header" style={{"background":"linear-gradient(135deg,#4a1500,#6a0dad)"}}>
                <div className="tempo-badge"><span className="tempo-cor" style={{"background":"#6a0dad"}}></span> Roxo · Penitência</div>
                <div className="tempo-name">Quaresma</div>
                <div className="tempo-latin">Quadragesima</div>
              </div>
              <div className="tempo-body">
                <p className="tempo-desc">A Quaresma é o tempo de maior intensidade penitencial do Ano Litúrgico — 40 dias que evocam os 40 anos de Israel no deserto, os 40 dias de Moisés no Sinai e, sobretudo, os 40 dias de jejum de Jesus no deserto. É preparação direta para o Tríduo Pascal. Os três pilares da Quaresma são: oração, jejum e esmola (obras de misericórdia).</p>
                <div className="tempo-info-list">
                  <div className="info-item"><i className="fas fa-calendar-alt" aria-hidden="true"></i><strong>Início:</strong> 4ª feira de Cinzas (46 dias antes da Páscoa)</div>
                  <div className="info-item"><i className="fas fa-calendar-alt" aria-hidden="true"></i><strong>Duração:</strong> 40 dias (domingos não contam no jejum)</div>
                  <div className="info-item"><i className="fas fa-palette" aria-hidden="true"></i><strong>Cor:</strong> Roxo/Violeta. Na Sexta-feira da Paixão: Vermelho</div>
                  <div className="info-item"><i className="fas fa-ban" aria-hidden="true"></i><strong>Suprimido:</strong> Aleluia, Glória (exceto nas solenidades)</div>
                  <div className="info-item"><i className="fas fa-cross" aria-hidden="true"></i><strong>Destaque:</strong> Domingo de Ramos, Semana Santa, Via Sacra</div>
                  <div className="info-item"><i className="fas fa-book" aria-hidden="true"></i><strong>Jejum:</strong> Obrigatório nas 4ªs Cinzas e Sexta-feira Santa para maiores de 18 anos</div>
                  <div className="info-item"><i className="fas fa-fish" aria-hidden="true"></i><strong>Abstinência:</strong> De carne nas sextas-feiras (e outros dias pelos bispos)</div>
                </div>
                <span className="tempo-semanas"><i className="fas fa-circle-dot" aria-hidden="true"></i> 6 semanas</span>
              </div>
            </div>
            <div className="tempo-card">
              <div className="tempo-header" style={{"background":"linear-gradient(135deg,#7a0000,#c62828)"}}>
                <div className="tempo-badge"><span className="tempo-cor" style={{"background":"#ef9a9a"}}></span> Verm./Branco · Paixão–Glória</div>
                <div className="tempo-name">Tríduo Pascal</div>
                <div className="tempo-latin">Triduum Paschale</div>
              </div>
              <div className="tempo-body">
                <p className="tempo-desc">O Tríduo Pascal é o coração de todo o Ano Litúrgico e de toda a fé cristã — os três dias santos que celebram a Paixão, Morte e Ressurreição de Cristo. É único: as três celebrações formam UMA única liturgia prolongada por três dias. Não há Missa no Sábado Santo durante o dia — a Igreja permanece em silêncio e contemplação diante do sepulcro.</p>
                <div className="tempo-info-list">
                  <div className="info-item"><i className="fas fa-moon" aria-hidden="true"></i><strong>Quinta-feira Santa:</strong> Missa da Ceia do Senhor (tarde/noite) — instituição da Eucaristia e do sacerdócio</div>
                  <div className="info-item"><i className="fas fa-cross" aria-hidden="true"></i><strong>Sexta-feira Santa:</strong> Celebração da Paixão do Senhor — adoração da Cruz</div>
                  <div className="info-item"><i className="fas fa-circle" aria-hidden="true"></i><strong>Sábado Santo:</strong> Dia de silêncio — a Igreja vela junto ao túmulo</div>
                  <div className="info-item"><i className="fas fa-sun" aria-hidden="true"></i><strong>Vigília Pascal:</strong> A “mãe de todas as vigílias” — batismos, confirmações</div>
                  <div className="info-item"><i className="fas fa-palette" aria-hidden="true"></i><strong>Cores:</strong> Vermelho (5ª/6ª) → Branco (Vigília/Domingo)</div>
                </div>
                <span className="tempo-semanas"><i className="fas fa-circle-dot" aria-hidden="true"></i> 3 dias sagrados</span>
              </div>
            </div>
            <div className="tempo-card">
              <div className="tempo-header" style={{"background":"linear-gradient(135deg,#7a6000,#d4af37)"}}>
                <div className="tempo-badge"><span className="tempo-cor" style={{"background":"#fff"}}></span> Branco/Ouro · Ressurreição</div>
                <div className="tempo-name">Tempo Pascal</div>
                <div className="tempo-latin">Tempus Paschale</div>
              </div>
              <div className="tempo-body">
                <p className="tempo-desc">O Tempo Pascal é o ápice do Ano Litúrgico — 50 dias de alegria em que a Igreja celebra a Ressurreição de Cristo. O Aleluia ressoa em toda liturgia. A “Páscoa das Páscoas” se estende por sete semanas, culminando em Pentecostes, quando o Espírito Santo é derramado sobre a Igreja nascente. É um único e grande domingo.</p>
                <div className="tempo-info-list">
                  <div className="info-item"><i className="fas fa-calendar-alt" aria-hidden="true"></i><strong>Duração:</strong> 50 dias — do Domingo da Páscoa a Pentecostes</div>
                  <div className="info-item"><i className="fas fa-palette" aria-hidden="true"></i><strong>Cor:</strong> Branco/Dourado. Vermelho em Pentecostes</div>
                  <div className="info-item"><i className="fas fa-music" aria-hidden="true"></i><strong>Destaque:</strong> Aleluia duplo e triplo; Sequências litúrgicas</div>
                  <div className="info-item"><i className="fas fa-star" aria-hidden="true"></i><strong>Festas:</strong> Ascensão (40° dia), Pentecostes (50° dia)</div>
                  <div className="info-item"><i className="fas fa-book" aria-hidden="true"></i><strong>Leituras:</strong> Atos dos Apóstolos nas primeiras leituras</div>
                  <div className="info-item"><i className="fas fa-cross" aria-hidden="true"></i><strong>Oitava de Páscoa:</strong> Os 8 dias após a Páscoa são tratados como um só</div>
                </div>
                <span className="tempo-semanas"><i className="fas fa-circle-dot" aria-hidden="true"></i> 7 semanas (50 dias)</span>
              </div>
            </div>
          </div>
        </div>
      </section>
      <section className="cores-section secao" id="cores">
        <div>
          <div className="section-label">Simbologia</div>
          <h2>As <em>Cores</em> Litúrgicas</h2>
          <p className="section-lead">As cores das vestes litúrgicas expressam visualmente o espírito de cada tempo ou celebração, formando uma linguagem sagrada que fala aos olhos antes de chegar à mente.</p>
          <div className="cores-grid">
            <div className="cor-card">
              <div className="cor-swatch" style={{"background":"linear-gradient(135deg,#6a0dad,#9c27b0)"}}><span className="cor-name">Roxo / Violeta</span></div>
              <div className="cor-body">
                <div className="cor-usos"><strong>Quando usar</strong> Advento · Quaresma · Missas de Requiem (pode-se usar preto) · Ritos de penitência. Simboliza conversão, mortificação, penitência e esperança vigilante.</div>
              </div>
            </div>
            <div className="cor-card">
              <div className="cor-swatch" style={{"background":"linear-gradient(135deg,#e8e0cc,#f5f5f0)"}}><span className="cor-name">Branco</span></div>
              <div className="cor-body">
                <div className="cor-usos"><strong>Quando usar</strong> Natal · Epifania · Páscoa · Tempo Pascal · Festas de Nossa Senhora · Festas de Santos não mártires · Batismo · Casamento · Corpus Christi. Simboliza pureza, alegria e glória.</div>
              </div>
            </div>
            <div className="cor-card">
              <div className="cor-swatch" style={{"background":"linear-gradient(135deg,#c9a84c,#d4af37)"}}><span className="cor-name">Dourado</span></div>
              <div className="cor-body">
                <div className="cor-usos"><strong>Quando usar</strong> Substitui o branco, vermelho ou verde em solenidades maiores. Símbolo de majestade, riqueza divina e glória celeste. Usado especialmente na Vigília Pascal e no Natal.</div>
              </div>
            </div>
            <div className="cor-card">
              <div className="cor-swatch" style={{"background":"linear-gradient(135deg,#b71c1c,#c62828)"}}><span className="cor-name">Vermelho</span></div>
              <div className="cor-body">
                <div className="cor-usos"><strong>Quando usar</strong> Domingo de Ramos · Sexta-feira Santa · Pentecostes · Festas de Apóstolos · Festas de Evangelistas · Festas de Mártires. Simboliza o sangue do martirio e o fogo do Espírito Santo.</div>
              </div>
            </div>
            <div className="cor-card">
              <div className="cor-swatch" style={{"background":"linear-gradient(135deg,#1b5e20,#2e7d32)"}}><span className="cor-name">Verde</span></div>
              <div className="cor-body">
                <div className="cor-usos"><strong>Quando usar</strong> Tempo Comum (todos os domingos e dias feriais sem festa especial). Simboliza a esperança que não se apaga, a vida que brota e o crescimento da semente do Evangelho.</div>
              </div>
            </div>
            <div className="cor-card">
              <div className="cor-swatch" style={{"background":"linear-gradient(135deg,#ad1457,#e91e8c)"}}><span className="cor-name">Rosa</span></div>
              <div className="cor-body">
                <div className="cor-usos"><strong>Quando usar</strong> 3º Domingo do Advento (Gaudete) · 4º Domingo da Quaresma (Laetare). É o roxo “aliviado”, expressando que a alegria da festa se aproxima em meio ao tempo de conversão.</div>
              </div>
            </div>
            <div className="cor-card">
              <div className="cor-swatch" style={{"background":"linear-gradient(135deg,#1a1a1a,#333)"}}><span className="cor-name">Preto</span></div>
              <div className="cor-body">
                <div className="cor-usos"><strong>Quando usar</strong> Missas de Requiem (Ofício dos Mortos) e Dia de Finados (2/Nov), conforme tradição pré-conciliar e permissão do bispo. Simboliza luto e morte. Hoje pode ser substituído pelo roxo.</div>
              </div>
            </div>
          </div>
        </div>
      </section>
      <section className="secao" id="festas">
        <div>
          <div className="section-label">Calendário</div>
          <h2>As <em>Festas</em> Litúrgicas</h2>
          <p className="section-lead">As celebrações do Ano Litúrgico se dividem em festas fixas (sempre na mesma data) e festas móveis (que variam conforme a Páscoa). Além disso, classificam-se em três graus: Solenidade, Festa e Memória.</p>
          <div>
            <div className="stat-card">
              <div className="stat-num">Solenidade</div>
              <div className="stat-label">Grau máximo</div>
              <div className="stat-desc">As celebrações mais importantes. Têm I e II Vésperas, Ofício de Leituras próprio, Glória e Credo na Missa. Ex.: Páscoa, Natal, Pentecostes, Corpus Christi.</div>
            </div>
            <div className="stat-card">
              <div className="stat-num">Festa</div>
              <div className="stat-label">Grau intermediário</div>
              <div className="stat-desc">Celebrações importantes mas sem o peso de solenidade. Têm Glória na Missa mas não têm I Vésperas (exceto festas do Senhor em domingo). Ex.: São João Batista, São Pedro e Paulo.</div>
            </div>
            <div className="stat-card">
              <div className="stat-num">Memória</div>
              <div className="stat-label">Obrigatória ou Facultativa</div>
              <div className="stat-desc">Celebração de santos. Obrigatórias prevalecem sobre o Tempo Comum; facultativas podem ser omitidas. Compõem a maior parte do Calendário Romano.</div>
            </div>
            <div className="stat-card reveal-delay-4">
              <div className="stat-num">Feria</div>
              <div className="stat-label">Dia comum</div>
              <div className="stat-desc">Dias sem festa especial. As férias privilegiadas (Cinzas, Semana Santa) prevalecem sobre qualquer memória facultativa. Os domingos prevalecem sobre festas.</div>
            </div>
          </div>
          <div className="festas-layout">
            <div className="festas-col">
              <h3>Festas Móveis <em>(dependem da Páscoa)</em></h3>
              <div className="feast-list">
                <div className="feast-item">
                  <div className="feast-date-badge"><span className="fd-day">-46</span><span className="fd-month">dias</span></div>
                  <div className="feast-info">
                    <div className="feast-name">4ª feira de Cinzas</div>
                    <div className="feast-desc">Início da Quaresma. Imposição das cinzas. Jejum e abstinência.</div>
                  </div>
                </div>
                <div className="feast-item">
                  <div className="feast-date-badge"><span className="fd-day">-7</span><span className="fd-month">dias</span></div>
                  <div className="feast-info">
                    <div className="feast-name">Domingo de Ramos</div>
                    <div className="feast-desc">Início da Semana Santa. Procissão com palmas e bênção dos ramos.</div>
                  </div>
                </div>
                <div className="feast-item">
                  <div className="feast-date-badge"><span className="fd-day">-3</span><span className="fd-month">dias</span></div>
                  <div className="feast-info">
                    <div className="feast-name">Quinta-Feira Santa</div>
                    <div className="feast-desc">Missa da Ceia do Senhor. Lava-pés. Adoração ao Santíssimo.</div>
                  </div>
                </div>
                <div className="feast-item">
                  <div className="feast-date-badge"><span className="fd-day">-2</span><span className="fd-month">dias</span></div>
                  <div className="feast-info">
                    <div className="feast-name">Sexta-Feira Santa</div>
                    <div className="feast-desc">Celebração da Paixão. Adoração da Cruz. Dia de jejum obrigatório.</div>
                  </div>
                </div>
                <div className="feast-item">
                  <div className="feast-date-badge"><span className="fd-day">P</span><span className="fd-month">Páscoa</span></div>
                  <div className="feast-info">
                    <div className="feast-name">Domingo de Páscoa</div>
                    <div className="feast-desc">A festa das festas. Ressurreição do Senhor. Coração do Ano Litúrgico.</div>
                  </div>
                </div>
                <div className="feast-item">
                  <div className="feast-date-badge"><span className="fd-day">+39</span><span className="fd-month">dias</span></div>
                  <div className="feast-info">
                    <div className="feast-name">Ascensão do Senhor</div>
                    <div className="feast-desc">Subida de Cristo aos céus. Solenidade (Quinta ou Domingo, conforme conferência episcopal).</div>
                  </div>
                </div>
                <div className="feast-item">
                  <div className="feast-date-badge"><span className="fd-day">+49</span><span className="fd-month">dias</span></div>
                  <div className="feast-info">
                    <div className="feast-name">Pentecostes</div>
                    <div className="feast-desc">Descida do Espírito Santo. “Aniversário” da Igreja. Cor: vermelho.</div>
                  </div>
                </div>
                <div className="feast-item">
                  <div className="feast-date-badge"><span className="fd-day">+56</span><span className="fd-month">dias</span></div>
                  <div className="feast-info">
                    <div className="feast-name">Santíssima Trindade</div>
                    <div className="feast-desc">1º domingo após Pentecostes. Contemplação do mistério trinitário.</div>
                  </div>
                </div>
                <div className="feast-item">
                  <div className="feast-date-badge"><span className="fd-day">+60</span><span className="fd-month">dias</span></div>
                  <div className="feast-info">
                    <div className="feast-name">Corpus Christi</div>
                    <div className="feast-desc">Solenidade do Corpo e Sangue de Cristo. Procissão eucarística solene.</div>
                  </div>
                </div>
                <div className="feast-item">
                  <div className="feast-date-badge"><span className="fd-day">+68</span><span className="fd-month">dias</span></div>
                  <div className="feast-info">
                    <div className="feast-name">Sagrado Coração de Jesus</div>
                    <div className="feast-desc">Solenidade. Sexta-feira após Corpus Christi. Consagração do mundo.</div>
                  </div>
                </div>
              </div>
            </div>
            <div className="festas-col">
              <h3>Festas Fixas <em>(sempre na mesma data)</em></h3>
              <div className="feast-list">
                <div className="feast-item">
                  <div className="feast-date-badge"><span className="fd-day">01</span><span className="fd-month">Jan</span></div>
                  <div className="feast-info">
                    <div className="feast-name">Santa Maria, Mãe de Deus</div>
                    <div className="feast-desc">Solenidade. Dia Mundial da Paz. Abertura do Ano Civil sob proteção de Maria.</div>
                  </div>
                </div>
                <div className="feast-item">
                  <div className="feast-date-badge"><span className="fd-day">06</span><span className="fd-month">Jan</span></div>
                  <div className="feast-info">
                    <div className="feast-name">Epifania do Senhor</div>
                    <div className="feast-desc">Manifestação de Cristo aos gentios (os Magos). Bênção do ouro, incenso e mirra.</div>
                  </div>
                </div>
                <div className="feast-item">
                  <div className="feast-date-badge"><span className="fd-day">02</span><span className="fd-month">Fev</span></div>
                  <div className="feast-info">
                    <div className="feast-name">Apresentação do Senhor</div>
                    <div className="feast-desc">“Candelária”. Procissão com velas. Encontro de Cristo com Simeão.</div>
                  </div>
                </div>
                <div className="feast-item">
                  <div className="feast-date-badge"><span className="fd-day">25</span><span className="fd-month">Mar</span></div>
                  <div className="feast-info">
                    <div className="feast-name">Anunciação do Senhor</div>
                    <div className="feast-desc">Solenidade. Gabriel anuncia a Maria. 9 meses antes do Natal.</div>
                  </div>
                </div>
                <div className="feast-item">
                  <div className="feast-date-badge"><span className="fd-day">24</span><span className="fd-month">Jun</span></div>
                  <div className="feast-info">
                    <div className="feast-name">Natividade de João Batista</div>
                    <div className="feast-desc">Solenidade. A única natividade de santo celebrada no calendário universal.</div>
                  </div>
                </div>
                <div className="feast-item">
                  <div className="feast-date-badge"><span className="fd-day">29</span><span className="fd-month">Jun</span></div>
                  <div className="feast-info">
                    <div className="feast-name">Ss. Pedro e Paulo</div>
                    <div className="feast-desc">Solenidade dos Príncipes dos Apóstolos, pilares da Igreja. Cor: Vermelho.</div>
                  </div>
                </div>
                <div className="feast-item">
                  <div className="feast-date-badge"><span className="fd-day">15</span><span className="fd-month">Ago</span></div>
                  <div className="feast-info">
                    <div className="feast-name">Assunção de Nossa Senhora</div>
                    <div className="feast-desc">Solenidade. Dogma definido por Pio XII em 1950. Feriado em muitos países.</div>
                  </div>
                </div>
                <div className="feast-item">
                  <div className="feast-date-badge"><span className="fd-day">12</span><span className="fd-month">Out</span></div>
                  <div className="feast-info">
                    <div className="feast-name">Nossa Sra. Aparecida (BR)</div>
                    <div className="feast-desc">Solenidade no Brasil. Feriado nacional. Padroeira do Brasil.</div>
                  </div>
                </div>
                <div className="feast-item">
                  <div className="feast-date-badge"><span className="fd-day">01</span><span className="fd-month">Nov</span></div>
                  <div className="feast-info">
                    <div className="feast-name">Todos os Santos</div>
                    <div className="feast-desc">Solenidade. Celebração de todos os santos, nomeados ou anônimos.</div>
                  </div>
                </div>
                <div className="feast-item">
                  <div className="feast-date-badge"><span className="fd-day">08</span><span className="fd-month">Dez</span></div>
                  <div className="feast-info">
                    <div className="feast-name">Imaculada Conceição</div>
                    <div className="feast-desc">Solenidade. Dogma definido por Pio IX em 1854. Feriado em muitos países.</div>
                  </div>
                </div>
                <div className="feast-item">
                  <div className="feast-date-badge"><span className="fd-day">25</span><span className="fd-month">Dez</span></div>
                  <div className="feast-info">
                    <div className="feast-name">Natividade do Senhor</div>
                    <div className="feast-desc">Natal. Solenidade. Três Missas: Galo, Aurora e do Dia.</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
      <section className="secao" id="ciclos">
        <div>
          <div className="section-label">Lecionário</div>
          <h2>Os <em>Ciclos</em> Litúrgicos</h2>
          <p className="section-lead">O Lecionário Romano organiza a proclamação das Escrituras em ciclos anuais, garantindo que ao longo de três anos o povo ouça os quatro evangelhos e a maior parte da Bíblia.</p>
          <div className="ciclos-grid">
            <div className="ciclo-card">
              <div className="ciclo-letra">A</div>
              <div className="ciclo-nome">Ciclo A</div>
              <div className="ciclo-evangelista">Evangelho de Mateus</div>
              <div className="ciclo-desc">Mateus apresenta Jesus como o novo Moisés, o Messias prometido a Israel. Ênfase no Sermão da Montanha e nas parábolas do Reino. Anos divisíveis por 3.</div>
              <SeloCiclo ciclo="A" />
            </div>
            <div className="ciclo-card">
              <div className="ciclo-letra">B</div>
              <div className="ciclo-nome">Ciclo B</div>
              <div className="ciclo-evangelista">Evangelho de Marcos</div>
              <div className="ciclo-desc">Marcos — o mais breve e dinâmico — apresenta Jesus como o Filho de Deus que age com poder. Suplementado pelo capítulo 6 de João (Pão da Vida). Anos: resto 1 na divisão por 3.</div>
              <SeloCiclo ciclo="B" />
            </div>
            <div className="ciclo-card">
              <div className="ciclo-letra">C</div>
              <div className="ciclo-nome">Ciclo C</div>
              <div className="ciclo-evangelista">Evangelho de Lucas</div>
              <div className="ciclo-desc">Lucas, o evangelista da misericórdia, apresenta Jesus como o Salvador de todos, especialmente dos pobres e excluídos. O Pai Misericordioso, o Filho Pródigo, Zaqueu. Anos: resto 2.</div>
              <SeloCiclo ciclo="C" />
            </div>
          </div>
          <div>
            <p><strong>João (4º Evangelho):</strong> É proclamado em todos os ciclos nos momentos mais solenes: durante a Quaresma, o Tríduo Pascal, o Tempo Pascal e nas solenidades maiores. Não tem um ciclo exclusivo por sua profundidade teológica que transcende os ciclos sinóticos.</p>
          </div>
          <h3>O <em>Saltério</em> das 4 Semanas</h3>
          <p className="section-lead">A Liturgia das Horas é organizada em quatro semanas de salmos, que se repetem ao longo do ano. Cada domingo indica a semana do saltério correspondente:</p>
          <div className="salterio-grid">
            <div className="salterio-card">
              <div className="salterio-num">I</div>
              <div className="salterio-desc">1ª, 5ª, 9ª, 13ª... semana do Tempo Comum. Também nas solenidades e festas que caem nestas semanas.</div>
            </div>
            <div className="salterio-card">
              <div className="salterio-num">II</div>
              <div className="salterio-desc">2ª, 6ª, 10ª, 14ª... semana. O saltério se renova a cada quatro semanas, assegurando variação nas orações.</div>
            </div>
            <div className="salterio-card">
              <div className="salterio-num">III</div>
              <div className="salterio-desc">3ª, 7ª, 11ª, 15ª... semana. Os 150 salmos são distribuídos pelas 4 semanas e 7 horas canônicas do dia.</div>
            </div>
            <div className="salterio-card">
              <div className="salterio-num">IV</div>
              <div className="salterio-desc">4ª, 8ª, 12ª, 16ª... semana. Ao fim da 4ª semana, reinicia-se do saltério I, em ciclo perpétuo.</div>
            </div>
          </div>
        </div>
      </section>
      <section className="secao" id="oficio">
        <div>
          <div className="section-label">Oração da Igreja</div>
          <h2>O <em>Ofício Divino</em> — Liturgia das Horas</h2>
          <p className="section-lead">A Liturgia das Horas (ou Ofício Divino) é a oração pública e oficial da Igreja Católica. Santifica as diversas horas do dia e da noite, prolongando o louvor eucarístico ao longo de todo o dia. É obrigatória para clérigos e religiosos; recomendada a todos os fiéis.</p>
          <div className="oficio-grid">
            <div className="oficio-card">
              <div className="oficio-hora">Vigílias / Matinas</div>
              <div className="oficio-pt">Ofício de Leituras</div>
              <div className="oficio-range"><i className="fas fa-moon" aria-hidden="true"></i> A qualquer hora</div>
              <div className="oficio-desc">O Ofício de Leituras pode ser rezado a qualquer hora. Contém hinos, salmos, leituras bíblicas longas e patrísticas. Nas vigílias, precede Laudes à noite.</div>
            </div>
            <div className="oficio-card">
              <div className="oficio-hora">Laudes</div>
              <div className="oficio-pt">Oração da Manhã</div>
              <div className="oficio-range"><i className="fas fa-sun" aria-hidden="true"></i> 06:00 — 09:00</div>
              <div className="oficio-desc">A “hora principal” da manhã. Santifica o início do dia. Contém salmos laudatórios, cântico de Zacarias (Benedictus), intercessões e o Pai-Nosso. É considerado, com Vésperas, o eixo do Ofício.</div>
            </div>
            <div className="oficio-card">
              <div className="oficio-hora">Hora Intermédia</div>
              <div className="oficio-pt">Tércia · Sexta · Noa</div>
              <div className="oficio-range"><i className="fas fa-cloud-sun" aria-hidden="true"></i> 09:00 — 18:00</div>
              <div className="oficio-desc">Três pequenas horas que distribuem a oração ao longo do dia: Tércia (9h), Sexta (12h) e Noa (15h). Em uso regular, escolhe-se a que mais se aproxima da hora atual. São breves e práticas.</div>
            </div>
            <div className="oficio-card">
              <div className="oficio-hora">Vésperas</div>
              <div className="oficio-pt">Oração da Tarde</div>
              <div className="oficio-range"><i className="fas fa-cloud-sun-rain" aria-hidden="true"></i> 18:00 — 21:00</div>
              <div className="oficio-desc">Segunda “hora principal” do Ofício. Celebra o pôr do sol e o fim do dia como imagem da entrega de Cristo na Cruz. Contém o Magnificat de Maria. O incenso é oferecido neste horário.</div>
            </div>
            <div className="oficio-card">
              <div className="oficio-hora">Completas</div>
              <div className="oficio-pt">Oração da Noite</div>
              <div className="oficio-range"><i className="fas fa-moon" aria-hidden="true"></i> 21:00 — 00:00</div>
              <div className="oficio-desc">Última oração do dia, antes do repouso. Contém o Cântico de Simeão (Nunc Dimittis): “Agora, Senhor, podes deixar teu servo partir em paz...”. Termina com a Antífona mariana da estação.</div>
            </div>
          </div>
          <div>
            <h4>Antífonas Marianas das Estações</h4>
            <p>Ao fim de Completas, a Igreja entoa uma das quatro antífonas marianas conforme o tempo litúrgico:</p>
            <div>
              <div><strong>Advento ao 2 Fev</strong> <em>Alma Redemptoris Mater</em></div>
              <div><strong>2 Fev à Quarta-Feira Santa</strong> <em>Ave Regina Caelorum</em></div>
              <div><strong>Tempo Pascal</strong> <em>Regina Caeli Laetare</em></div>
              <div><strong>Tempo Comum</strong> <em>Salve Regina</em></div>
            </div>
          </div>
        </div>
      </section>
      <section className="secao" id="devocoes">
        <div>
          <div className="section-label">Piedade Popular</div>
          <h2>Devoções do <em>Ano Litúrgico</em></h2>
          <p className="section-lead">A liturgia é enriquecida pela piedade popular e pelos sacramentais — ritos abençoados pela Igreja que dispõem os fiéis para receber a graça dos sacramentos e santificam os momentos da vida.</p>
          <div className="devocoes-grid">
            <div className="devocao-card">
              <div className="devocao-icon"><i className="fas fa-leaf" aria-hidden="true"></i></div>
              <div className="devocao-nome">Coroa do Advento</div>
              <div className="devocao-desc">Quatro velas representam os quatro domingos do Advento: três roxas (esperança, fé, alegria) e uma rosa (Gaudete). Uma é acesa a cada domingo.</div>
            </div>
            <div className="devocao-card">
              <div className="devocao-icon"><i className="fas fa-star" aria-hidden="true"></i></div>
              <div className="devocao-nome">Presépio</div>
              <div className="devocao-desc">Tradição originada com São Francisco de Assis (1223). A encenação do Natal é sacramental que auxilia a contemplação do mistério da Encarnação durante o Tempo do Natal.</div>
            </div>
            <div className="devocao-card">
              <div className="devocao-icon"><i className="fas fa-fire" aria-hidden="true"></i></div>
              <div className="devocao-nome">Cinzas</div>
              <div className="devocao-desc">Sinal de penitência e mortalidade. As cinzas dos ramos do ano anterior são impostas com as palavras: “Converte-te e crê no Evangelho” ou “Lembra-te que és pó...”.</div>
            </div>
            <div className="devocao-card">
              <div className="devocao-icon"><i className="fas fa-cross" aria-hidden="true"></i></div>
              <div className="devocao-nome">Via Sacra</div>
              <div className="devocao-desc">14 estações meditando a Paixão de Cristo, do julgamento ao sepulcro. Prática especialmente quaresmal, com indulgência plenária concedida pela Igreja.</div>
            </div>
            <div className="devocao-card">
              <div className="devocao-icon"><i className="fas fa-hands-praying" aria-hidden="true"></i></div>
              <div className="devocao-nome">Santo Rosário</div>
              <div className="devocao-nome">Outubro — Mês do Rosário</div>
              <div className="devocao-desc">Meditação dos mistérios de Cristo e Maria por meio de 20 mistérios distribuídos em quatro grupos: Gozosos, Luminosos, Dolorosos e Gloriosos.</div>
            </div>
            <div className="devocao-card">
              <div className="devocao-icon"><i className="fas fa-wheat-awn" aria-hidden="true"></i></div>
              <div className="devocao-nome">Procissão de Corpus Christi</div>
              <div className="devocao-desc">Procissão solene com o Santíssimo Sacramento pelas ruas, com tapetes floridos. Manifesta publicamente a fé na presença real de Cristo na Eucaristia.</div>
            </div>
            <div className="devocao-card">
              <div className="devocao-icon"><i className="fas fa-heart" aria-hidden="true"></i></div>
              <div className="devocao-nome">Sagrado Coração de Jesus</div>
              <div className="devocao-nome">Junho — Mês do Sagrado Coração</div>
              <div className="devocao-desc">Aparições a Santa Margarida Maria Alacoque (século XVII). Consagração das famílias. A entronização da imagem do Sagrado Coração nos lares.</div>
            </div>
            <div className="devocao-card">
              <div className="devocao-icon"><i className="fas fa-skull" aria-hidden="true"></i></div>
              <div className="devocao-nome">Finados e Sufrágio</div>
              <div className="devocao-nome">1–2 de novembro</div>
              <div className="devocao-desc">Dia de Todos os Santos (1/Nov) e Dia dos Fiéis Defuntos (2/Nov). Visita aos cemitérios, orações pelas almas do Purgatório, indulgências por sufrágio.</div>
            </div>
          </div>
        </div>
      </section>
      <section className="secao" id="tabela">
        <div>
          <div className="section-label">Referência</div>
          <h2>Calendário <em>Atual</em></h2>
          <p className="section-lead">Datas calculadas automaticamente para o ano em curso, com destaque para o período presente.</p>
          <TabelaAnoLiturgico />
        </div>
      </section>
      <section className="cta-section" id="cta">
        <div>
          <h2>Viva o Ano Litúrgico <em>profundamente</em></h2>
          <p>Explore a Liturgia Diária, o Santo do Dia e muito mais no Liturgia.br</p>
          <div className="cta-btns"><Link className="cta-btn primary" href="/liturgia"><i className="fas fa-book-open" aria-hidden="true"></i> Liturgia de Hoje</Link> <Link className="cta-btn secondary" href="/santo-do-dia"><i className="fas fa-hands-praying" aria-hidden="true"></i> Santo do Dia</Link> <Link className="cta-btn secondary" href="/"><i className="fas fa-house" aria-hidden="true"></i> Página Inicial</Link></div>
        </div>
      </section>
      </div>
    </>
  );
}
