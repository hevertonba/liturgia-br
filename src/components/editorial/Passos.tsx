"use client";

import { Children, useRef, useState, type ReactNode } from "react";

// Guia passo a passo (ex.: Lectio Divina). Substitui proximoPasso() do Blogger, que trocava a
// classe "ativo" dos blocos no DOM. Cada filho é um passo; `botoes` traz o rótulo do botão
// que leva ao passo seguinte (o último volta ao início).

export function Passos({
  botoes,
  rotulos,
  children,
}: {
  botoes: string[];
  /** Nomes curtos dos passos, para a barra de progresso. */
  rotulos: string[];
  children: ReactNode;
}) {
  const passos = Children.toArray(children);
  const [atual, setAtual] = useState(0);
  const painelRef = useRef<HTMLDivElement>(null);

  function irPara(n: number) {
    setAtual(n);
    // Leva o foco (e a leitura de tela) ao novo passo, sem pular a página
    requestAnimationFrame(() => {
      painelRef.current?.focus({ preventScroll: true });
      painelRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
    });
  }

  return (
    <div className="passos">
      <ol className="passos__progresso" aria-label="Etapas">
        {rotulos.map((r, i) => (
          <li key={r} className={i === atual ? "is-atual" : i < atual ? "is-feito" : undefined}>
            <button type="button" onClick={() => irPara(i)} aria-current={i === atual ? "step" : undefined}>
              <span className="passos__marca" aria-hidden="true">{i === 0 ? "✠" : i}</span>
              <span className="passos__rotulo">{r}</span>
            </button>
          </li>
        ))}
      </ol>
      <div ref={painelRef} className="passos__painel" tabIndex={-1} aria-live="polite" key={atual}>
        {passos[atual]}
      </div>
      <button type="button" className="passos__botao" onClick={() => irPara((atual + 1) % passos.length)}>
        {botoes[atual]}
        <i className={atual === passos.length - 1 ? "fas fa-check" : "fas fa-arrow-right"} aria-hidden="true" />
      </button>
    </div>
  );
}
