"use client";

import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { JanelaDeEntrada, useConta } from "@/components/conta/Conta";
import { Editor, type Rascunho } from "./Editor";

// Painel de publicações (no jeito do Blogger): lista de postagens com abas e busca, e o editor.

export type ItemDaLista = {
  id: string;
  titulo: string;
  slug: string;
  resumo: string;
  capa: string;
  marcadores: string[];
  estado: "rascunho" | "publicado";
  publicadoEm: number;
  atualizadoEm: number;
  autor: string;
  blogger?: string;
};

type Aba = "todas" | "publicadas" | "rascunhos" | "agendadas";

export async function pedirPainel(corpo: Record<string, unknown>) {
  const r = await fetch("/api/publicacoes/admin", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(corpo) });
  const j = (await r.json().catch(() => ({}))) as Record<string, unknown> & { erro?: string; erros?: string[] };
  if (!r.ok) throw new Error([j.erro ?? "Não foi possível concluir.", ...(j.erros ?? [])].join(" "));
  return j;
}

const nada = () => () => {};
const buscaDaUrl = () => location.search;
const semAcento = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
const aCadaMinuto = (avisar: () => void) => {
  const t = setInterval(avisar, 30_000);
  return () => clearInterval(t);
};
const minutoAtual = () => Math.floor(Date.now() / 60_000) * 60_000;
const quando = (ms: number) => new Date(ms).toLocaleString("pt-BR", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });

