import type { Metadata } from "next";
import { PaginaEditorial, metadadosDaPagina } from "@/components/editorial/PaginaEditorial";
import { ORDINARIO, type BlocoDoOrdinario } from "@/lib/ordinario-das-horas";
import { Linhas } from "../marcas";
import "../pagina.css";
import "./pagina.css";

export const metadata: Metadata = metadadosDaPagina(
  "/liturgia-das-horas/ordinario",
  "Ordinário da Liturgia das Horas: a estrutura de cada Hora (Invitatório, Ofício das Leituras, Laudes, Hora Média, Vésperas e Completas), com as rubricas e os textos fixos.",
);

const RESUMO: Record<string, string> = {
  invitatorio: "Abre a oração do dia, antes da primeira Hora rezada.",
  "oficio-das-leituras": "Salmos, duas leituras e, nos dias festivos, o Te Deum.",
  laudes: "Oração da manhã, com o Cântico de Zacarias (Benedictus).",
  "hora-media": "Terça, Sexta ou Noa: uma pausa breve durante o dia.",
  vesperas: "Oração da tarde, com o Cântico de Maria (Magnificat).",
  completas: "Oração da noite, antes do descanso, com o Cântico de Simeão.",
};

function Bloco({ b }: { b: BlocoDoOrdinario }) {
  switch (b.t) {
    case "secao":
      return <h3 className="ord-secao">{b.x}</h3>;
    case "salmo":
      return <h4 className="ord-salmo">{b.x}</h4>;
    case "titulo":
      return <p className="ord-titulo">{b.x}</p>;
    case "epigrafe":
      return <p className="ord-epigrafe">{b.x}</p>;
    case "rotulo":
      return <p className="ord-rotulo">{b.x}</p>;
    case "rubrica":
      return <p className="ord-rubrica">{b.x}</p>;
    case "latim":
      return (
        <details className="ord-latim">
          <summary>Em latim</summary>
          <div className="horas__linhas">
            <Linhas texto={b.x} />
          </div>
        </details>
      );
    default:
      return (
        <div className="horas__linhas ord-texto">
          <Linhas texto={b.x} />
        </div>
      );
  }
}

export default function Pagina() {
  return (
    <PaginaEditorial classe="pg-horas pg-ordinario" trilha={[{ rotulo: "Espiritualidade" }, { rotulo: "Liturgia das Horas", href: "/liturgia-das-horas" }, { rotulo: "Ordinário" }]}>
      <header className="ed-abertura">
        <p className="ed-sobretitulo">Liturgia das Horas</p>
        <h1>Ordinário da Liturgia das Horas</h1>
        <p className="ed-lead">
          A parte fixa de cada Hora: a ordem em que tudo se reza, as orientações (em vermelho) e os textos que não mudam. O que varia a cada dia (hinos, salmos,
          leituras e orações) está na <a href="/liturgia-das-horas">Liturgia das Horas de hoje</a>.
        </p>
      </header>

      <nav id="partes" className="ord-indice" aria-label="Partes do Ordinário">
        {ORDINARIO.map((p) => (
          <a key={p.id} href={`#${p.id}`}>
            <strong>{p.nome}</strong>
            <span>{RESUMO[p.id]}</span>
          </a>
        ))}
      </nav>

      <div className="ord-legenda">
        <p>
          <b className="horas__rubrica">V.</b> versículo, dito por quem preside · <b className="horas__rubrica">R.</b> resposta de todos ·{" "}
          <span className="horas__pausa">*</span> pausa no meio do verso · <span className="horas__pausa">†</span> pausa menor, antes do asterisco
        </p>
      </div>

      {ORDINARIO.map((p) => (
        <section key={p.id} id={p.id} className="horas__texto ord-parte" aria-labelledby={`${p.id}-titulo`}>
          <h2 id={`${p.id}-titulo`} className="horas__nome">
            {p.nome}
          </h2>
          {p.blocos.map((b, i) => (
            <Bloco key={i} b={b} />
          ))}
          <p className="ord-voltar">
            <a href="#partes">↑ Voltar às partes</a>
            {p.id !== "invitatorio" ? (
              <a href={`/liturgia-das-horas?hora=${p.id === "oficio-das-leituras" ? "oficio" : p.id === "hora-media" ? "sexta" : p.id}`}>Rezar {p.nome === "Hora Média" ? "a Hora Média" : p.nome === "Ofício das Leituras" ? "o Ofício das Leituras" : `as ${p.nome}`} de hoje →</a>
            ) : null}
          </p>
        </section>
      ))}

      <p className="horas__fonte">Textos litúrgicos: tradução oficial da CNBB (Conferência Nacional dos Bispos do Brasil).</p>
    </PaginaEditorial>
  );
}
