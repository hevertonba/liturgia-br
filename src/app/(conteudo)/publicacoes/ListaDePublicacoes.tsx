"use client";

import { useState, useSyncExternalStore } from "react";

export type Cartao = { slug: string; titulo: string; resumo: string; capa: string; marcadores: string[]; data: number };

const nada = () => () => {};
const busca = () => location.search;
const semAcento = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
const dataCurta = (ms: number) => new Date(ms).toLocaleDateString("pt-BR", { day: "2-digit", month: "short", year: "numeric" });

export function capaOtimizada(u: string) {
  if (!u) return "";
  return /blogspot|blogger|ggpht|googleusercontent/.test(u) ? u.replace(/\/s\d+(-c)?\//, "/w800-h500-c/").replace(/=[swh]\d+[^/]*$/, "=w800-h500-c") : u;
}

export function ListaDePublicacoes({ publicacoes }: { publicacoes: Cartao[] }) {
  const procura = useSyncExternalStore(nada, busca, () => "");
  const daUrl = new URLSearchParams(procura);
  const [texto, setTexto] = useState<string | null>(null);
  const [marcador, setMarcador] = useState<string | null>(null);
  const q = texto ?? daUrl.get("q") ?? "";
  const m = marcador ?? daUrl.get("marcador") ?? "";
  const marcadores = [...new Set(publicacoes.flatMap((p) => p.marcadores))].sort((a, b) => a.localeCompare(b, "pt-BR"));
  const termo = semAcento(q.trim());
  const filtradas = publicacoes.filter((p) => (!m || p.marcadores.includes(m)) && (!termo || semAcento(`${p.titulo} ${p.resumo} ${p.marcadores.join(" ")}`).includes(termo)));

  if (!publicacoes.length) return <p className="pb-vazio">Em breve, novas publicações.</p>;

  return (
    <>
      <div className="pb-filtros">
        <input type="search" placeholder="Buscar nas publicações…" aria-label="Buscar nas publicações" value={q} onChange={(e) => setTexto(e.target.value)} />
        {marcadores.length ? (
          <div className="pb-marcadores" role="group" aria-label="Filtrar por marcador">
            <button type="button" aria-pressed={!m} onClick={() => setMarcador("")}>
              Todas
            </button>
            {marcadores.map((x) => (
              <button key={x} type="button" aria-pressed={m === x} onClick={() => setMarcador(m === x ? "" : x)}>
                {x}
              </button>
            ))}
          </div>
        ) : null}
      </div>
      {filtradas.length ? (
        <div className="pb-grade">
          {filtradas.map((p) => (
            <article key={p.slug} className="feed-card">
              <a className="feed-link" href={`/publicacoes/${p.slug}`} aria-label={p.titulo} />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              {p.capa ? <img className="feed-img" src={capaOtimizada(p.capa)} alt="" loading="lazy" width={800} height={500} /> : <div className="feed-img pb-sem-capa" aria-hidden="true">✠</div>}
              <div className="feed-conteudo">
                <div className="feed-meta">
                  <span className="feed-tag">{p.marcadores[0] ?? "Artigo"}</span>
                  <span>{dataCurta(p.data)}</span>
                </div>
                <h2 className="feed-title">{p.titulo}</h2>
                <p className="feed-snippet">{p.resumo.slice(0, 160)}…</p>
                <div className="feed-footer">
                  <span className="feed-readmore">Ler artigo →</span>
                </div>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <p className="pb-vazio">Nenhuma publicação encontrada.</p>
      )}
    </>
  );
}
