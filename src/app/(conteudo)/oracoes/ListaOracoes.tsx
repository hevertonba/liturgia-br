"use client";

import { useDeferredValue, useId, useMemo, useState } from "react";
import { TextoRico } from "@/components/editorial/TextoRico";
import { semAcento, semMarcas } from "@/lib/texto";
import { SECOES, type BlocoOracao, type Oracao } from "./oracoes";

// Texto pesquisável de cada oração (título, nome latino e todo o conteúdo).
const textoDe = (blocos: BlocoOracao[]): string =>
  blocos
    .map((b) =>
      b.tipo === "texto"
        ? b.paragrafos.join(" ")
        : b.tipo === "detalhes"
          ? textoDe(b.blocos)
          : b.tipo === "amem"
            ? ""
            : b.texto,
    )
    .join(" ");
const INDICE = new Map<string, string>();
for (const s of SECOES) {
  for (const o of s.oracoes) INDICE.set(o.id, semAcento(semMarcas(`${o.titulo} ${o.latim} ${textoDe(o.blocos)}`)));
  s.jaculatorias?.forEach((j, i) => INDICE.set(`${s.id}-${i}`, semAcento(`${j.texto} ${j.nota}`)));
}

/** Busca + lista das orações (substitui filtrarOrações(), que escondia os cartões com style.display). */
export function ListaOracoes() {
  const [busca, setBusca] = useState("");
  const termo = semAcento(useDeferredValue(busca).trim());
  const idBusca = useId();

  const visiveis = useMemo(() => {
    if (!termo) return null;
    return new Set([...INDICE].filter(([, t]) => t.includes(termo)).map(([id]) => id));
  }, [termo]);
  const total = visiveis ? visiveis.size : INDICE.size;

  return (
    <>
      <div className="oracoes__busca" role="search">
        <label htmlFor={idBusca}>Buscar uma oração</label>
        <input
          id={idBusca}
          type="search"
          value={busca}
          onChange={(e) => setBusca(e.target.value)}
          onKeyDown={(e) => e.key === "Escape" && setBusca("")}
          placeholder="Ex.: Salve Rainha, Anjo da Guarda, Credo…"
          autoComplete="off"
        />
        <p aria-live="polite" className="oracoes__contagem">
          {visiveis ? (total ? `${total} de ${INDICE.size} orações` : "Nenhuma oração encontrada para esta busca.") : `${INDICE.size} orações`}
        </p>
      </div>

      {SECOES.map((s) => {
        const oracoes = s.oracoes.filter((o) => !visiveis || visiveis.has(o.id));
        const jac = s.jaculatorias?.map((j, i) => ({ ...j, id: `${s.id}-${i}` })).filter((j) => !visiveis || visiveis.has(j.id));
        if (!oracoes.length && !jac?.length) return null;
        return (
          <section key={s.id} id={s.id} className="oracoes__secao" aria-labelledby={`${s.id}-titulo`}>
            <header className="oracoes__secao-topo">
              <p className="oracoes__secao-latim" lang="la">
                {s.latim}
              </p>
              <h2 id={`${s.id}-titulo`}>{s.titulo}</h2>
              {s.descricao ? <p className="oracoes__secao-descricao">{s.descricao}</p> : null}
            </header>
            {oracoes.map((o) => (
              <CartaoOracao key={o.id} oracao={o} />
            ))}
            {jac?.length ? (
              <ul className="jaculatorias">
                {jac.map((j) => (
                  <li key={j.id}>
                    <blockquote>{j.texto}</blockquote>
                    <span>{j.nota}</span>
                  </li>
                ))}
              </ul>
            ) : null}
          </section>
        );
      })}
    </>
  );
}

function CartaoOracao({ oracao }: { oracao: Oracao }) {
  return (
    <article id={oracao.id} className="oracao">
      <header className="oracao__topo">
        <h3>{oracao.titulo}</h3>
        <p className="oracao__latim" lang="la">
          {oracao.latim}
        </p>
      </header>
      <Blocos blocos={oracao.blocos} />
    </article>
  );
}

function Blocos({ blocos }: { blocos: BlocoOracao[] }) {
  return blocos.map((b, i) => {
    switch (b.tipo) {
      case "rubrica":
        return (
          <p key={i} className="oracao__rubrica">
            {b.texto}
          </p>
        );
      case "texto":
        return (
          <div key={i} className={`oracao__texto${b.capitular ? " oracao__texto--capitular" : ""}`}>
            {b.paragrafos.map((p, j) => (
              <p key={j}>
                <TextoRico texto={p} />
              </p>
            ))}
          </div>
        );
      case "versiculo":
        return (
          <p key={i} className="oracao__versiculo">
            <abbr className="oracao__sigla" title={b.sigla === "V" ? "Versículo" : "Resposta"}>
              {b.sigla === "V" ? "℣." : "℟."}
            </abbr>{" "}
            {b.texto}
          </p>
        );
      case "amem":
        return (
          <p key={i} className="oracao__amem">
            Amém.
          </p>
        );
      case "detalhes":
        return (
          <details key={i} className="oracao__detalhes" lang={/latim/i.test(b.resumo) ? "la" : undefined}>
            <summary lang="pt-BR">{b.resumo}</summary>
            <Blocos blocos={b.blocos} />
          </details>
        );
    }
  });
}
