"use client";

import { Fragment, useCallback, useEffect, useId, useMemo, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import { JanelaDeEntrada, useConta } from "@/components/conta/Conta";
import { semAcento } from "@/lib/texto";
import type { Canal, Denuncia, Mensagem, Papel, Perfil } from "@/lib/comunidade";

// Comunidade do Liturgia.br. O navegador só conversa com /api/comunidade: quem é a pessoa, o que
// ela pode fazer e o que vai para o banco é decidido no servidor. Atualiza a cada poucos segundos
// enquanto a aba está visível.

const ATUALIZAR_A_CADA = 4000;
const LIMITE = 1000;
const NOME_DO_PAPEL: Record<Papel, string> = { membro: "Membro", moderador: "Moderação", admin: "Administração" };

type Inicio = { eu: Perfil & { email: string }; canais: Canal[]; conversas: { uid: string; nome: string; ts: number }[]; privadas: boolean; emojis: string[] };
type Fixada = { id: string; nome: string; texto: string } | null;

async function pedir<T = Record<string, unknown>>(url: string, corpo?: Record<string, unknown>): Promise<T> {
  const r = await fetch(url, corpo ? { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(corpo) } : { cache: "no-store" });
  const j = (await r.json().catch(() => ({}))) as T & { erro?: string };
  if (!r.ok) throw Object.assign(new Error(j.erro ?? "Não foi possível concluir."), { status: r.status });
  return j;
}

const iniciais = (nome: string) =>
  nome
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]!.toUpperCase())
    .join("") || "?";
const corDe = (uid: string) => {
  let h = 0;
  for (const ch of uid) h = (h * 31 + ch.charCodeAt(0)) % 360;
  return `hsl(${h} 42% 38%)`;
};
const hora = (ts: number) => new Date(ts).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });
function rotuloDoDia(ts: number, hoje: string) {
  const d = new Date(ts);
  const chave = d.toDateString();
  if (chave === hoje) return "Hoje";
  const ontem = new Date(hoje);
  ontem.setDate(ontem.getDate() - 1);
  if (chave === ontem.toDateString()) return "Ontem";
  return d.toLocaleDateString("pt-BR", { day: "2-digit", month: "long", year: "numeric" });
}

