"use client";

import { useEffect, useRef, useSyncExternalStore } from "react";
import { CORES, diaLiturgico } from "@/lib/calendario-liturgico";

// Selo com o tempo litúrgico de hoje, que também pinta a página com a cor do tempo
// (variável --tempo no elemento indicado por `alvo`). Substitui definirCorLiturgica() do
// Blogger, que adivinhava o tempo pelo mês. A data é a do aparelho do leitor, por isso o
// cálculo só acontece no navegador; no servidor o selo sai vazio.

const nada = () => () => {};
const hoje = () => new Date().toDateString();

export function SeloTempoLiturgico({ alvo, prefixo = "Hoje" }: { alvo?: string; prefixo?: string }) {
  const chave = useSyncExternalStore(nada, hoje, () => null);
  const info = chave ? diaLiturgico(new Date(chave)) : null;
  const cor = info?.cor;
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (!cor) return;
    const el = (alvo ? ref.current?.closest(alvo) : null) as HTMLElement | null;
    el?.style.setProperty("--tempo", CORES[cor].hex);
    el?.setAttribute("data-cor-liturgica", cor);
  }, [alvo, cor]);

  return (
    <span ref={ref} className="selo-tempo" data-cor={info?.cor} aria-live="polite">
      {info ? (
        <>
          <span className="selo-tempo__ponto" aria-hidden="true" />
          {prefixo}: {info.rotulo} · {CORES[info.cor].nome}
        </>
      ) : (
        " "
      )}
    </span>
  );
}
