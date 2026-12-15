import { GrupoAbas, ListaAbas, PainelAba } from "@/components/editorial/Abas";
import { LeitorDocumento } from "@/components/editorial/LeitorDocumento";

// Conteúdo convertido de liturgia-br.blogspot.com/p/livros-liturgicos.html
// (scripts/migracao/html-para-tsx.mjs) e revisado manualmente.
export default function Conteudo() {
  return (
    <>
      <header className="ed-abertura">
        <p className="ed-sobretitulo">Acervo Sagrado</p>
        <h1>Livros Litúrgicos</h1>
        <p className="ed-latim">Fons et Culmen — A fonte e o ápice.</p>
      </header>
      <GrupoAbas inicial="intro" ids={["intro","missal","lecionario","evangeliario","horas","rituais","pontifical"]} className="livros">
      <ListaAbas vertical rotulo="Livros litúrgicos" abas={[{"id":"intro","rotulo":"Introdução Geral","grupo":"Introibo"},{"id":"missal","rotulo":"O Missal Romano","grupo":"A Santa Missa"},{"id":"lecionario","rotulo":"O Lecionário","grupo":"A Santa Missa"},{"id":"evangeliario","rotulo":"O Evangeliário","grupo":"A Santa Missa"},{"id":"horas","rotulo":"Liturgia das Horas","grupo":"Ofício Divino"},{"id":"rituais","rotulo":"Ritual Romano","grupo":"Rituais & Pontificais"},{"id":"pontifical","rotulo":"Cerimonial dos Bispos","grupo":"Rituais & Pontificais"}]} />
      <div className="livros-conteudo">
        <PainelAba id="intro">
          <p>Na tradição da Igreja Católica, o livro litúrgico não é um simples objeto de uso prático, nem um mero roteiro de cerimônias. Ele é um <strong>sinal sacramental</strong>. O livro contém a memória viva da Igreja; é através dele que a <em>Lex Orandi</em> preserva e manifesta a <em>Lex Credendi</em>.</p>
          <p>Quando o ministro abre um livro sagrado, ele não lê suas próprias palavras, mas empresta sua voz à Esposa (a Igreja) para falar com o Esposo (Cristo). Cada página traduz séculos de tradição, concílios e orações dos santos.</p>
          <h3>A Estrutura Pós-Conciliar</h3>
          <p>Até o Concílio Vaticano II, a tendência era condensar tudo em grandes volumes únicos (como o antigo <em>Missale Romanum</em> que continha até as leituras). A reforma litúrgica desmembrou os livros para destacar funções e ministérios específicos:</p>
          <ul className="feature-list">
            <li><strong>Para o Sacerdote (Altar):</strong> O Missal Romano.</li>
            <li><strong>Para o Leitor/Diácono (Ambão):</strong> O Lecionário e o Evangeliário.</li>
            <li><strong>Para a Igreja orante:</strong> A Liturgia das Horas.</li>
            <li><strong>Para os Sacramentos:</strong> Os Rituais (para padres) e Pontificais (para bispos).</li>
          </ul>
          <div className="callout">
            <div className="callout-title">Rubrica Geral sobre o Trato</div>
            <p>“Os livros litúrgicos devem ser tratados com extremo cuidado e reverência, pois deles é proclamada a Palavra de Deus e proferida a oração da Igreja. Não se deve utilizá-los como pastas para folhas avulsas ou anotações.”</p>
          </div>
          <h3>Documento Fundacional</h3>
          <div className="grid-cards"><LeitorDocumento className="book-card missal" url="http://www.pnslourdes.com.br/download/missal_romano.pdf" titulo="Instrução Geral do Missal Romano">
              <span className="book-tag">Regulamento</span>
              <h4 className="book-title">IGMR</h4>
              <p className="book-desc">A Instrução Geral contém as normas e a teologia litúrgica do espaço sagrado, ministérios e da celebração eucarística.</p>
            </LeitorDocumento></div>
        </PainelAba>
        <PainelAba id="missal">
          <h2>O Missal Romano</h2>
          <span className="page-subtitle">Missale Romanum</span>
          <p>É o livro que contém todas as orações necessárias para a celebração da Santa Missa presidida pelo sacerdote no Altar. É o eixo central da oração da Igreja Latina, guiando desde o rito de entrada até a bênção final.</p>
          <p>Sua estrutura é dividida entre o <strong>Próprio do Tempo</strong> (Adventos, Quaresma, Páscoa), o <strong>Ordinário da Missa</strong> (as partes fixas e Orações Eucarísticas) e o <strong>Próprio dos Santos</strong> (festas específicas).</p>
          <img src="https://www.boanovacj.com.br/images/noticias/6118/bbead0f5c73e6727af59d453639b0b61.JPG" alt="Missal Romano" className="img-showcase" loading="lazy" decoding="async" referrerPolicy="no-referrer" />
          <h3>Acervo Digital</h3>
          <div className="grid-cards"><LeitorDocumento className="book-card missal" url="https://drive.google.com/file/d/1FyzTyIBuIBTn2rmNM_wWGe5uEVitEwm_/preview" titulo="Missal Romano">
              <span className="book-tag">Livro do Altar</span>
              <h4 className="book-title">Missal Romano</h4>
              <p className="book-desc">Contém o Ordinário da Missa, Orações Eucarísticas, Prefácios e todos os Ritos Próprios.</p>
            </LeitorDocumento></div>
        </PainelAba>
        <PainelAba id="lecionario">
          <h2>O Lecionário</h2>
          <span className="page-subtitle">Lectionarium Missalis</span>
          <p>Se o Missal é o livro do Altar, o Lecionário é o livro do <strong>Ambão</strong> (a mesa da Palavra). Ele contém os trechos da Sagrada Escritura previamente selecionados pela Igreja para serem proclamados na liturgia.</p>
          <div className="callout">
            <div className="callout-title">Dignidade da Proclamação</div>
            <p>A dignidade da Palavra de Deus exige que ela seja proclamada de um livro litúrgico próprio e belo. É considerado um abuso litúrgico fazer as leituras a partir de folhetos descartáveis, pedaços de papel ou aparelhos celulares.</p>
          </div>
          <h3>Coleção Pós-Conciliar</h3>
          <div className="grid-cards"><div className="book-card lecionario is-indisponivel">
              <span className="book-tag">Volume I</span>
              <h4 className="book-title">Dominical</h4>
              <p className="book-desc">Leituras para os Domingos e Solenidades, divididas nos ciclos Anuais A (Mateus), B (Marcos) e C (Lucas).</p>
              <p className="book-action">Em breve no acervo</p>
            </div> <div className="book-card lecionario is-indisponivel">
              <span className="book-tag">Volume II</span>
              <h4 className="book-title">Semanal</h4>
              <p className="book-desc">Leituras para os dias de semana (Férias) divididas em Anos Ímpar (I) e Par (II).</p>
              <p className="book-action">Em breve no acervo</p>
            </div> <div className="book-card lecionario is-indisponivel">
              <span className="book-tag">Volume III</span>
              <h4 className="book-title">Santoral</h4>
              <p className="book-desc">Leituras próprias e comuns para as memórias e festas dos Santos da Igreja.</p>
              <p className="book-action">Em breve no acervo</p>
            </div> <div className="book-card pontifical is-indisponivel">
              <span className="book-tag">Volume IV</span>
              <h4 className="book-title">Diversos</h4>
              <p className="book-desc">Textos bíblicos para Rituais, Sacramentos, Missas Votivas e diversas necessidades.</p>
              <p className="book-action">Em breve no acervo</p>
            </div></div>
        </PainelAba>
        <PainelAba id="evangeliario">
          <h2>O Evangeliário</h2>
          <span className="page-subtitle">Evangeliarium</span>
          <p>Dentre todos os livros litúrgicos, o <strong>Evangeliário</strong> ocupa o lugar de primazia. Ele é a representação litúrgica do próprio Cristo Mestre, a Palavra encarnada. Por isso, ele é o único livro que entra em procissão, é incensado, beijado e pode ser ladeado por velas.</p>
          <img src="https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQxfIh2XOQg69dld0RyTqnfwJwJRQsHzux6iA&s" alt="Evangeliário" className="img-showcase" loading="lazy" decoding="async" referrerPolicy="no-referrer" />
          <div className="callout">
            <div className="callout-title">Ministério Próprio</div>
            <p>A proclamação do Evangelho é ministério próprio do Diácono. Na sua ausência, cabe ao Sacerdote. Diferente das outras leituras, um leigo nunca pode proclamar o Evangelho durante a Santa Missa.</p>
          </div>
          <h3>Acervo Digital</h3>
          <div className="grid-cards"><div className="book-card evangeliario is-indisponivel">
              <span className="book-tag">Primazia</span>
              <h4 className="book-title">Evangeliário</h4>
              <p className="book-desc">O Livro Supremo contendo exclusivamente as perícopes dos quatro Evangelhos para os Domingos e Solenidades.</p>
              <p className="book-action">Em breve no acervo</p>
            </div></div>
        </PainelAba>
        <PainelAba id="horas">
          <h2>Liturgia das Horas</h2>
          <span className="page-subtitle">Ofício Divino (Liturgia Horarum)</span>
          <p>A oração pública e oficial da Igreja destinada a santificar as diversas horas do dia. Ao rezá-la, a Igreja cumpre o mandato apostólico de “orar sem cessar”. É estruturada principalmente no Saltério (Salmos), hinos, cânticos e leituras bíblicas e patrísticas.</p>
          <p>As duas “dobradiças” do Ofício são as <strong>Laudes</strong> (oração da manhã) e as <strong>Vésperas</strong> (oração da tarde/início da noite).</p>
          <h3>Os Quatro Volumes</h3>
          <div className="grid-cards"><div className="book-card horas is-indisponivel">
              <span className="book-tag">Volume I</span>
              <h4 className="book-title">{"Advento & Natal"}</h4>
              <p className="book-desc">Textos próprios para o ciclo da Encarnação do Senhor.</p>
              <p className="book-action">Em breve no acervo</p>
            </div> <div className="book-card horas is-indisponivel">
              <span className="book-tag">Volume II</span>
              <h4 className="book-title">{"Quaresma & Páscoa"}</h4>
              <p className="book-desc">Textos próprios para o ciclo da Redenção (do repouso pascal a Pentecostes).</p>
              <p className="book-action">Em breve no acervo</p>
            </div> <div className="book-card horas is-indisponivel">
              <span className="book-tag">Volume III</span>
              <h4 className="book-title">T. Comum (1 a 17)</h4>
              <p className="book-desc">Semanas iniciais do Tempo Comum.</p>
              <p className="book-action">Em breve no acervo</p>
            </div> <div className="book-card horas is-indisponivel">
              <span className="book-tag">Volume IV</span>
              <h4 className="book-title">T. Comum (18 a 34)</h4>
              <p className="book-desc">Semanas finais do Tempo Comum, rumo à solenidade de Cristo Rei.</p>
              <p className="book-action">Em breve no acervo</p>
            </div></div>
          <h3>Anexos do Ofício</h3>
          <div className="grid-cards"><div className="book-card horas is-indisponivel">
              <span className="book-tag">Martyrologium</span>
              <h4 className="book-title">Martirológio</h4>
              <p className="book-desc">O catálogo oficial dos santos e beatos da Igreja, proclamado no ofício e em assembléias monásticas.</p>
              <p className="book-action">Em breve no acervo</p>
            </div></div>
        </PainelAba>
        <PainelAba id="rituais">
          <h2>O Ritual Romano</h2>
          <span className="page-subtitle">Rituale Romanum</span>
          <p>Coleção de livros litúrgicos (separados em fascículos) utilizados por Presbíteros e Diáconos para a administração dos Sacramentos (exceto a Eucaristia e a Ordem) e os Sacramentais (bênçãos, exéquias, profissões religiosas).</p>
          <h3>{"Sacramentos & Sacramentais"}</h3>
          <div className="grid-cards"><LeitorDocumento className="book-card pontifical" url="https://www.liturgia.pt/rituais/Baptismo.pdf" titulo="Ritual do Batismo">
              <span className="book-tag">Iniciação</span>
              <h4 className="book-title">Batismo</h4>
              <p className="book-desc">Rito do Batismo para crianças e infantes, conduzindo-os à vida em Cristo.</p>
            </LeitorDocumento> <div className="book-card pontifical is-indisponivel">
              <span className="book-tag">Iniciação</span>
              <h4 className="book-title">R.I.C.A.</h4>
              <p className="book-desc">Ritual de Iniciação Cristã de Adultos (Catecumenato).</p>
              <p className="book-action">Em breve no acervo</p>
            </div> <LeitorDocumento className="book-card pontifical" url="https://paroquiadecascais.org/wp-content/uploads/2021/11/Uncao-dos-Enfermos-Ritual.pdf" titulo="Ritual da Unção">
              <span className="book-tag">Cura</span>
              <h4 className="book-title">Unção dos Enfermos</h4>
              <p className="book-desc">Ritos de assistência, comunhão para doentes e viático.</p>
            </LeitorDocumento> <div className="book-card pontifical is-indisponivel">
              <span className="book-tag">Vocação</span>
              <h4 className="book-title">Matrimônio</h4>
              <p className="book-desc">Ritos de união esponsalícia dentro e fora da Santa Missa.</p>
              <p className="book-action">Em breve no acervo</p>
            </div> <div className="book-card pontifical is-indisponivel">
              <span className="book-tag">Esperança</span>
              <h4 className="book-title">Exéquias</h4>
              <p className="book-desc">Ritos fúnebres e de encomendação, rezando pelo descanso dos fiéis defuntos.</p>
              <p className="book-action">Em breve no acervo</p>
            </div> <div className="book-card pontifical is-indisponivel">
              <span className="book-tag">Sacramental</span>
              <h4 className="book-title">Bênçãos</h4>
              <p className="book-desc">De Benedictionibus. Coletânea de bênçãos para pessoas, objetos e lugares.</p>
              <p className="book-action">Em breve no acervo</p>
            </div></div>
        </PainelAba>
        <PainelAba id="pontifical">
          <h2>Pontifical Romano</h2>
          <span className="page-subtitle">{"Pontificale Romanum & Caeremoniale Episcoporum"}</span>
          <p>Destinado primordialmente ao Bispo. Contém os ritos para os quais o episcopado é necessário, como a <strong>Ordenação</strong> (Diáconos, Presbíteros e Bispos), o Sacramento da <strong>Crisma</strong>, a Dedicação de Igrejas e Altares, e a Instituição de Ministérios.</p>
          <h3>Livros Episcopais</h3>
          <div className="grid-cards"><div className="book-card pontifical is-indisponivel">
              <span className="book-tag">Norma Episcopal</span>
              <h4 className="book-title">Cerimonial</h4>
              <p className="book-desc">O Caeremoniale Episcoporum regula as grandes liturgias estacionais e o protocolo litúrgico da Igreja Católica.</p>
              <p className="book-action">Em breve no acervo</p>
            </div> <div className="book-card pontifical is-indisponivel">
              <span className="book-tag">Ordem Sagrada</span>
              <h4 className="book-title">Ordenações</h4>
              <p className="book-desc">Ritos de ordenação de Bispos, Presbíteros e Diáconos.</p>
              <p className="book-action">Em breve no acervo</p>
            </div> <div className="book-card pontifical is-indisponivel">
              <span className="book-tag">Sacramento</span>
              <h4 className="book-title">Confirmação</h4>
              <p className="book-desc">Rito para a administração do sacramento do Crisma.</p>
              <p className="book-action">Em breve no acervo</p>
            </div></div>
        </PainelAba>
      </div>
      </GrupoAbas>
    </>
  );
}