export function PainelDePublicacoes() {
  const { usuario, setUsuario, sair } = useConta();
  const janela = useRef<HTMLDialogElement>(null);
  const [lista, setLista] = useState<ItemDaLista[] | null>(null);
  const [erro, setErro] = useState("");
  const [aviso, setAviso] = useState("");
  const [aba, setAba] = useState<Aba>("todas");
  const [termo, setTermo] = useState("");
  const [editando, setEditando] = useState<Rascunho | null>(null);
  const busca = useSyncExternalStore(nada, buscaDaUrl, () => "");
  const [urlLida, setUrlLida] = useState(false);
  const agora = useSyncExternalStore(aCadaMinuto, minutoAtual, () => 0);

  const carregar = useCallback(async () => {
    setErro("");
    const r = await fetch("/api/publicacoes/admin", { cache: "no-store" });
    const j = (await r.json().catch(() => ({}))) as { publicacoes?: ItemDaLista[]; erro?: string };
    if (!r.ok) {
      setErro(j.erro ?? "Não foi possível carregar as publicações.");
      return;
    }
    setLista(j.publicacoes ?? []);
  }, []);

  const abrir = useCallback(async (id: string) => {
    setErro("");
    const r = await fetch(`/api/publicacoes/admin?id=${encodeURIComponent(id)}`, { cache: "no-store" });
    const j = (await r.json().catch(() => ({}))) as { publicacao?: Rascunho; erro?: string };
    if (!r.ok || !j.publicacao) {
      setErro(j.erro ?? "Não foi possível abrir a publicação.");
      return;
    }
    setEditando(j.publicacao);
  }, []);

  useEffect(() => {
    if (!usuario?.admin) return;
    void (async () => {
      await carregar();
      if (urlLida) return;
      setUrlLida(true);
      const p = new URLSearchParams(busca);
      const id = p.get("editar");
      if (id) await abrir(id);
      else if (p.has("nova")) setEditando(novaPublicacao());
    })();
  }, [usuario, carregar, abrir, busca, urlLida]);

  const marcadoresUsados = useMemo(() => [...new Set((lista ?? []).flatMap((p) => p.marcadores))].sort((a, b) => a.localeCompare(b, "pt-BR")), [lista]);

  if (usuario === undefined) return <p className="pn-estado">Carregando…</p>;
  if (!usuario || !usuario.admin)
    return (
      <section className="pn-porta">
        <h1>Área restrita</h1>
        <p>{usuario ? "Sua conta não tem acesso a esta área." : "Entre com a conta de administração para continuar."}</p>
        {!usuario ? (
          <button type="button" className="pn-botao pn-botao--forte" onClick={() => janela.current?.showModal()}>
            Entrar
          </button>
        ) : (
          <>
            <p className="pn-conta">
              Conectado como <strong>{usuario.email || usuario.nome}</strong>
              <br />
              Código da conta: <code>{usuario.uid}</code>
            </p>
            <button type="button" className="pn-botao" onClick={() => void sair()}>
              Sair e entrar com outra conta
            </button>
          </>
        )}
        <JanelaDeEntrada janela={janela} titulo="Entrar" aoEntrar={(u) => setUsuario(u)} />
      </section>
    );

  if (editando)
    return (
      <Editor
        inicial={editando}
        marcadoresUsados={marcadoresUsados}
        aoVoltar={() => {
          setEditando(null);
          history.replaceState(null, "", "/painel/publicacoes");
          void carregar();
        }}
      />
    );

  const tipo = (p: ItemDaLista) => (p.estado === "rascunho" ? "rascunho" : p.publicadoEm > agora + 60_000 ? "agendada" : "publicada");
  const contagem = { todas: lista?.length ?? 0, publicadas: 0, rascunhos: 0, agendadas: 0 };
  for (const p of lista ?? []) contagem[tipo(p) === "rascunho" ? "rascunhos" : tipo(p) === "agendada" ? "agendadas" : "publicadas"]++;
  const t = semAcento(termo.trim());
  const visiveis = (lista ?? []).filter(
    (p) =>
      (aba === "todas" || (aba === "publicadas" && tipo(p) === "publicada") || (aba === "rascunhos" && tipo(p) === "rascunho") || (aba === "agendadas" && tipo(p) === "agendada")) &&
      (!t || semAcento(`${p.titulo} ${p.marcadores.join(" ")}`).includes(t)),
  );

  async function agir(corpo: Record<string, unknown>, ok: string) {
    setErro("");
    setAviso("");
    try {
      const j = await pedirPainel(corpo);
      setAviso(typeof j.importadas === "number" ? (j.importadas ? `${j.importadas} postagem(ns) importada(s) do Blogger.` : "Nenhuma postagem nova no Blogger.") : ok);
      await carregar();
    } catch (e) {
      setErro((e as Error).message);
    }
  }

  return (
    <section className="pn-lista" aria-labelledby="pn-titulo">
      <div className="pn-topo">
        <h1 id="pn-titulo">Postagens</h1>
        <div className="pn-topo__acoes">
          <span className="pn-quem">{usuario.nome || usuario.email}</span>
          <button type="button" className="pn-botao pn-botao--forte" onClick={() => setEditando(novaPublicacao())}>
            + Nova postagem
          </button>
        </div>
      </div>

      <div className="pn-barra">
        <div className="pn-abas" role="tablist" aria-label="Filtrar postagens">
          {(
            [
              ["todas", "Todas"],
              ["publicadas", "Publicadas"],
              ["rascunhos", "Rascunhos"],
              ["agendadas", "Agendadas"],
            ] as [Aba, string][]
          ).map(([k, nome]) => (
            <button key={k} type="button" role="tab" aria-selected={aba === k} onClick={() => setAba(k)}>
              {nome} <span>{contagem[k]}</span>
            </button>
          ))}
        </div>
        <input type="search" placeholder="Pesquisar postagens" aria-label="Pesquisar postagens" value={termo} onChange={(e) => setTermo(e.target.value)} />
      </div>

      {erro ? <p className="pn-erro" role="alert">{erro}</p> : null}
      {aviso ? <p className="pn-aviso" role="status">{aviso}</p> : null}

      {lista === null ? (
        <p className="pn-estado">Carregando postagens…</p>
      ) : visiveis.length ? (
        <ul className="pn-itens">
          {visiveis.map((p) => {
            const k = tipo(p);
            return (
              <li key={p.id} className="pn-item">
                <button type="button" className="pn-item__abrir" onClick={() => void abrir(p.id)}>
                  <span className="pn-item__titulo">{p.titulo || "(sem título)"}</span>
                  <span className="pn-item__info">
                    <span className={`pn-selo pn-selo--${k}`}>{k === "rascunho" ? "Rascunho" : k === "agendada" ? "Agendada" : "Publicada"}</span>
                    {p.marcadores.slice(0, 4).map((m) => (
                      <span key={m} className="pn-marcador">
                        {m}
                      </span>
                    ))}
                  </span>
                </button>
                <span className="pn-item__data">
                  {k === "rascunho" ? `Editado em ${quando(p.atualizadoEm)}` : `${k === "agendada" ? "Agendada para" : "Publicada em"} ${quando(p.publicadoEm)}`}
                </span>
                <span className="pn-item__acoes">
                  <button type="button" onClick={() => void abrir(p.id)}>
                    Editar
                  </button>
                  {k === "publicada" ? (
                    <a href={`/publicacoes/${p.slug}`} target="_blank" rel="noopener">
                      Ver
                    </a>
                  ) : null}
                  {p.estado === "publicado" ? (
                    <button type="button" onClick={() => void agir({ acao: "estado", id: p.id, estado: "rascunho" }, "Revertida para rascunho.")}>
                      Reverter para rascunho
                    </button>
                  ) : (
                    <button type="button" onClick={() => void agir({ acao: "estado", id: p.id, estado: "publicado" }, "Publicada.")}>
                      Publicar
                    </button>
                  )}
                  <button
                    type="button"
                    className="pn-perigo"
                    onClick={() => {
                      if (confirm(`Excluir “${p.titulo}”? Esta ação não pode ser desfeita.`)) void agir({ acao: "excluir", id: p.id }, "Postagem excluída.");
                    }}
                  >
                    Excluir
                  </button>
                </span>
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="pn-estado">{lista.length ? "Nenhuma postagem aqui." : "Nenhuma postagem ainda. Crie a primeira ou importe as do Blogger."}</p>
      )}

      <details className="pn-ferramentas">
        <summary>Ferramentas</summary>
        <p>Traz para cá as postagens do Blogger (liturgia-br.blogspot.com) que ainda não foram importadas, com título, texto, imagens, marcadores e data originais.</p>
        <button type="button" className="pn-botao" onClick={() => void agir({ acao: "importarBlogger" }, "")}>
          Importar postagens do Blogger
        </button>
      </details>
    </section>
  );
}

function novaPublicacao(): Rascunho {
  return { id: "", titulo: "", slug: "", resumo: "", capa: "", marcadores: [], estado: "rascunho", publicadoEm: 0, html: "" };
}