/** Texto com links clicáveis (sem HTML: o React escapa tudo). */
function ComLinks({ texto }: { texto: string }) {
  const partes = texto.split(/(https?:\/\/[^\s<>"']+)/g);
  return (
    <>
      {partes.map((p, i) =>
        /^https?:\/\//.test(p) ? (
          <a key={i} href={p} target="_blank" rel="noopener noreferrer nofollow ugc">
            {p}
          </a>
        ) : (
          <Fragment key={i}>{p}</Fragment>
        ),
      )}
    </>
  );
}

function Avatar({ uid, nome }: { uid: string; nome: string }) {
  return (
    <span className="cm-avatar" style={{ background: uid === "sistema" ? "var(--ouro)" : corDe(uid) }} aria-hidden="true">
      {uid === "sistema" ? "✦" : iniciais(nome)}
    </span>
  );
}

export function Comunidade() {
  const { usuario, setUsuario, sair } = useConta();
  const janelaEntrada = useRef<HTMLDialogElement>(null);
  const [pedido, setPedido] = useState<{ modo: "entrar" | "cadastrar" }>();
  const abrirEntrada = (modo: "entrar" | "cadastrar") => {
    setPedido({ modo });
    janelaEntrada.current?.showModal();
  };

  if (usuario === undefined) return <p className="cm-carregando">Carregando…</p>;
  if (!usuario)
    return (
      <section className="cm-boas-vindas">
        <div className="cm-boas-vindas__simbolo" aria-hidden="true">
          ✝
        </div>
        <h2>Converse com quem também reza</h2>
        <p>
          Canais para intenções de oração, reflexões sobre a liturgia do dia e avisos, com moderação. Para participar, entre com sua conta ou crie uma nova: basta um
          e-mail e uma senha.
        </p>
        <div className="cm-linha cm-linha--centro">
          <button type="button" className="ed-botao" onClick={() => abrirEntrada("entrar")}>
            Entrar
          </button>
          <button type="button" className="ed-botao ed-botao--secundario" onClick={() => abrirEntrada("cadastrar")}>
            Criar conta
          </button>
        </div>
        <ul className="cm-regras">
          <li>Respeito e caridade em todas as conversas.</li>
          <li>Nada de propaganda, correntes ou conteúdo impróprio.</li>
          <li>Mensagens podem ser denunciadas e removidas pela moderação.</li>
        </ul>
        <JanelaDeEntrada
          janela={janelaEntrada}
          titulo="Entrar na comunidade"
          permitirCadastro
          pedido={pedido}
          aoEntrar={(u) => setUsuario(u)}
        />
      </section>
    );
  return <Sala aoSair={sair} />;
}

function Sala({ aoSair }: { aoSair: () => void }) {
  const ids = useId();
  const [inicio, setInicio] = useState<Inicio | null>(null);
  const [erroInicio, setErroInicio] = useState("");
  const [local, setLocal] = useState("c:global");
  const [nomeDaConversa, setNomeDaConversa] = useState<Record<string, string>>({});
  const [dados, setDados] = useState<{ local: string; mensagens: Mensagem[]; fixada: Fixada } | null>(null);
  const [menuAberto, setMenuAberto] = useState(false);
  const [filtro, setFiltro] = useState("");
  const [buscaNaConversa, setBuscaNaConversa] = useState<string | null>(null);
  const [aviso, setAviso] = useState<string | null>(null);
  const [versao, setVersao] = useState(0); // força recarregar as mensagens após uma ação
  const [versaoInicio, setVersaoInicio] = useState(0);

  useEffect(() => {
    if (!aviso) return;
    const t = setTimeout(() => setAviso(null), 3500);
    return () => clearTimeout(t);
  }, [aviso]);

  /* início: perfil, canais e conversas */
  useEffect(() => {
    let vivo = true;
    const carregar = () =>
      pedir<Inicio>("/api/comunidade?inicio=1")
        .then((j) => vivo && (setInicio(j), setErroInicio("")))
        .catch((e: Error & { status?: number }) => {
          if (!vivo) return;
          if (e.status === 401) aoSair();
          else setErroInicio(e.message);
        });
    void carregar();
    const t = setInterval(() => document.visibilityState === "visible" && carregar(), 30_000);
    return () => {
      vivo = false;
      clearInterval(t);
    };
  }, [aoSair, versaoInicio]);

  /* mensagens do local aberto */
  useEffect(() => {
    let vivo = true;
    const carregar = () =>
      pedir<{ mensagens: Mensagem[]; fixada: Fixada }>(`/api/comunidade?local=${encodeURIComponent(local)}`)
        .then((j) => vivo && setDados({ local, ...j }))
        .catch(() => {});
    void carregar();
    const t = setInterval(() => document.visibilityState === "visible" && carregar(), ATUALIZAR_A_CADA);
    return () => {
      vivo = false;
      clearInterval(t);
    };
  }, [local, versao]);

  const atual = dados?.local === local ? dados : null;
  const canal = inicio?.canais.find((c) => `c:${c.id}` === local);
  const outroUid = local.startsWith("p:") ? local.slice(2) : null;
  const tituloDoLocal = canal ? canal.nome : outroUid ? (inicio?.conversas.find((c) => c.uid === outroUid)?.nome ?? nomeDaConversa[outroUid] ?? "Conversa") : "";
  const eu = inicio?.eu;
  const moderador = eu?.papel === "admin" || eu?.papel === "moderador";

  async function agir(corpo: Record<string, unknown>, sucesso?: string) {
    try {
      await pedir("/api/comunidade", { local, ...corpo });
      if (sucesso) setAviso(sucesso);
      setVersao((v) => v + 1);
      return true;
    } catch (e) {
      setAviso((e as Error).message);
      return false;
    }
  }

  function abrir(novo: string, nome?: string) {
    setLocal(novo);
    setMenuAberto(false);
    setBuscaNaConversa(null);
    if (nome && novo.startsWith("p:")) setNomeDaConversa((n) => ({ ...n, [novo.slice(2)]: nome }));
  }

  /* janelas */
  const janelaPerfil = useRef<HTMLDialogElement>(null);
  const [perfilAberto, setPerfilAberto] = useState<Perfil | null>(null);
  async function verPerfil(uid: string) {
    if (uid === "sistema") return;
    try {
      const j = await pedir<{ perfil: Perfil }>(`/api/comunidade?perfil=${encodeURIComponent(uid)}`);
      setPerfilAberto(j.perfil);
      janelaPerfil.current?.showModal();
    } catch (e) {
      setAviso((e as Error).message);
    }
  }
  const janelaModeracao = useRef<HTMLDialogElement>(null);
  const [abrirModeracao, setAbrirModeracao] = useState(0);

  const termo = semAcento(filtro.trim());
  const canaisVisiveis = (inicio?.canais ?? []).filter((c) => !termo || semAcento(c.nome).includes(termo));
  const conversasVisiveis = (inicio?.conversas ?? []).filter((c) => !termo || semAcento(c.nome).includes(termo));

  if (erroInicio && !inicio)
    return (
      <p className="cm-carregando" role="alert">
        {erroInicio}{" "}
        <button type="button" className="cm-botao" onClick={() => setVersaoInicio((v) => v + 1)}>
          Tentar novamente
        </button>
      </p>
    );
  if (!inicio || !eu) return <p className="cm-carregando">Abrindo a comunidade…</p>;

  return (
    <div className="cm-app" data-menu={menuAberto || undefined}>
      <div className="cm-veu" onClick={() => setMenuAberto(false)} aria-hidden="true" />
      <aside className="cm-lado" aria-label="Canais e conversas">
        <div className="cm-lado__busca">
          <label htmlFor={`${ids}-f`} className="sr-only">
            Buscar canal ou conversa
          </label>
          <input id={`${ids}-f`} type="search" placeholder="Buscar…" value={filtro} onChange={(e) => setFiltro(e.target.value)} />
        </div>
        <nav className="cm-lado__lista">
          <p className="cm-lado__titulo">Canais</p>
          {canaisVisiveis.map((c) => (
            <button key={c.id} type="button" className="cm-item" aria-current={local === `c:${c.id}` || undefined} onClick={() => abrir(`c:${c.id}`)}>
              <span className="cm-item__emoji" aria-hidden="true">
                {c.emoji}
              </span>
              <span className="cm-item__nome">{c.nome}</span>
              {c.soAdmins ? <span className="cm-etiqueta">avisos</span> : null}
            </button>
          ))}
          <p className="cm-lado__titulo">Mensagens privadas</p>
          {!inicio.privadas ? (
            <p className="cm-lado__nota">Ficam disponíveis quando o banco de dados estiver fechado ao público (configuração do site).</p>
          ) : conversasVisiveis.length ? (
            conversasVisiveis.map((c) => (
              <button key={c.uid} type="button" className="cm-item" aria-current={local === `p:${c.uid}` || undefined} onClick={() => abrir(`p:${c.uid}`)}>
                <Avatar uid={c.uid} nome={c.nome} />
                <span className="cm-item__nome">{c.nome}</span>
              </button>
            ))
          ) : (
            <p className="cm-lado__nota">Toque no nome de alguém numa mensagem para conversar em particular.</p>
          )}
        </nav>
        <div className="cm-eu">
          <button type="button" className="cm-eu__perfil" onClick={() => { setPerfilAberto({ ...eu }); janelaPerfil.current?.showModal(); }} aria-label="Meu perfil">
            <Avatar uid={eu.uid} nome={eu.nome} />
            <span>
              <strong>{eu.nome}</strong>
              <small>{NOME_DO_PAPEL[eu.papel]}</small>
            </span>
          </button>
          {moderador ? (
            <button type="button" className="cm-icone" onClick={() => { setAbrirModeracao((n) => n + 1); janelaModeracao.current?.showModal(); }} aria-label="Moderação" title="Moderação">
              🛡
            </button>
          ) : null}
          <button type="button" className="cm-icone" onClick={aoSair} aria-label="Sair" title="Sair">
            ⎋
          </button>
        </div>
      </aside>

      <section className="cm-conversa" aria-label={tituloDoLocal}>
        <header className="cm-topo">
          <button type="button" className="cm-icone cm-so-celular" onClick={() => setMenuAberto(true)} aria-label="Abrir canais">
            ☰
          </button>
          <div className="cm-topo__titulo">
            <h2>
              {canal ? <span aria-hidden="true">{canal.emoji} </span> : null}
              {tituloDoLocal}
            </h2>
            <small>{canal ? canal.descricao : "Conversa privada"}</small>
          </div>
          <button type="button" className="cm-icone" onClick={() => setBuscaNaConversa((b) => (b === null ? "" : null))} aria-label="Buscar nesta conversa" aria-pressed={buscaNaConversa !== null}>
            ⌕
          </button>
        </header>
        {buscaNaConversa !== null ? (
          <div className="cm-busca">
            <input autoFocus type="search" aria-label="Buscar nesta conversa" placeholder="Buscar nas mensagens…" value={buscaNaConversa} onChange={(e) => setBuscaNaConversa(e.target.value)} />
          </div>
        ) : null}
        {atual?.fixada ? (
          <button type="button" className="cm-fixada" onClick={() => document.getElementById(`m-${atual.fixada!.id}`)?.scrollIntoView({ block: "center", behavior: "smooth" })}>
            <span aria-hidden="true">📌</span>
            <span>
              <strong>{atual.fixada.nome}:</strong> {atual.fixada.texto}
            </span>
          </button>
        ) : null}

        <Mensagens
          chave={local}
          mensagens={atual?.mensagens ?? null}
          busca={buscaNaConversa}
          eu={eu}
          moderador={!!moderador && !!canal}
          emojis={inicio.emojis}
          agir={agir}
          verPerfil={verPerfil}
          canal={!!canal}
        />

        <Composicao
          key={local}
          bloqueio={eu.suspenso ? "Sua conta está suspensa pela moderação." : canal?.soAdmins && eu.papel !== "admin" ? "Somente a administração publica neste canal." : null}
          enviar={(texto, resposta) => agir({ acao: "enviar", texto, resposta })}
          editar={(id, texto) => agir({ acao: "editar", id, texto }, "Mensagem editada.")}
        />
      </section>

      <dialog ref={janelaPerfil} className="cm-janela" aria-labelledby={`${ids}-p`} onClick={(e) => e.target === e.currentTarget && e.currentTarget.close()}>
        <button type="button" className="cm-fechar" onClick={() => janelaPerfil.current?.close()} aria-label="Fechar">
          ×
        </button>
        {perfilAberto ? (
          <JanelaPerfil
            key={perfilAberto.uid + perfilAberto.nome}
            idTitulo={`${ids}-p`}
            perfil={perfilAberto}
            proprio={perfilAberto.uid === eu.uid}
            privadas={inicio.privadas}
            aoSalvar={async (nome, bio) => {
              try {
                await pedir("/api/comunidade", { acao: "perfil", nome, bio });
                setAviso("Perfil atualizado.");
                setVersaoInicio((v) => v + 1);
                janelaPerfil.current?.close();
              } catch (e) {
                setAviso((e as Error).message);
              }
            }}
            aoConversar={() => {
              janelaPerfil.current?.close();
              abrir(`p:${perfilAberto.uid}`, perfilAberto.nome);
            }}
            aoDenunciar={async (motivo) => {
              try {
                await pedir("/api/comunidade", { acao: "denunciarUsuario", uid: perfilAberto.uid, motivo });
                setAviso("Denúncia enviada à moderação.");
                janelaPerfil.current?.close();
              } catch (e) {
                setAviso((e as Error).message);
              }
            }}
          />
        ) : null}
      </dialog>

      {moderador ? (
        <dialog ref={janelaModeracao} className="cm-janela cm-janela--larga" aria-labelledby={`${ids}-m`} onClick={(e) => e.target === e.currentTarget && e.currentTarget.close()}>
          <button type="button" className="cm-fechar" onClick={() => janelaModeracao.current?.close()} aria-label="Fechar">
            ×
          </button>
          <Moderacao
            key={abrirModeracao}
            idTitulo={`${ids}-m`}
            eu={eu}
            canais={inicio.canais}
            avisar={setAviso}
            aoMudar={() => {
              setVersao((v) => v + 1);
              setVersaoInicio((v) => v + 1);
            }}
          />
        </dialog>
      ) : null}

      <p className="cm-aviso" role="status" aria-live="polite" data-visivel={aviso ? "" : undefined}>
        {aviso}
      </p>
    </div>
  );
}

/* ---------- lista de mensagens ---------- */

function Mensagens({
  chave, mensagens, busca, eu, moderador, canal, emojis, agir, verPerfil,
}: {
  chave: string;
  mensagens: Mensagem[] | null;
  busca: string | null;
  eu: Perfil;
  moderador: boolean;
  canal: boolean;
  emojis: string[];
  agir: (c: Record<string, unknown>, sucesso?: string) => Promise<boolean>;
  verPerfil: (uid: string) => void;
}) {
  const lista = useRef<HTMLDivElement>(null);
  const colado = useRef(true);
  const [reagindo, setReagindo] = useState<string | null>(null);

  const visiveis = useMemo(() => {
    const t = semAcento((busca ?? "").trim());
    return (mensagens ?? []).filter((m) => !t || semAcento(`${m.nome} ${m.texto}`).includes(t));
  }, [mensagens, busca]);

  // Rola para o fim quando chegam mensagens, se a pessoa já estava no fim.
  const ultima = visiveis.at(-1)?.id;
  useEffect(() => {
    const el = lista.current;
    if (el && colado.current) el.scrollTop = el.scrollHeight;
  }, [ultima, chave]);
  useEffect(() => {
    colado.current = true;
  }, [chave]);

  const hoje = useMemo(() => new Date().toDateString(), []);
  const responder = useCallback((m: Mensagem) => window.dispatchEvent(new CustomEvent("cm:responder", { detail: m })), []);
  const editarM = useCallback((m: Mensagem) => window.dispatchEvent(new CustomEvent("cm:editar", { detail: m })), []);

  if (mensagens === null) return <div className="cm-mensagens"><p className="cm-carregando">Carregando mensagens…</p></div>;

  let diaAnterior = "";
  return (
    <div
      ref={lista}
      className="cm-mensagens"
      role="log"
      aria-live="polite"
      onScroll={(e) => {
        const el = e.currentTarget;
        colado.current = el.scrollHeight - el.scrollTop - el.clientHeight < 80;
      }}
    >
      {!visiveis.length ? (
        <p className="cm-vazio">{busca ? "Nenhuma mensagem encontrada." : "Ainda não há mensagens aqui. Comece a conversa!"}</p>
      ) : (
        visiveis.map((m) => {
          const dia = rotuloDoDia(m.ts, hoje);
          const separador = dia !== diaAnterior;
          diaAnterior = dia;
          const minha = m.uid === eu.uid;
          return (
            <Fragment key={m.id}>
              {separador ? (
                <div className="cm-dia" role="separator">
                  <span>{dia}</span>
                </div>
              ) : null}
              {m.sistema ? (
                <p className="cm-sistema" id={`m-${m.id}`}>
                  {m.texto}
                </p>
              ) : (
                <article className="cm-msg" data-minha={minha || undefined} id={`m-${m.id}`} tabIndex={-1}>
                  <button type="button" className="cm-msg__avatar" onClick={() => verPerfil(m.uid)} aria-label={`Perfil de ${m.nome}`}>
                    <Avatar uid={m.uid} nome={m.nome} />
                  </button>
                  <div className="cm-msg__corpo">
                    <div className="cm-msg__cabeca">
                      <button type="button" className="cm-msg__nome" onClick={() => verPerfil(m.uid)}>
                        {m.nome}
                      </button>
                      <time dateTime={new Date(m.ts).toISOString()}>{hora(m.ts)}</time>
                      {m.editado ? <span className="cm-msg__editada">(editada)</span> : null}
                    </div>
                    {m.resposta ? (
                      <button type="button" className="cm-msg__citacao" onClick={() => document.getElementById(`m-${m.resposta!.id}`)?.scrollIntoView({ block: "center", behavior: "smooth" })}>
                        <strong>{m.resposta.nome}</strong> {m.resposta.trecho}
                      </button>
                    ) : null}
                    <p className="cm-msg__texto">
                      <ComLinks texto={m.texto} />
                    </p>
                    {Object.keys(m.reacoes).length ? (
                      <div className="cm-reacoes">
                        {Object.entries(m.reacoes).map(([e, quem]) => (
                          <button key={e} type="button" aria-pressed={quem.includes(eu.uid)} onClick={() => agir({ acao: "reagir", id: m.id, emoji: e })} aria-label={`${e} ${quem.length}`}>
                            {e} <span>{quem.length}</span>
                          </button>
                        ))}
                      </div>
                    ) : null}
                    {reagindo === m.id ? (
                      <div className="cm-reacoes cm-reacoes--escolha" role="group" aria-label="Escolha uma reação">
                        {emojis.map((e) => (
                          <button key={e} type="button" onClick={() => { setReagindo(null); void agir({ acao: "reagir", id: m.id, emoji: e }); }}>
                            {e}
                          </button>
                        ))}
                      </div>
                    ) : null}
                  </div>
                  <div className="cm-msg__acoes">
                    <button type="button" onClick={() => responder(m)} title="Responder" aria-label="Responder">
                      ↩
                    </button>
                    <button type="button" onClick={() => setReagindo((r) => (r === m.id ? null : m.id))} title="Reagir" aria-label="Reagir">
                      ☺
                    </button>
                    {minha ? (
                      <button type="button" onClick={() => editarM(m)} title="Editar" aria-label="Editar">
                        ✎
                      </button>
                    ) : null}
                    {minha || moderador ? (
                      <button type="button" onClick={() => confirm("Apagar esta mensagem?") && agir({ acao: "apagar", id: m.id }, "Mensagem apagada.")} title="Apagar" aria-label="Apagar">
                        🗑
                      </button>
                    ) : null}
                    {moderador && canal ? (
                      <button type="button" onClick={() => agir({ acao: "fixar", id: m.id }, "Mensagem fixada no topo.")} title="Fixar" aria-label="Fixar no topo">
                        📌
                      </button>
                    ) : null}
                    {!minha ? (
                      <button
                        type="button"
                        onClick={() => {
                          const motivo = prompt("Por que esta mensagem deve ser revista? (opcional)");
                          if (motivo !== null) void agir({ acao: "denunciar", id: m.id, motivo }, "Denúncia enviada à moderação.");
                        }}
                        title="Denunciar"
                        aria-label="Denunciar"
                      >
                        ⚑
                      </button>
                    ) : null}
                  </div>
                </article>
              )}
            </Fragment>
          );
        })
      )}
    </div>
  );
}

/* ---------- caixa de escrever ---------- */
function Composicao({
  bloqueio, enviar, editar,
}: {
  bloqueio: string | null;
  enviar: (texto: string, resposta?: string) => Promise<boolean>;
  editar: (id: string, texto: string) => Promise<boolean>;
}) {
  const [texto, setTexto] = useState("");
  const [resposta, setResposta] = useState<Mensagem | null>(null);
  const [edicao, setEdicao] = useState<Mensagem | null>(null);
  const [enviando, setEnviando] = useState(false);
  const campo = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    const aoResponder = (e: Event) => {
      setEdicao(null);
      setResposta((e as CustomEvent<Mensagem>).detail);
      campo.current?.focus();
    };
    const aoEditar = (e: Event) => {
      const m = (e as CustomEvent<Mensagem>).detail;
      setResposta(null);
      setEdicao(m);
      setTexto(m.texto);
      campo.current?.focus();
    };
    window.addEventListener("cm:responder", aoResponder);
    window.addEventListener("cm:editar", aoEditar);
    return () => {
      window.removeEventListener("cm:responder", aoResponder);
      window.removeEventListener("cm:editar", aoEditar);
    };
  }, []);

  useEffect(() => {
    const el = campo.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight + 2, 160)}px`;
  }, [texto]);

  async function mandar(e?: FormEvent) {
    e?.preventDefault();
    const t = texto.trim();
    if (!t || enviando) return;
    setEnviando(true);
    const ok = edicao ? await editar(edicao.id, t) : await enviar(t, resposta?.id);
    setEnviando(false);
    if (ok) {
      setTexto("");
      setResposta(null);
      setEdicao(null);
    }
  }
  function tecla(e: KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault();
      void mandar();
    }
    if (e.key === "Escape") {
      setResposta(null);
      if (edicao) {
        setEdicao(null);
        setTexto("");
      }
    }
  }

  if (bloqueio) return <p className="cm-bloqueio">{bloqueio}</p>;
  return (
    <form className="cm-escrever" onSubmit={mandar}>
      {resposta || edicao ? (
        <div className="cm-escrever__contexto">
          <span>
            {edicao ? "Editando sua mensagem" : <>Respondendo a <strong>{resposta!.nome}</strong>: {resposta!.texto.slice(0, 80)}</>}
          </span>
          <button type="button" onClick={() => { setResposta(null); if (edicao) { setEdicao(null); setTexto(""); } }} aria-label="Cancelar">
            ×
          </button>
        </div>
      ) : null}
      <div className="cm-escrever__linha">
        <label htmlFor="cm-texto" className="sr-only">
          Mensagem
        </label>
        <textarea
          id="cm-texto"
          ref={campo}
          rows={1}
          maxLength={LIMITE}
          placeholder="Escreva uma mensagem…"
          value={texto}
          onChange={(e) => setTexto(e.target.value)}
          onKeyDown={tecla}
        />
        <button type="submit" className="cm-enviar" disabled={!texto.trim() || enviando} aria-label={edicao ? "Salvar edição" : "Enviar"}>
          {edicao ? "✓" : "➤"}
        </button>
      </div>
      {texto.length > LIMITE - 150 ? <small className="cm-contador">{LIMITE - texto.length} caracteres restantes</small> : null}
    </form>
  );
}

/* ---------- perfil ---------- */
function JanelaPerfil({
  idTitulo, perfil, proprio, privadas, aoSalvar, aoConversar, aoDenunciar,
}: {
  idTitulo: string;
  perfil: Perfil;
  proprio: boolean;
  privadas: boolean;
  aoSalvar: (nome: string, bio: string) => void;
  aoConversar: () => void;
  aoDenunciar: (motivo: string) => void;
}) {
  const [nome, setNome] = useState(perfil.nome);
  const [bio, setBio] = useState(perfil.bio);
  return (
    <div className="cm-perfil">
      <span className="cm-perfil__avatar" style={{ background: corDe(perfil.uid) }} aria-hidden="true">
        {iniciais(perfil.nome)}
      </span>
      <h2 id={idTitulo}>{proprio ? "Meu perfil" : perfil.nome}</h2>
      <p className="cm-sub">
        {NOME_DO_PAPEL[perfil.papel]}
        {perfil.desde ? ` · desde ${new Date(perfil.desde).toLocaleDateString("pt-BR", { month: "long", year: "numeric" })}` : ""}
        {perfil.suspenso ? " · suspenso" : ""}
      </p>
      {proprio ? (
        <form
          className="cm-form"
          onSubmit={(e) => {
            e.preventDefault();
            aoSalvar(nome, bio);
          }}
        >
          <label>
            Nome de exibição
            <input value={nome} onChange={(e) => setNome(e.target.value)} minLength={2} maxLength={40} required />
          </label>
          <label>
            Sobre mim
            <textarea value={bio} onChange={(e) => setBio(e.target.value)} maxLength={200} rows={3} />
          </label>
          <button type="submit" className="ed-botao">
            Salvar
          </button>
        </form>
      ) : (
        <>
          {perfil.bio ? <p className="cm-perfil__bio">{perfil.bio}</p> : null}
          <div className="cm-linha cm-linha--centro">
            {privadas ? (
              <button type="button" className="ed-botao" onClick={aoConversar}>
                Mensagem privada
              </button>
            ) : null}
            <button
              type="button"
              className="cm-botao"
              onClick={() => {
                const motivo = prompt("Por que este perfil deve ser revisto?");
                if (motivo !== null) aoDenunciar(motivo);
              }}
            >
              Denunciar perfil
            </button>
          </div>
        </>
      )}
    </div>
  );
}

/* ---------- moderação ---------- */
function Moderacao({
  idTitulo, eu, canais, avisar, aoMudar,
}: {
  idTitulo: string;
  eu: Perfil;
  canais: Canal[];
  avisar: (m: string) => void;
  aoMudar: () => void;
}) {
  const [aba, setAba] = useState<"denuncias" | "membros" | "canais">("denuncias");
  const [dados, setDados] = useState<{ denuncias: Denuncia[]; membros: Perfil[] } | null>(null);
  const [versao, setVersao] = useState(0);
  const [busca, setBusca] = useState("");
  const admin = eu.papel === "admin";

  useEffect(() => {
    let vivo = true;
    pedir<{ denuncias: Denuncia[]; membros: Perfil[] }>("/api/comunidade/moderacao")
      .then((j) => vivo && setDados(j))
      .catch((e: Error) => vivo && avisar(e.message));
    return () => {
      vivo = false;
    };
  }, [versao, avisar]);

  async function mod(corpo: Record<string, unknown>, sucesso: string) {
    try {
      await pedir("/api/comunidade/moderacao", corpo);
      avisar(sucesso);
      setVersao((v) => v + 1);
      aoMudar();
    } catch (e) {
      avisar((e as Error).message);
    }
  }
  async function novoCanal(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = e.currentTarget;
    const d = new FormData(f);
    try {
      await pedir("/api/comunidade", { acao: "criarCanal", nome: d.get("nome"), descricao: d.get("descricao"), emoji: d.get("emoji"), soAdmins: d.get("soAdmins") === "on" });
      avisar("Canal criado.");
      f.reset();
      aoMudar();
    } catch (err) {
      avisar((err as Error).message);
    }
  }

  const termo = semAcento(busca.trim());
  return (
    <>
      <h2 id={idTitulo}>Moderação</h2>
      <div className="cm-abas" role="tablist">
        {(
          [
            ["denuncias", `Denúncias${dados ? ` (${dados.denuncias.length})` : ""}`],
            ["membros", "Membros"],
            ...(admin ? [["canais", "Canais"]] : []),
          ] as [typeof aba, string][]
        ).map(([k, t]) => (
          <button key={k} type="button" role="tab" aria-selected={aba === k} onClick={() => setAba(k)}>
            {t}
          </button>
        ))}
      </div>
      {!dados ? (
        <p className="cm-carregando">Carregando…</p>
      ) : aba === "denuncias" ? (
        dados.denuncias.length ? (
          <ul className="cm-mod-lista">
            {dados.denuncias.map((d) => (
              <li key={d.id}>
                <div>
                  <strong>{d.tipo === "mensagem" ? `Mensagem de ${d.alvoNome}` : `Perfil de ${d.alvoNome}`}</strong>
                  {d.trecho ? <blockquote>{d.trecho}</blockquote> : null}
                  <small>
                    Denunciado por {d.porNome} em {new Date(d.ts).toLocaleString("pt-BR")}
                    {d.motivo ? ` · motivo: ${d.motivo}` : ""}
                  </small>
                </div>
                <div className="cm-linha">
                  {d.tipo === "mensagem" && d.local.startsWith("c:") ? (
                    <button type="button" className="cm-botao cm-botao--perigo" onClick={() => mod({ acao: "apagarDenunciada", denuncia: d.id }, "Mensagem removida.")}>
                      Apagar mensagem
                    </button>
                  ) : null}
                  <button type="button" className="cm-botao" onClick={() => confirm(`Suspender ${d.alvoNome}?`) && mod({ acao: "suspender", uid: d.alvo }, "Membro suspenso.")}>
                    Suspender autor
                  </button>
                  <button type="button" className="cm-botao" onClick={() => mod({ acao: "ignorar", denuncia: d.id }, "Denúncia arquivada.")}>
                    Ignorar
                  </button>
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <p className="cm-vazio">Nenhuma denúncia pendente.</p>
        )
      ) : aba === "membros" ? (
        <>
          <input className="cm-mod-busca" type="search" aria-label="Buscar membro" placeholder="Buscar membro…" value={busca} onChange={(e) => setBusca(e.target.value)} />
          <ul className="cm-mod-lista">
            {dados.membros
              .filter((m) => !termo || semAcento(m.nome).includes(termo))
              .map((m) => (
                <li key={m.uid}>
                  <div className="cm-linha">
                    <Avatar uid={m.uid} nome={m.nome} />
                    <span>
                      <strong>{m.nome}</strong>
                      <small>
                        {" "}
                        {NOME_DO_PAPEL[m.papel]}
                        {m.suspenso ? " · suspenso" : ""}
                      </small>
                    </span>
                  </div>
                  {m.uid !== eu.uid ? (
                    <div className="cm-linha">
                      {admin ? (
                        <select aria-label={`Papel de ${m.nome}`} value={m.papel} onChange={(e) => mod({ acao: "papel", uid: m.uid, papel: e.target.value }, "Papel atualizado.")}>
                          <option value="membro">Membro</option>
                          <option value="moderador">Moderação</option>
                          <option value="admin">Administração</option>
                        </select>
                      ) : null}
                      {m.papel !== "admin" ? (
                        m.suspenso ? (
                          <button type="button" className="cm-botao" onClick={() => mod({ acao: "reativar", uid: m.uid }, "Membro reativado.")}>
                            Reativar
                          </button>
                        ) : (
                          <button type="button" className="cm-botao cm-botao--perigo" onClick={() => confirm(`Suspender ${m.nome}?`) && mod({ acao: "suspender", uid: m.uid }, "Membro suspenso.")}>
                            Suspender
                          </button>
                        )
                      ) : null}
                    </div>
                  ) : null}
                </li>
              ))}
          </ul>
        </>
      ) : (
        <>
          <form className="cm-form" onSubmit={novoCanal}>
            <label>
              Nome do canal
              <input name="nome" required minLength={2} maxLength={40} placeholder="Ex.: Pastoral da Juventude" />
            </label>
            <label>
              Descrição
              <input name="descricao" maxLength={120} placeholder="Sobre o que é este canal?" />
            </label>
            <label>
              Emoji
              <input name="emoji" maxLength={4} placeholder="💬" />
            </label>
            <label className="cm-marca">
              <input type="checkbox" name="soAdmins" /> Só a administração publica
            </label>
            <button type="submit" className="ed-botao">
              Criar canal
            </button>
          </form>
          <ul className="cm-mod-lista">
            {canais
              .filter((c) => !c.fixo)
              .map((c) => (
                <li key={c.id}>
                  <span>
                    {c.emoji} <strong>{c.nome}</strong>
                  </span>
                  <button type="button" className="cm-botao cm-botao--perigo" onClick={() => confirm(`Apagar o canal “${c.nome}” e todas as mensagens dele?`) && mod({ acao: "apagarCanal", canal: c.id }, "Canal apagado.")}>
                    Apagar
                  </button>
                </li>
              ))}
          </ul>
        </>
      )}
    </>
  );
}
