/** Direitos autorais dos textos litúrgicos, no fim da Liturgia das Horas. */
export function DireitosAutorais() {
  return (
    <section className="horas__direitos" aria-labelledby="direitos-titulo">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/img/cnbb.png" alt="CNBB, Conferência Nacional dos Bispos do Brasil" width={480} height={436} loading="lazy" decoding="async" />
      <div>
        <h2 id="direitos-titulo">Direitos autorais dos textos litúrgicos</h2>
        <p lang="it">© Amministrazione del Patrimonio della Santa Sede Apostolica</p>
        <p lang="it">© Dicastero per la Comunicazione – Libreria Editrice Vaticana</p>
        <p>A tradução dos textos litúrgicos pertence à © Conferência Nacional dos Bispos do Brasil (CNBB), utilizada mediante licença.</p>
      </div>
    </section>
  );
}
