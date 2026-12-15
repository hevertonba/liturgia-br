"use client";

import { useState, useSyncExternalStore } from "react";
import { indulgenciasDeHoje, indulgenciasDoAno, proximasIndulgencias, type DiaDeIndulgencia } from "@/lib/indulgencias";
import { diasEntre } from "@/lib/calendario-liturgico";

const nada = () => () => {};
const hojeNoNavegador = () => new Date().toDateString();

const dataCurta = (d: Date) => d.toLocaleDateString("pt-BR", { day: "numeric", month: "short" }).replace(".", "");
const quando = (d: DiaDeIndulgencia) => (d.fim ? `${dataCurta(d.inicio)} a ${dataCurta(d.fim)}` : d.inicio.toLocaleDateString("pt-BR", { weekday: "long", day: "numeric", month: "long" }));

function Cartao({ d, hoje, destaque = false }: { d: DiaDeIndulgencia; hoje: Date; destaque?: boolean }) {
  const faltam = diasEntre(hoje, d.inicio);
  return (
    <li className={`ind-dia${destaque ? " ind-dia--hoje" : ""}`}>
      <p className="ind-quando">
        {destaque ? "Hoje · " : ""}
        {quando(d)}
        {!destaque && faltam > 0 ? <span> · {faltam === 1 ? "amanhã" : `em ${faltam} dias`}</span> : null}
      </p>
      <h3>{d.titulo}</h3>
      <p>{d.obra}</p>
      {d.nota ? <p className="ind-dia__nota">{d.nota}</p> : null}
    </li>
  );
}

export function CalendarioDeIndulgencias() {
  const chave = useSyncExternalStore(nada, hojeNoNavegador, () => null);
  const [verAno, setVerAno] = useState(false);
  if (!chave) return <section className="ind-secao" aria-busy="true" />;
  const hoje = new Date(chave);
  const deHoje = indulgenciasDeHoje(hoje);
  const proximas = proximasIndulgencias(hoje, 5);
  const ano = hoje.getFullYear();
  const doAno = indulgenciasDoAno(verAno ? ano + 1 : ano);

  return (
    <section className="ind-secao" aria-labelledby="ind-cal">
      <h2 id="ind-cal">Calendário das indulgências plenárias</h2>
      <p>Além das obras de todos os dias, a Igreja concede indulgência plenária em datas especiais. As datas móveis já estão calculadas para cada ano.</p>

      {deHoje.length ? (
        <ul className="ind-lista">
          {deHoje.map((d) => (
            <Cartao key={d.id} d={d} hoje={hoje} destaque />
          ))}
        </ul>
      ) : null}

      <h3 className="ind-sub">Próximas datas</h3>
      <ul className="ind-lista">
        {proximas.map((d) => (
          <Cartao key={`${d.id}-${d.inicio.getFullYear()}`} d={d} hoje={hoje} />
        ))}
      </ul>

      <div className="ind-ano">
        <div className="ind-ano__topo">
          <h3 className="ind-sub">O ano inteiro</h3>
          <div className="ind-ano__botoes" role="group" aria-label="Escolher o ano">
            <button type="button" aria-pressed={!verAno} onClick={() => setVerAno(false)}>
              {ano}
            </button>
            <button type="button" aria-pressed={verAno} onClick={() => setVerAno(true)}>
              {ano + 1}
            </button>
          </div>
        </div>
        <table className="ind-tabela">
          <thead>
            <tr>
              <th scope="col">Data</th>
              <th scope="col">Celebração e obra</th>
            </tr>
          </thead>
          <tbody>
            {doAno.map((d) => (
              <tr key={d.id} data-passou={diasEntre(d.fim ?? d.inicio, hoje) > 0 ? "" : undefined}>
                <td>{d.fim ? `${dataCurta(d.inicio)} a ${dataCurta(d.fim)}` : dataCurta(d.inicio)}</td>
                <td>
                  <strong>{d.titulo}</strong>
                  <span>{d.obra}</span>
                  {d.nota ? <em>{d.nota}</em> : null}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
