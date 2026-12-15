import { Insignias } from "./insignias";

// Conteúdo convertido de liturgia-br.blogspot.com/p/episcopado.html
// (scripts/migracao/html-para-tsx.mjs) e revisado manualmente.
export default function Conteudo() {
  return (
    <>
      <header className="ed-abertura">
        <div className="ed-abertura__icone" aria-hidden="true"><i className="fas fa-crown"></i></div>
        <h1>O Episcopado</h1>
        <p className="ed-latim">A Plenitude do Sacerdócio e as Insígnias do Pastor</p>
      </header>
      <div>
        <section className="theology-section">
          <h2>A Sucessão Apostólica</h2>
          <p><span className="ed-capitular-letra">O</span> Sacramento da Ordem possui três graus: o Diaconato (para o serviço), o Presbiterado (os padres, para o ministério) e o <strong>Episcopado</strong> (os Bispos, para o sumo sacerdócio e o pastoreio). O Bispo não é apenas um “padre com um cargo administrativo maior”; ele recebeu a <em>plenitude</em> do Sacramento da Ordem.</p>
          <p>Pela Consagração Episcopal, o Bispo torna-se um legítimo sucessor dos Doze Apóstolos. Ele recebe, de forma ininterrupta através da imposição das mãos (Sucessão Apostólica), a tríplice missão de Cristo: <strong>Ensinar</strong> (Magistério), <strong>Santificar</strong> (celebrar e administrar todos os sacramentos, sendo o ministro originário da Crisma e o único da Ordem) e <strong>Governar</strong> a Igreja local (sua Diocese).</p>
          <h3 className="graus-titulo">Os Graus dentro do Episcopado</h3>
          <p className="graus-intro">Embora sacramentalmente todo bispo seja igual, jurisdicionalmente (em termos de governo) existem distinções de honra e função:</p>
          <div className="hierarchy-grid">
            <div className="hier-card">
              <h4>O Bispo (e Arcebispo)</h4>
              <p>O Bispo governa uma Diocese. O <strong>Arcebispo</strong> governa uma Arquidiocese (uma diocese principal) e preside uma Província Eclesiástica, orientando os bispos sufragâneos ao seu redor.</p>
            </div>
            <div className="hier-card cardinal">
              <h4>O Cardeal</h4>
              <p>Título de altíssima honra (“Príncipes da Igreja”). São bispos escolhidos diretamente pelo Papa para auxiliá-lo no governo da Igreja universal e, acima de tudo, para eleger o novo Papa no Conclave. Vestem-se de vermelho-escarlate, simbolizando a disposição de derramar o próprio sangue pela fé.</p>
            </div>
            <div className="hier-card pope">
              <h4>O Papa</h4>
              <p>O Bispo de Roma. Como sucessor direto de São Pedro, o Papa é o Vigário de Cristo na terra. Ele é o Princípio visível e o fundamento da unidade da Igreja Católica, possuindo poder supremo, pleno, imediato e universal.</p>
            </div>
          </div>
        </section>
        <section className="insignia-section">
          <h2>As Insígnias Episcopais</h2>
          <p>Sinais visíveis da autoridade invisível concedida pelo Espírito Santo.</p>
          <Insignias />
          
        </section>
      </div>
    </>
  );
}
