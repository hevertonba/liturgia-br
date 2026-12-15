"use client";

import { useEffect, useRef, useState } from "react";

export type GrupoIndice = {
  titulo: string | null;
  itens: { href: string; rotulo: string }[];
};

/**
 * Índice lateral de uma página longa. Destaca a seção visível (substitui os scripts
 * de "menu ativo conforme o scroll" das páginas do Blogger). No celular vira uma
 * lista recolhível no topo do artigo.
 */
export function Indice({ grupos, titulo = "Nesta página" }: { grupos: GrupoIndice[]; titulo?: string }) {
  const [ativo, setAtivo] = useState<string | null>(null);
  const detalhesRef = useRef<HTMLDetailsElement>(null);

  // Recolhido por padrão (celular); aberto quando há espaço para a coluna lateral.
  useEffect(() => {
    if (detalhesRef.current && window.matchMedia("(min-width: 961px)").matches) detalhesRef.current.open = true;
  }, []);

  useEffect(() => {
    const ids = grupos.flatMap((g) => g.itens.map((i) => i.href.slice(1)));
    const alvos = ids
      .map((id) => document.getElementById(decodeURIComponent(id)))
      .filter((el): el is HTMLElement => el !== null);
    if (!alvos.length) return;
    const visiveis = new Map<string, number>();
    const observador = new IntersectionObserver(
      (entradas) => {
        for (const e of entradas) {
          if (e.isIntersecting) visiveis.set(e.target.id, e.boundingClientRect.top);
          else visiveis.delete(e.target.id);
        }
        const primeiro = alvos.find((a) => visiveis.has(a.id));
        if (primeiro) setAtivo(primeiro.id);
      },
      { rootMargin: "-80px 0px -55% 0px" },
    );
    alvos.forEach((a) => observador.observe(a));
    return () => observador.disconnect();
  }, [grupos]);

  return (
    <nav className="ed-indice" aria-label={titulo}>
      <details ref={detalhesRef}>
        <summary>{titulo}</summary>
        {grupos.map((g, gi) => (
          <div key={gi} className="ed-indice__grupo">
            {g.titulo ? <p className="ed-indice__titulo">{g.titulo}</p> : null}
            <ul>
              {g.itens.map((i) => (
                <li key={i.href}>
                  <a href={i.href} aria-current={ativo === i.href.slice(1) ? "location" : undefined}>
                    {i.rotulo}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </details>
    </nav>
  );
}
