"use client";

import Link from "next/link";
import { useId, useMemo, useState, useSyncExternalStore } from "react";
import { useArmazenado } from "@/lib/armazenamento";
import { PLANOS, linkDoTrecho, nomeDoTrecho, type Plano } from "./planos";

// Plano de leitura da Bíblia. O progresso fica só neste aparelho (localStorage): nada é enviado.

type Progresso = { inicio: string; feitos: number[] };
type Estado = { ativo: string | null; planos: Record<string, Progresso> };
const VAZIO: Estado = { ativo: null, planos: {} };

const nada = () => () => {};
const hojeIso = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};
const paraData = (iso: string) => {
  const [a, m, d] = iso.split("-").map(Number);
  return new Date(a, m - 1, d);
};
const diasEntre = (a: string, b: string) => Math.round((paraData(b).getTime() - paraData(a).getTime()) / 86_400_000);
const dataDoDia = (inicio: string, n: number) => {
  const d = paraData(inicio);
  d.setDate(d.getDate() + n);
  return d.toLocaleDateString("pt-BR", { day: "2-digit", month: "short" });
};

export function PlanoDeLeitura() {
  const ids = useId();
  const hoje = useSyncExternalStore(nada, hojeIso, () => null);
  const [estado, setEstado] = useArmazenado<Estado>("liturgia:plano-de-leitura", VAZIO);
  const [escolhendo, setEscolhendo] = useState(false);
  const plano = PLANOS.find((p) => p.id === estado.ativo) ?? null;

  function comecar(p: Plano) {
    if (!hoje) return;
    setEstado((e) => ({ ativo: p.id, planos: { ...e.planos, [p.id]: e.planos[p.id] ?? { inicio: hoje, feitos: [] } } }));
    setEscolhendo(false);
  }

  if (!hoje) return <p className="pl-estado">Carregando…</p>;
  if (!plano || escolhendo)
    return (
      <div className="pl-escolha">
        {escolhendo && plano ? (
          <button type="button" className="pl-voltar" onClick={() => setEscolhendo(false)}>
            ← Voltar ao meu plano
          </button>
        ) : null}
        <ul className="pl-planos">
          {PLANOS.map((p) => {
            const prog = estado.planos[p.id];
            return (
              <li key={p.id}>
                <h2>{p.nome}</h2>
                <p>{p.resumo}</p>
                {prog ? <p className="pl-planos__andamento">Em andamento: {prog.feitos.length} de {p.dias} dias lidos.</p> : null}
                <button type="button" className="ed-botao" onClick={() => comecar(p)}>
                  {prog ? "Continuar este plano" : "Começar hoje"}
                </button>
              </li>
            );
          })}
        </ul>
        <p className="pl-nota">O progresso fica guardado só neste aparelho e navegador. Nada é enviado ao site.</p>
      </div>
    );
  return <Andamento key={plano.id} plano={plano} hoje={hoje} estado={estado} setEstado={setEstado} trocar={() => setEscolhendo(true)} ids={ids} />;
}

