"use client";

import { useSyncExternalStore } from "react";
import {
  CORES,
  anoLiturgico,
  diasEntre,
  inicioDoDia,
  periodosDoAno,
  solenidadesMoveis,
} from "@/lib/calendario-liturgico";

// Partes da página do Ano Litúrgico que dependem da data de hoje: o ciclo dominical em curso
// e a tabela do ano. Substituem setCycleBadges() e buildTable() do Blogger (que montavam a
// tabela com innerHTML). A data é a do aparelho do leitor, por isso o cálculo é feito no
// navegador: a página é estática e seria gerada com a data do dia da publicação.

const nada = () => () => {};
const hojeChave = () => new Date().toDateString();
function useHoje() {
  const chave = useSyncExternalStore(nada, hojeChave, () => null);
  return chave ? inicioDoDia(new Date(chave)) : null;
}

const fmt = (d: Date) => d.toLocaleDateString("pt-BR", { day: "2-digit", month: "short", year: "numeric" }).replace(/\./g, "");
const semana = (d: Date) => d.toLocaleDateString("pt-BR", { weekday: "long" });

/** Marca o cartão do ciclo dominical em curso (A, B ou C). */
export function SeloCiclo({ ciclo }: { ciclo: "A" | "B" | "C" }) {
  const hoje = useHoje();
  if (!hoje) return null;
  const ano = anoLiturgico(hoje);
  if (ano.cicloDominical !== ciclo) return null;
  return (
    <div className="ciclo-badge">
      ✦ Ciclo atual ({ano.inicio}–{ano.fim})
    </div>
  );
}

export function TabelaAnoLiturgico() {
  const hoje = useHoje();
  if (!hoje) {
    return (
      <p className="tabela-carregando" role="status">
        Calculando o calendário deste ano…
      </p>
    );
  }
  const ano = hoje.getFullYear();
  const periodos = periodosDoAno(ano);
  const solenidades = solenidadesMoveis(ano);
  const lit = anoLiturgico(hoje);

  return (
    <>
      <p className="tabela-resumo">
        Ano litúrgico {lit.inicio}–{lit.fim}: ciclo dominical <strong>{lit.cicloDominical}</strong>, ciclo ferial{" "}
        <strong>{lit.cicloFerial === "I" ? "ímpar (I)" : "par (II)"}</strong>.
      </p>
      <div className="tabela-wrap" tabIndex={0} role="region" aria-label={`Tempos litúrgicos de ${ano}`}>
        <table className="lit-table">
          <caption className="sr-only">Tempos litúrgicos de {ano}, com início, fim, duração e cor</caption>
          <thead>
            <tr>
              <th scope="col">Tempo</th>
              <th scope="col">Início</th>
              <th scope="col">Fim</th>
              <th scope="col">Duração</th>
              <th scope="col">Cor</th>
              <th scope="col">Observação</th>
            </tr>
          </thead>
          <tbody>
            {periodos.map((p) => {
              const atual = hoje >= p.inicio && hoje <= p.fim;
              return (
                <tr key={p.tempo + p.inicio.toISOString()} className={atual ? "td-hoje" : undefined} aria-current={atual ? "date" : undefined}>
                  <th scope="row">
                    <span className="td-tempo">
                      <span className="td-dot" style={{ background: CORES[p.cor].hex }} aria-hidden="true" />
                      {p.tempo}
                      {atual ? <span className="td-selo">Atual</span> : null}
                    </span>
                  </th>
                  <td>{fmt(p.inicio)}</td>
                  <td>{fmt(p.fim)}</td>
                  <td>{diasEntre(p.inicio, p.fim) + 1} dias</td>
                  <td>{CORES[p.cor].nome}</td>
                  <td className="td-obs">{p.obs}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <h3 className="tabela-subtitulo">
        Solenidades e datas móveis — <em>{ano}</em>
      </h3>
      <div className="tabela-wrap" tabIndex={0} role="region" aria-label={`Datas móveis de ${ano}`}>
        <table className="lit-table">
          <thead>
            <tr>
              <th scope="col">Celebração</th>
              <th scope="col">Data</th>
              <th scope="col">Dia da semana</th>
              <th scope="col">Observação</th>
            </tr>
          </thead>
          <tbody>
            {solenidades.map((s) => {
              const ehHoje = diasEntre(s.data, hoje) === 0;
              return (
                <tr key={s.nome} className={ehHoje ? "td-hoje" : undefined}>
                  <th scope="row">
                    <span className="td-tempo">
                      <span className="td-dot" style={{ background: CORES[s.cor].hex }} aria-hidden="true" />
                      {s.nome}
                      {ehHoje ? <span className="td-selo">Hoje</span> : null}
                    </span>
                  </th>
                  <td>{fmt(s.data)}</td>
                  <td className="td-semana">{semana(s.data)}</td>
                  <td className="td-obs">{s.obs}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </>
  );
}
