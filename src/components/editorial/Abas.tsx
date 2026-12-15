"use client";

import { Fragment, createContext, useCallback, useContext, useEffect, useId, useRef, useState } from "react";

// Abas acessíveis (padrão WAI-ARIA "tabs"), que substituem as funções mudarAba()/abrirAba()
// das páginas do Blogger. Todo o conteúdo continua no HTML (painéis inativos usam `hidden`),
// então nada se perde para a busca nem para quem imprime.
//
//   <GrupoAbas inicial="visao">
//     <ListaAbas abas={[{ id: "visao", rotulo: "Visão geral" }, ...]} />
//     <PainelAba id="visao">...</PainelAba>
//   </GrupoAbas>
//
// A aba ativa acompanha o #hash da URL, para que um link possa abrir uma aba específica.

export type Aba = {
  id: string;
  rotulo: string;
  icone?: string;
  /** Rótulo de grupo exibido antes da primeira aba do grupo (menu lateral). */
  grupo?: string;
};

type Contexto = { ativa: string; escolher: (id: string, focar?: boolean) => void; prefixo: string };
const ContextoAbas = createContext<Contexto | null>(null);

function useAbas() {
  const c = useContext(ContextoAbas);
  if (!c) throw new Error("ListaAbas/PainelAba precisam estar dentro de <GrupoAbas>");
  return c;
}

export function GrupoAbas({
  inicial,
  ids,
  className,
  children,
}: {
  inicial: string;
  /** Ids válidos, para reconhecer o #hash da URL. */
  ids: string[];
  className?: string;
  children: React.ReactNode;
}) {
  const [ativa, setAtiva] = useState(inicial);
  const prefixo = useId();
  const raiz = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const doHash = () => {
      const h = decodeURIComponent(location.hash.slice(1));
      if (ids.includes(h)) setAtiva(h);
    };
    doHash();
    window.addEventListener("hashchange", doHash);
    return () => window.removeEventListener("hashchange", doHash);
  }, [ids]);

  const escolher = useCallback((id: string) => {
    setAtiva(id);
    history.replaceState(null, "", `#${id}`);
    // Mantém o início das abas à vista, como o scrollTo do script original
    const topo = raiz.current?.getBoundingClientRect().top ?? 0;
    if (topo < 0) raiz.current?.scrollIntoView({ block: "start" });
  }, []);

  return (
    <ContextoAbas.Provider value={{ ativa, escolher, prefixo }}>
      <div ref={raiz} className={["abas", className].filter(Boolean).join(" ")}>
        {children}
      </div>
    </ContextoAbas.Provider>
  );
}

export function ListaAbas({
  abas,
  rotulo = "Seções da página",
  className,
  vertical = false,
}: {
  abas: Aba[];
  rotulo?: string;
  className?: string;
  /** Menu lateral: setas para cima/baixo e rótulos de grupo. */
  vertical?: boolean;
}) {
  const { ativa, escolher, prefixo } = useAbas();
  const botoes = useRef<(HTMLButtonElement | null)[]>([]);

  function teclado(e: React.KeyboardEvent, i: number) {
    const ir = (j: number) => {
      const alvo = (j + abas.length) % abas.length;
      escolher(abas[alvo].id);
      botoes.current[alvo]?.focus();
    };
    if (e.key === "ArrowRight" || (vertical && e.key === "ArrowDown")) ir(i + 1);
    else if (e.key === "ArrowLeft" || (vertical && e.key === "ArrowUp")) ir(i - 1);
    else if (e.key === "Home") ir(0);
    else if (e.key === "End") ir(abas.length - 1);
    else return;
    e.preventDefault();
  }

  return (
    <div
      role="tablist"
      aria-label={rotulo}
      aria-orientation={vertical ? "vertical" : undefined}
      className={["abas__lista", vertical && "abas__lista--vertical", className].filter(Boolean).join(" ")}
    >
      {abas.map((a, i) => {
        const sel = a.id === ativa;
        const novoGrupo = a.grupo && a.grupo !== abas[i - 1]?.grupo;
        return (
          <Fragment key={a.id}>
            {novoGrupo ? (
              <span className="abas__grupo" aria-hidden="true">
                {a.grupo}
              </span>
            ) : null}
            <button
              ref={(el) => {
                botoes.current[i] = el;
              }}
              type="button"
              role="tab"
              id={`${prefixo}-aba-${a.id}`}
              aria-selected={sel}
              aria-controls={a.id}
              tabIndex={sel ? 0 : -1}
              className={sel ? "abas__aba is-ativa" : "abas__aba"}
              onClick={() => escolher(a.id)}
              onKeyDown={(e) => teclado(e, i)}
            >
              {a.icone ? <i className={a.icone} aria-hidden="true" /> : null}
              <span>{a.rotulo}</span>
            </button>
          </Fragment>
        );
      })}
    </div>
  );
}

export function PainelAba({ id, className, children }: { id: string; className?: string; children: React.ReactNode }) {
  const { ativa, prefixo } = useAbas();
  return (
    <section
      id={id}
      role="tabpanel"
      aria-labelledby={`${prefixo}-aba-${id}`}
      hidden={ativa !== id}
      tabIndex={0}
      className={["abas__painel", className].filter(Boolean).join(" ")}
    >
      {children}
    </section>
  );
}
