"use client";

import { useEffect, useId, useState, useSyncExternalStore } from "react";
import type { SantosDoDia } from "@/lib/santo-do-dia";

const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
function lerData(v: string | null): Date | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(v ?? "");
  if (!m) return null;
  const d = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
  return d.getMonth() === Number(m[2]) - 1 && d.getDate() === Number(m[3]) ? d : null;
}
const extenso = (d: Date) => new Intl.DateTimeFormat("pt-BR", { weekday: "long", day: "numeric", month: "long", year: "numeric" }).format(d);
const oficial = (d: Date) =>
  `https://www.vaticannews.va/pt/santo-do-dia/${String(d.getMonth() + 1).padStart(2, "0")}/${String(d.getDate()).padStart(2, "0")}.html`;

// Data inicial: ?data=AAAA-MM-DD, ?dia=MM-DD (no ano corrente; usado pela busca do site) ou hoje
// (só no navegador; no servidor não há o dia do leitor).
const nada = () => () => {};
function dataInicial() {
  const q = new URLSearchParams(location.search);
  const dia = /^(\d{2})-(\d{2})$/.exec(q.get("dia") ?? "");
  const doDia = dia ? lerData(`${new Date().getFullYear()}-${dia[1]}-${dia[2]}`) : null;
  return iso(lerData(q.get("data")) ?? doDia ?? new Date());
}

type Estado = { chave: string; tipo: "pronto"; dados: SantosDoDia } | { chave: string; tipo: "erro" };

export function SantoDoDia() {
  const inicial = useSyncExternalStore(nada, dataInicial, () => null);
  const [escolhida, setEscolhida] = useState<string | null>(null);
  const [estado, setEstado] = useState<Estado | null>(null);
  const id = useId();
  const valor = escolhida ?? inicial;
  const data = lerData(valor);
  const chave = data ? `${String(data.getMonth() + 1).padStart(2, "0")}-${String(data.getDate()).padStart(2, "0")}` : null;

  useEffect(() => {
    if (!chave) return;
    const controle = new AbortController();
    fetch(`/api/santo-do-dia/${chave}`, { signal: controle.signal })
      .then((r) => (r.ok ? (r.json() as Promise<SantosDoDia>) : Promise.reject(new Error(String(r.status)))))
      .then((dados) => setEstado({ chave, tipo: "pronto", dados }))
      .catch(() => {
        if (!controle.signal.aborted) setEstado({ chave, tipo: "erro" });
      });
    return () => controle.abort();
  }, [chave]);

  function ir(d: Date) {
    const v = iso(d);
    setEscolhida(v);
    const q = new URLSearchParams(location.search);
    q.set("data", v);
    history.replaceState(null, "", `${location.pathname}?${q}`);
  }
  const deslocar = (dias: number) => {
    const d = new Date(data ?? new Date());
    d.setDate(d.getDate() + dias);
    ir(d);
  };

  const atual = estado && estado.chave === chave ? estado : null;

  return (
    <section className="sd-painel" aria-labelledby={`${id}-titulo`}>
      <span className="ed-sobretitulo">Calendário oficial</span>
      <h2 id={`${id}-titulo`}>Santos lembrados nesta data</h2>
      <div className="sd-datas">
        <label htmlFor={`${id}-data`}>
          Escolha uma data
          <input
            id={`${id}-data`}
            type="date"
            value={valor ?? ""}
            onChange={(e) => {
              const d = lerData(e.target.value);
              if (d) ir(d);
            }}
          />
        </label>
        <button type="button" className="ed-botao" onClick={() => ir(new Date())}>
          Hoje
        </button>
        <button type="button" className="ed-botao ed-botao--secundario" onClick={() => deslocar(-1)} aria-label="Dia anterior">
          ‹ Anterior
        </button>
        <button type="button" className="ed-botao ed-botao--secundario" onClick={() => deslocar(1)} aria-label="Dia seguinte">
          Próximo ›
        </button>
      </div>
      <p className="sd-escolhida" aria-live="polite">
        {data ? <>Data escolhida: {extenso(data)}.</> : " "}
      </p>

      <div className="sd-resultado" aria-busy={!atual}>
        {!atual ? (
          <p className="sd-estado">Consultando o calendário oficial…</p>
        ) : atual.tipo === "erro" ? (
          <p className="sd-estado" role="alert">
            Não foi possível carregar os santos agora. Tente novamente em instantes ou consulte o Vatican News pelo botão abaixo.
          </p>
        ) : atual.dados.santos.length === 0 ? (
          <p className="sd-estado">A fonte oficial não trouxe santos para esta data.</p>
        ) : (
          atual.dados.santos.map((s) => (
            <article key={s.nome} className="sd-santo">
              {s.imagem ? (
                // eslint-disable-next-line @next/next/no-img-element -- imagem oficial do Vatican News, de outro domínio
                <img src={s.imagem} alt="" loading="lazy" decoding="async" referrerPolicy="no-referrer" width={750} height={422} onError={(e) => (e.currentTarget.hidden = true)} />
              ) : null}
              <div>
                <h3>{s.nome}</h3>
                {s.resumo.map((p, i) => (
                  <p key={i}>{p}</p>
                ))}
                {s.link ? (
                  <a href={s.link} target="_blank" rel="noopener noreferrer" className="sd-leia">
                    Ler a história completa no Vatican News ↗
                  </a>
                ) : null}
              </div>
            </article>
          ))
        )}
      </div>

      <div className="sd-oficial">
        <p>Para a lista oficial completa desta data, consulte o Vatican News.</p>
        <a className="ed-botao ed-botao--secundario" href={data ? oficial(data) : "https://www.vaticannews.va/pt/santo-do-dia.html"} target="_blank" rel="noopener noreferrer">
          Abrir no Vatican News ↗
        </a>
      </div>
      <p className="sd-fonte">
        O calendário depende só do dia e do mês. Fonte:{" "}
        <a href="https://www.vaticannews.va/pt/santo-do-dia.html" target="_blank" rel="noopener noreferrer">
          Vatican News · Santo do Dia
        </a>
        . Histórias, imagens e respectivos direitos pertencem à fonte original.
      </p>
    </section>
  );
}
