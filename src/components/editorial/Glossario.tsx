"use client";

import { useId, useState } from "react";

// Glossário com busca e filtro por categoria. Substitui filtrarGlossario()/filtrarCategoria()
// da página de Latim do Blogger, que escondiam linhas da tabela manipulando o DOM.

export type Termo = { termo: string; significado: string; categoria: string };
export type Categoria = { id: string; rotulo: string };

const semAcento = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

export function Glossario({
  termos,
  categorias,
  rotuloBusca = "Pesquisar termo ou significado",
}: {
  termos: Termo[];
  categorias: Categoria[];
  rotuloBusca?: string;
}) {
  const [busca, setBusca] = useState("");
  const [categoria, setCategoria] = useState("todos");
  const idBusca = useId();

  const q = semAcento(busca.trim());
  const visiveis = termos.filter(
    (t) => (categoria === "todos" || t.categoria === categoria) && (!q || semAcento(`${t.termo} ${t.significado}`).includes(q)),
  );

  return (
    <div className="glossario">
      <div className="glossario__controles">
        <label htmlFor={idBusca} className="glossario__rotulo">
          {rotuloBusca}
        </label>
        <div className="glossario__busca">
          <i className="fas fa-search" aria-hidden="true" />
          <input
            id={idBusca}
            type="search"
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
            placeholder="Ex.: Agnus Dei, transubstanciação…"
            autoComplete="off"
          />
        </div>
        <div className="glossario__filtros" role="group" aria-label="Filtrar por categoria">
          {[{ id: "todos", rotulo: "Todos" }, ...categorias].map((c) => (
            <button
              key={c.id}
              type="button"
              aria-pressed={categoria === c.id}
              className={categoria === c.id ? "glossario__filtro is-ativo" : "glossario__filtro"}
              onClick={() => setCategoria(c.id)}
            >
              {c.rotulo}
            </button>
          ))}
        </div>
      </div>
      <p className="glossario__contagem" aria-live="polite">
        {visiveis.length === termos.length ? `${termos.length} termos` : `${visiveis.length} de ${termos.length} termos`}
      </p>
      {visiveis.length ? (
        <dl className="glossario__lista">
          {visiveis.map((t) => (
            <div key={t.termo} className="glossario__item">
              <dt lang="la">{t.termo}</dt>
              <dd>{t.significado}</dd>
            </div>
          ))}
        </dl>
      ) : (
        <p className="glossario__vazio">Nenhum termo encontrado.</p>
      )}
    </div>
  );
}