function Andamento({
  plano, hoje, estado, setEstado, trocar, ids,
}: {
  plano: Plano;
  hoje: string;
  estado: Estado;
  setEstado: (f: (e: Estado) => Estado) => void;
  trocar: () => void;
  ids: string;
}) {
  const dias = useMemo(() => plano.montar(), [plano]);
  const prog = estado.planos[plano.id] ?? { inicio: hoje, feitos: [] };
  const feitos = new Set(prog.feitos);
  const indiceDeHoje = Math.min(Math.max(diasEntre(prog.inicio, hoje), 0), plano.dias - 1);
  const atrasados = Array.from({ length: indiceDeHoje }, (_, i) => i).filter((i) => !feitos.has(i));
  const proximo = dias.findIndex((_, i) => !feitos.has(i));
  const pct = Math.round((feitos.size / plano.dias) * 100);
  const concluido = feitos.size === plano.dias;
  const [verTodos, setVerTodos] = useState(false);

  const marcar = (i: number, lido: boolean) =>
    setEstado((e) => {
      const p = e.planos[plano.id] ?? { inicio: hoje, feitos: [] };
      const s = new Set(p.feitos);
      if (lido) s.add(i);
      else s.delete(i);
      return { ...e, planos: { ...e.planos, [plano.id]: { ...p, feitos: [...s].sort((a, b) => a - b) } } };
    });
  function recomecar() {
    if (!confirm("Recomeçar este plano a partir de hoje? O progresso marcado será apagado.")) return;
    setEstado((e) => ({ ...e, planos: { ...e.planos, [plano.id]: { inicio: hoje, feitos: [] } } }));
  }

  const dia = (i: number, destaque = false) => (
    <li key={i} className={`pl-dia${feitos.has(i) ? " is-lido" : ""}${destaque ? " pl-dia--hoje" : ""}`}>
      <label className="pl-dia__marca">
        <input type="checkbox" checked={feitos.has(i)} onChange={(e) => marcar(i, e.target.checked)} />
        <span>
          Dia {i + 1}
          <small>{dataDoDia(prog.inicio, i)}</small>
        </span>
      </label>
      <ul className="pl-dia__trechos">
        {dias[i].map((t) => (
          <li key={`${t.livro}-${t.de}`}>
            <Link href={linkDoTrecho(t)}>{nomeDoTrecho(t)}</Link>
          </li>
        ))}
      </ul>
    </li>
  );

  return (
    <div className="pl-andamento">
      <header className="pl-cabeca">
        <div>
          <small>Meu plano</small>
          <h2>{plano.nome}</h2>
          <p>
            Começou em {paraData(prog.inicio).toLocaleDateString("pt-BR", { day: "numeric", month: "long", year: "numeric" })} · {feitos.size} de {plano.dias} dias lidos
          </p>
        </div>
        <div className="pl-cabeca__acoes">
          <button type="button" className="ed-botao ed-botao--secundario" onClick={trocar}>
            Trocar de plano
          </button>
          <button type="button" className="ed-botao ed-botao--secundario" onClick={recomecar}>
            Recomeçar
          </button>
        </div>
      </header>
      <div className="pl-progresso" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct} aria-label={`Progresso do plano: ${pct}%`}>
        <span style={{ width: `${pct}%` }} />
        <b>{pct}%</b>
      </div>

      {concluido ? (
        <p className="pl-parabens">✦ Plano concluído! Que a Palavra de Deus continue a iluminar o seu caminho.</p>
      ) : (
        <>
          <section aria-labelledby={`${ids}-hoje`}>
            <h3 id={`${ids}-hoje`}>Leitura de hoje</h3>
            <ul className="pl-dias">
              {dia(indiceDeHoje, true)}
            </ul>
          </section>
          {atrasados.length ? (
            <section aria-labelledby={`${ids}-atraso`}>
              <h3 id={`${ids}-atraso`}>
                Para pôr em dia <span className="pl-contador">{atrasados.length}</span>
              </h3>
              <p className="pl-nota">Sem pressa: leia no seu ritmo. Se preferir, recomece o plano a partir de hoje.</p>
              <ul className="pl-dias">
                {atrasados.slice(0, 7).map((i) => dia(i))}
              </ul>
              {atrasados.length > 7 ? <p className="pl-nota">E mais {atrasados.length - 7} dia(s) — veja a lista completa abaixo.</p> : null}
            </section>
          ) : proximo > indiceDeHoje ? (
            <p className="pl-nota pl-nota--adiantado">Você está adiantado: o próximo dia sem marcar é o dia {proximo + 1}.</p>
          ) : null}
        </>
      )}

      <section aria-labelledby={`${ids}-todos`}>
        <h3 id={`${ids}-todos`}>
          <button type="button" className="pl-alternar" aria-expanded={verTodos} onClick={() => setVerTodos((v) => !v)}>
            Todos os dias do plano <span aria-hidden="true">{verTodos ? "▴" : "▾"}</span>
          </button>
        </h3>
        {verTodos ? (
          <ul className="pl-dias pl-dias--todos">
            {dias.map((_, i) => dia(i, i === indiceDeHoje))}
          </ul>
        ) : null}
      </section>
      <p className="pl-nota">O progresso fica guardado só neste aparelho e navegador.</p>
    </div>
  );
}
