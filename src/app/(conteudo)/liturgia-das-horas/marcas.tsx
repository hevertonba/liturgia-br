import { Fragment, type ReactNode } from "react";

// Marcas do breviário: V. e R. (versículo e resposta), * e † (pausas), números de versículo ("–2", "=12").
export function marcar(linha: string): ReactNode[] {
  const nos: ReactNode[] = [];
  let resto = linha;
  const inicio = /^([–=-])(\d+(?:,\d+)?)\s+/.exec(resto);
  if (inicio) {
    nos.push(<sup key="n" className="horas__vers">{inicio[2]}</sup>);
    resto = resto.slice(inicio[0].length);
  } else if (/^– /.test(resto)) {
    nos.push(<span key="t" className="horas__pausa">– </span>);
    resto = resto.slice(2);
  }
  const papel = /^(V\.|R\.)\s*/.exec(resto);
  if (papel) {
    nos.push(<b key="p" className="horas__rubrica">{papel[1]} </b>);
    resto = resto.slice(papel[0].length);
  }
  resto.split(/([*†]|\(R\.\)|\bR\.$)/).forEach((pedaco, i) => {
    if (!pedaco) return;
    nos.push(/^([*†]|\(R\.\)|R\.)$/.test(pedaco) ? <span key={i} className="horas__pausa">{pedaco}</span> : <Fragment key={i}>{pedaco}</Fragment>);
  });
  return nos;
}

export function Linhas({ texto }: { texto: string }) {
  return (
    <>
      {texto.split(/\n\s*\n/).map((bloco, b) => (
        <p key={b} className={/^\(.*\)$/.test(bloco.trim()) ? "horas__nota" : undefined}>
          {bloco.split("\n").map((linha, i) => (
            <Fragment key={i}>
              {i ? <br /> : null}
              {marcar(linha)}
            </Fragment>
          ))}
        </p>
      ))}
    </>
  );
}

