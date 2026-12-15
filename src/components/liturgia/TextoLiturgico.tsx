import type { ReactNode } from "react";
import {
  SIGNIFICADO_DAS_SIGLAS,
  siglasUsadas,
  type Bloco,
  type SecaoLiturgica,
} from "@/lib/texto-liturgico";

function linha(texto: string): ReactNode {
  return texto.split(/(\[\[[^\]]+\]\]|__[^_]+__)/).map((parte, j) => {
    if (parte.startsWith("[[")) return <span key={j} className="lt-rubrica-inline">{parte.slice(2, -2)}</span>;
    if (parte.startsWith("__")) return <em key={j}>{parte.slice(2, -2)}</em>;
    return parte;
  });
}

/** Converte a marcação dos textos ([[rubrica]], __itálico__, \n) em elementos. Cada verso é uma linha. */
function trechos(texto: string): ReactNode {
  const linhas = texto.split("\n");
  if (linhas.length === 1) return linha(texto);
  return linhas.map((l, i) => (
    <span key={i} className="lt-linha">
      {linha(l)}
    </span>
  ));
}

function SiglaFala({ sigla }: { sigla: string }) {
  return (
    <abbr className="lt-sigla" title={SIGNIFICADO_DAS_SIGLAS[sigla]}>
      {sigla}
    </abbr>
  );
}

function BlocoLiturgico({ bloco, nivelTitulo }: { bloco: Bloco; nivelTitulo: "h2" | "h3" }) {
  switch (bloco.t) {
    case "titulo": {
      const Titulo = nivelTitulo;
      return (
        <Titulo className="lt-titulo" id={bloco.id}>
          {bloco.texto}
        </Titulo>
      );
    }
    case "rubrica":
      return (
        <p className="lt-rubrica">
          {bloco.n ? <span className="lt-numero">{bloco.n}.</span> : null}
          {trechos(bloco.texto)}
        </p>
      );
    case "nota":
      return <p className="lt-nota">{trechos(bloco.texto)}</p>;
    case "separador":
      return <hr className="lt-separador" />;
    case "consagracao":
      return <p className="lt-consagracao">{trechos(bloco.texto)}</p>;
    case "fala": {
      const verso = bloco.texto.includes("\n");
      return (
        <div className={`lt-fala${bloco.povo ? " lt-povo" : ""}${verso ? " lt-verso" : ""}`}>
          {bloco.sigla ? <SiglaFala sigla={bloco.sigla} /> : <span className="lt-sigla" aria-hidden="true" />}
          <p>{trechos(bloco.texto)}</p>
        </div>
      );
    }
  }
}

/** Legenda das siglas que aparecem no texto. */
export function LegendaSiglas({ secoes }: { secoes: SecaoLiturgica[] }) {
  const siglas = siglasUsadas(secoes);
  if (!siglas.length) return null;
  return (
    <details className="lt-legenda">
      <summary>Legenda das siglas</summary>
      <dl>
        {siglas.map((s) => (
          <div key={s}>
            <dt>{s}</dt>
            <dd>{SIGNIFICADO_DAS_SIGLAS[s]}</dd>
          </div>
        ))}
      </dl>
    </details>
  );
}

/** Uma seção de texto litúrgico (uma oração eucarística, um momento do Ordinário). */
export function SecaoTextoLiturgico({
  secao,
  nivel = 2,
  depoisDoCabecalho,
}: {
  secao: SecaoLiturgica;
  nivel?: 1 | 2;
  depoisDoCabecalho?: ReactNode;
}) {
  const Titulo = nivel === 1 ? "h1" : "h2";
  return (
    <section className="lt-secao" id={secao.id} aria-labelledby={`${secao.id}-titulo`}>
      <header className="lt-cabecalho">
        <Titulo id={`${secao.id}-titulo`}>{secao.titulo}</Titulo>
        {secao.subtitulo ? <p className="lt-subtitulo">{secao.subtitulo}</p> : null}
        {secao.fonte ? <p className="lt-fonte">{secao.fonte}</p> : null}
      </header>
      {depoisDoCabecalho}
      <div className="lt-corpo">
        {secao.blocos.map((b, i) => (
          <BlocoLiturgico key={i} bloco={b} nivelTitulo={nivel === 1 ? "h2" : "h3"} />
        ))}
      </div>
    </section>
  );
}
