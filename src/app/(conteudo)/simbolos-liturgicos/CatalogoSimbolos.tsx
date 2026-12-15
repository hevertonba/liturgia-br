"use client";

import { useId, useRef, useState } from "react";
import { TextoRico } from "@/components/editorial/TextoRico";
import { CATEGORIAS, SIMBOLOS, type Categoria, type Simbolo } from "./simbolos";

// Catálogo de símbolos com busca, filtro por categoria e ficha detalhada em janela. Reescreve
// build/makeCard/setCat/applyF/openM/renderM/mStep do Blogger, que montavam tudo com
// innerHTML. A grade é renderizada também no servidor (o texto fica no HTML da página).

const ORDEM = Object.keys(CATEGORIAS) as Categoria[];
const semAcento = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase();
const INDICE = new Map(
  SIMBOLOS.map((s) => [s.id, semAcento([s.nome, s.latim, s.resumo, CATEGORIAS[s.categoria].rotulo].join(" ").replace(/<[^>]+>/g, ""))]),
);

export function CatalogoSimbolos() {
  const [busca, setBusca] = useState("");
  const [categoria, setCategoria] = useState<Categoria | "todas">("todas");
  const [aberto, setAberto] = useState<string | null>(null);
  const dialogo = useRef<HTMLDialogElement>(null);
  const corpo = useRef<HTMLDivElement>(null);
  const idBusca = useId();

  const q = semAcento(busca.trim());
  const lista = SIMBOLOS.filter((s) => (categoria === "todas" || s.categoria === categoria) && (!q || INDICE.get(s.id)!.includes(q)));
  const pos = aberto ? lista.findIndex((s) => s.id === aberto) : -1;
  const atual = pos >= 0 ? lista[pos] : null;

  function abrir(id: string) {
    setAberto(id);
    dialogo.current?.showModal();
    corpo.current?.scrollTo(0, 0);
  }
  function passo(d: number) {
    const prox = lista[pos + d];
    if (!prox) return;
    setAberto(prox.id);
    corpo.current?.scrollTo(0, 0);
  }
  function escolherCategoria(c: Categoria | "todas") {
    setCategoria(c);
    if (c !== "todas")
      requestAnimationFrame(() => document.getElementById(`cat-${c}`)?.scrollIntoView({ behavior: "smooth", block: "start" }));
  }

  return (
    <div className="catalogo">
      <div className="catalogo__controles">
        <div className="catalogo__busca">
          <label htmlFor={idBusca} className="sr-only">
            Buscar símbolo
          </label>
          <i className="fas fa-search" aria-hidden="true" />
          <input
            id={idBusca}
            type="search"
            placeholder="Buscar símbolo (cruz, cordeiro, âncora…)"
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
            autoComplete="off"
          />
        </div>
        <div className="catalogo__categorias" role="group" aria-label="Filtrar por categoria">
          {(["todas", ...ORDEM] as const).map((c) => (
            <button
              key={c}
              type="button"
              aria-pressed={categoria === c}
              className={categoria === c ? "catalogo__pilula is-ativa" : "catalogo__pilula"}
              onClick={() => escolherCategoria(c)}
            >
              {c === "todas" ? (
                "Todos"
              ) : (
                <>
                  <i className={CATEGORIAS[c].icone} aria-hidden="true" /> {CATEGORIAS[c].rotulo}
                </>
              )}
            </button>
          ))}
        </div>
        <p className="catalogo__contagem" aria-live="polite">
          {lista.length === 1 ? "1 símbolo" : `${lista.length} símbolos`}
        </p>
      </div>

      {lista.length === 0 ? (
        <div className="catalogo__vazio">
          <i className="fas fa-cross" aria-hidden="true" />
          <p>Nenhum símbolo encontrado.</p>
          <button
            type="button"
            className="catalogo__pilula"
            onClick={() => {
              setBusca("");
              setCategoria("todas");
            }}
          >
            Limpar busca
          </button>
        </div>
      ) : null}

      {ORDEM.map((c) => {
        const itens = lista.filter((s) => s.categoria === c);
        if (!itens.length) return null;
        const info = CATEGORIAS[c];
        return (
          <section key={c} id={`cat-${c}`} className="catalogo__secao" aria-labelledby={`cat-${c}-titulo`}>
            <header className="catalogo__cabecalho">
              <span className="catalogo__icone" aria-hidden="true">
                <i className={info.icone} />
              </span>
              <div>
                <h2 id={`cat-${c}-titulo`}>{info.rotulo}</h2>
                <p>{info.descricao}</p>
              </div>
              <span className="catalogo__n">{itens.length}</span>
            </header>
            <ul className="catalogo__grade">
              {itens.map((s) => (
                <li key={s.id}>
                  <button type="button" className="simbolo" onClick={() => abrir(s.id)} aria-haspopup="dialog">
                    <span className="simbolo__visual">
                      <Visual s={s} />
                    </span>
                    <span className="simbolo__info">
                      <span className="simbolo__nome">{s.nome}</span>
                      <span className="simbolo__latim" lang="la">
                        {s.latim}
                      </span>
                      <span className="simbolo__resumo">
                        <TextoRico texto={s.resumo} />
                      </span>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </section>
        );
      })}

      <dialog
        ref={dialogo}
        className="ficha"
        aria-labelledby="ficha-titulo"
        onClose={() => setAberto(null)}
        onClick={(e) => {
          if (e.target === e.currentTarget) dialogo.current?.close();
        }}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") passo(1);
          else if (e.key === "ArrowLeft") passo(-1);
        }}
      >
        {atual ? (
          <div className="ficha__caixa">
            <div className="ficha__topo">
              <Visual s={atual} grande />
              <button type="button" className="ficha__fechar" onClick={() => dialogo.current?.close()} aria-label="Fechar">
                <i className="fas fa-xmark" aria-hidden="true" />
              </button>
            </div>
            <div className="ficha__corpo" ref={corpo}>
              <p className="ficha__categoria">{CATEGORIAS[atual.categoria].rotulo}</p>
              <h2 id="ficha-titulo" className="ficha__titulo">
                {atual.nome}
              </h2>
              <p className="ficha__latim" lang="la">
                {atual.latim}
              </p>
              {atual.descricao.map((p, i) => (
                <p key={i}>
                  <TextoRico texto={p} />
                </p>
              ))}
              {atual.biblia ? (
                <section className="ficha__bloco">
                  <h3>
                    <i className="fas fa-book-bible" aria-hidden="true" /> Fundamento bíblico
                  </h3>
                  <ul className="ficha__chips">
                    {atual.biblia.referencias.map((r) => (
                      <li key={r}>{r}</li>
                    ))}
                  </ul>
                  {atual.biblia.texto ? <p>{atual.biblia.texto}</p> : null}
                </section>
              ) : null}
              {atual.patristica ? (
                <section className="ficha__bloco">
                  <h3>
                    <i className="fas fa-feather-pointed" aria-hidden="true" /> Tradição patrística
                  </h3>
                  <p>{atual.patristica}</p>
                </section>
              ) : null}
              {atual.liturgia ? (
                <section className="ficha__bloco">
                  <h3>
                    <i className="fas fa-church" aria-hidden="true" /> Na liturgia
                  </h3>
                  <p>{atual.liturgia.texto}</p>
                  {atual.liturgia.usos.length ? (
                    <ul className="ficha__chips ficha__chips--usos">
                      {atual.liturgia.usos.map((u) => (
                        <li key={u}>{u}</li>
                      ))}
                    </ul>
                  ) : null}
                </section>
              ) : null}
            </div>
            <nav className="ficha__nav" aria-label="Outros símbolos">
              <button type="button" onClick={() => passo(-1)} disabled={pos <= 0}>
                <i className="fas fa-chevron-left" aria-hidden="true" /> {lista[pos - 1]?.nome ?? "Anterior"}
              </button>
              <span className="ficha__posicao">
                {pos + 1} / {lista.length}
              </span>
              <button type="button" onClick={() => passo(1)} disabled={pos >= lista.length - 1}>
                {lista[pos + 1]?.nome ?? "Próximo"} <i className="fas fa-chevron-right" aria-hidden="true" />
              </button>
            </nav>
          </div>
        ) : null}
      </dialog>
    </div>
  );
}

function Visual({ s, grande = false }: { s: Simbolo; grande?: boolean }) {
  if (s.imagem)
    // eslint-disable-next-line @next/next/no-img-element -- imagem hospedada no Blogger, tamanho desconhecido
    return <img src={s.imagem} alt="" loading="lazy" decoding="async" className={grande ? "ficha__imagem" : undefined} />;
  return (
    <span className={grande ? "ficha__glifo" : "simbolo__glifo"} aria-hidden="true">
      {s.glifo}
    </span>
  );
}
