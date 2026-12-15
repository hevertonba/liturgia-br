"use client";

import { createContext, Fragment, useCallback, useContext, useEffect, useId, useMemo, useRef, useState, type ClipboardEvent, type FormEvent, type KeyboardEvent } from "react";
import { JanelaDeEntrada, useConta } from "@/components/conta/Conta";
import { semAcento } from "@/lib/texto";
import type { Aviso, Canal, Denuncia, Mensagem, Papel, Perfil, Permissao } from "@/lib/comunidade";
import { enviarImagem, prepararImagem, urlDaImagem } from "./imagens";
import { SalaDeVoz } from "./SalaDeVoz";
import { ConfigCanais } from "./ConfigCanais";
import { Agenda, carregarAgenda } from "./Agenda";
import { UFS } from "@/lib/velas";
import { EvangelhoNoCanal } from "./EvangelhoNoCanal";

// Comunidade do Liturgia.br. O navegador só conversa com /api/comunidade: quem é a pessoa, o que
// ela pode fazer e o que vai para o banco é decidido no servidor. Atualiza a cada poucos segundos
// enquanto a aba está visível.

const ATUALIZAR_A_CADA = 4000;
const LIMITE = 1000;
const NOME_DO_PAPEL: Record<Papel, string> = { membro: "Membro", moderador: "Moderação", admin: "Administração" };

type Inicio = {
  eu: Perfil & { email: string };
  canais: Canal[];
  conversas: { uid: string; nome: string; ts: number }[];
  privadas: boolean;
  emojis: string[];
  atividade: Record<string, number>;
  avisos: Aviso[];
  lidos: number;
  fotos: Record<string, string>;
};
const pode = (papel: Papel, perm: Permissao) => perm === "todos" || (perm === "moderacao" ? papel !== "membro" : papel === "admin");
/** Foto de perfil de cada membro (uid → id da imagem). */
const FotosContexto = createContext<Record<string, string>>({});
type EnvioExtra = { vela?: { cidade: string; uf: string }; imagem?: string; mencoes?: string[] };
const CHAVE_VISTOS = "liturgia:comunidade:vistos";
function lerVistos(): Record<string, number> {
  try {
    return JSON.parse(localStorage.getItem(CHAVE_VISTOS) ?? "{}") as Record<string, number>;
  } catch {
    return {};
  }
}
/** Local inicial: o link de um aviso (?local=…&msg=…) abre direto a conversa. */
function localDaUrl() {
  if (typeof window === "undefined") return "c:global";
  const l = new URLSearchParams(location.search).get("local") ?? "";
  return /^(c:[\w-]{1,40}|p:[\w-]{1,128})$/.test(l) ? l : "c:global";
}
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
const escapar = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
function ComMencoes({ texto, mencoes, euUid }: { texto: string; mencoes?: Record<string, string> | null; euUid?: string }) {
  const pares = Object.entries(mencoes ?? {}).sort((a, b) => b[1].length - a[1].length);
  if (!pares.length) return <>{texto}</>;
  const re = new RegExp(`(${pares.map(([, n]) => "@" + escapar(n)).join("|")})`, "gi");
  return (
    <>
      {texto.split(re).map((p, i) => {
        const dono = p.startsWith("@") ? pares.find(([, n]) => "@" + n.toLowerCase() === p.toLowerCase()) : null;
        return dono ? (
          <span key={i} className="cm-mencao" data-eu={dono[0] === euUid || undefined}>
            {p}
          </span>
        ) : (
          <Fragment key={i}>{p}</Fragment>
        );
      })}
    </>
  );
}
function ComLinks({ texto, mencoes, euUid }: { texto: string; mencoes?: Record<string, string> | null; euUid?: string }) {
  const partes = texto.split(/(https?:\/\/[^\s<>"']+)/g);
  return (
    <>
      {partes.map((p, i) =>
        /^https?:\/\//.test(p) ? (
          <a key={i} href={p} target="_blank" rel="noopener noreferrer nofollow ugc">
            {p}
          </a>
        ) : (
          <ComMencoes key={i} texto={p} mencoes={mencoes} euUid={euUid} />
        ),
      )}
    </>
  );
}

function Avatar({ uid, nome, grande = false }: { uid: string; nome: string; grande?: boolean }) {
  const foto = useContext(FotosContexto)[uid];
  return (
    <span className={`cm-avatar${grande ? " cm-avatar--grande" : ""}`} style={{ background: uid === "sistema" ? "var(--ouro)" : corDe(uid) }} aria-hidden="true">
      {foto ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={urlDaImagem(foto)} alt="" loading="lazy" decoding="async" />
      ) : uid === "sistema" ? (
        "✦"
      ) : (
        iniciais(nome)
      )}
    </span>
  );
}
const avatarDe = (p: { uid: string; nome: string }) => <Avatar uid={p.uid} nome={p.nome} />;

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
  const [local, setLocal] = useState(localDaUrl);
  const [vistos, setVistos] = useState<Record<string, number>>(lerVistos);
  const [focoMsg, setFocoMsg] = useState<string | null>(() => (typeof window === "undefined" ? null : new URLSearchParams(location.search).get("msg")));
  const [nomeDaConversa, setNomeDaConversa] = useState<Record<string, string>>({});
  const [dados, setDados] = useState<{ local: string; mensagens: Mensagem[]; fixada: Fixada } | null>(null);
  const [menuAberto, setMenuAberto] = useState(false);
  const [filtro, setFiltro] = useState("");
  const [buscaNaConversa, setBuscaNaConversa] = useState<string | null>(null);
  type Resultado = { local: string; id: string; uid: string; nome: string; texto: string; ts: number; imagem: boolean };
  const [resultados, setResultados] = useState<{ onde: string; lista: Resultado[] } | null>(null);
  const [procurando, setProcurando] = useState(false);
  async function procurarNoHistorico(onde: string) {
    const termo = (buscaNaConversa ?? "").trim();
    if (termo.length < 2) return setAviso("Digite pelo menos 2 letras para procurar.");
    setProcurando(true);
    try {
      const r = await pedir<{ resultados: Resultado[] }>(`/api/comunidade?buscar=${encodeURIComponent(termo)}&local=${encodeURIComponent(onde)}`);
      setResultados({ onde, lista: r.resultados });
    } catch (e) {
      setAviso((e as Error).message);
    } finally {
      setProcurando(false);
    }
  }
  const [aviso, setAviso] = useState<string | null>(null);
  const [versao, setVersao] = useState(0); // força recarregar as mensagens após uma ação
  const [versaoInicio, setVersaoInicio] = useState(0);
  const [chamada, setChamada] = useState<string | null>(null);
  const [salas, setSalas] = useState<Record<string, { uid: string; nome: string }[]>>({});
  const [ampliada, setAmpliada] = useState<string | null>(null);
  const janelaImagem = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const aoAmpliar = (e: Event) => {
      setAmpliada((e as CustomEvent<string>).detail);
      janelaImagem.current?.showModal();
    };
    window.addEventListener("cm:ampliar", aoAmpliar);
    return () => window.removeEventListener("cm:ampliar", aoAmpliar);
  }, []);

  useEffect(() => {
    if (!aviso) return;
    const t = setTimeout(() => setAviso(null), 3500);
    return () => clearTimeout(t);
  }, [aviso]);

  /* início: perfil, canais, conversas, atividade e avisos */
  const ultimoAviso = useRef<number | null>(null);
  useEffect(() => {
    let vivo = true;
    const carregar = () =>
      pedir<Inicio>("/api/comunidade?inicio=1")
        .then((j) => {
          if (!vivo) return;
          setInicio(j);
          setErroInicio("");
          // Com a aba em segundo plano, avisa pelo próprio navegador (se a pessoa permitiu).
          const novo = j.avisos[0];
          if (ultimoAviso.current !== null && novo && novo.ts > ultimoAviso.current && novo.ts > j.lidos && document.visibilityState !== "visible")
            if ("Notification" in window && Notification.permission === "granted")
              new Notification(novo.tipo === "privada" ? `Mensagem de ${novo.deNome}` : novo.tipo === "mencao" ? `${novo.deNome} mencionou você` : `${novo.deNome} respondeu você`, { body: novo.trecho, tag: `cm-${novo.id}`, icon: "/icones/icone-192.png" });
          ultimoAviso.current = Math.max(ultimoAviso.current ?? 0, novo?.ts ?? 0);
        })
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

  /* quem está em cada sala de voz */
  const temVoz = !!inicio?.canais.some((c) => c.tipo === "voz");
  useEffect(() => {
    if (!temVoz) return;
    let vivo = true;
    const carregar = () =>
      pedir<{ salas: Record<string, { uid: string; nome: string }[]> }>("/api/comunidade/voz")
        .then((j) => vivo && setSalas(j.salas))
        .catch(() => {});
    void carregar();
    const t = setInterval(() => document.visibilityState === "visible" && carregar(), 8000);
    return () => {
      vivo = false;
      clearInterval(t);
    };
  }, [temVoz, chamada]);
  const sairDaChamada = useCallback(() => setChamada(null), []);

  /* mensagens do local aberto */
  useEffect(() => {
    let vivo = true;
    const carregar = () =>
      pedir<{ mensagens: Mensagem[]; fixada: Fixada }>(`/api/comunidade?local=${encodeURIComponent(local)}`)
        .then((j) => {
          if (!vivo) return;
          setDados({ local, ...j });
          const ultima = j.mensagens.reduce((m, x) => Math.max(m, x.ts), 0);
          setVistos((v) => {
            if ((v[local] ?? 0) >= ultima && v[local]) return v;
            const novo = { ...v, [local]: Math.max(ultima, Date.now()) };
            try {
              localStorage.setItem(CHAVE_VISTOS, JSON.stringify(novo));
            } catch {}
            return novo;
          });
        })
        .catch(() => {});
    void carregar();
    const t = setInterval(() => document.visibilityState === "visible" && carregar(), ATUALIZAR_A_CADA);
    return () => {
      vivo = false;
      clearInterval(t);
    };
  }, [local, versao]);

  const atual = dados?.local === local ? dados : null;
  const chamadaCanal = chamada ? inicio?.canais.find((c) => c.id === chamada) ?? null : null;
  useEffect(() => {
    if (!focoMsg || !atual) return;
    const t = setTimeout(() => {
      const el = document.getElementById(`m-${focoMsg}`);
      if (el) {
        el.scrollIntoView({ block: "center", behavior: "smooth" });
        el.classList.add("cm-destacada");
        setTimeout(() => el.classList.remove("cm-destacada"), 2500);
      } else setAviso("Essa mensagem é mais antiga que as que aparecem na conversa.");
      setFocoMsg(null);
    }, 150);
    return () => clearTimeout(t);
  }, [focoMsg, atual]);
  const naoLido = (l: string) => l !== local && (inicio?.atividade[l] ?? 0) > (vistos[l] ?? 0);
  const avisosNovos = (inicio?.avisos ?? []).filter((a) => a.ts > (inicio?.lidos ?? 0)).length;
  const janelaAvisos = useRef<HTMLDialogElement>(null);
  async function abrirAvisos() {
    janelaAvisos.current?.showModal();
    if (avisosNovos) {
      setInicio((i) => (i ? { ...i, lidos: Date.now() } : i));
      await pedir("/api/comunidade", { acao: "lerAvisos" }).catch(() => {});
    }
  }
  const [permissao, setPermissao] = useState(() => (typeof window !== "undefined" && "Notification" in window ? Notification.permission : "unsupported"));
  const canal = inicio?.canais.find((c) => `c:${c.id}` === local);
  const outroUid = local.startsWith("p:") ? local.slice(2) : null;
  const tituloDoLocal = canal ? canal.nome : outroUid ? (inicio?.conversas.find((c) => c.uid === outroUid)?.nome ?? nomeDaConversa[outroUid] ?? "Conversa") : "";
  const eu = inicio?.eu;
  const moderador = eu?.papel === "admin" || eu?.papel === "moderador";

  async function agir(corpo: Record<string, unknown>, sucesso?: string) {
    try {
      const r = await pedir<{ vela?: boolean }>("/api/comunidade", { local, ...corpo });
      if (corpo.vela) setAviso(r.vela ? "Intenção enviada e vela acesa no Velário. 🕯️" : "Intenção enviada, mas não foi possível acender a vela agora.");
      else if (sucesso) setAviso(sucesso);
      setVersao((v) => v + 1);
      return true;
    } catch (e) {
      setAviso((e as Error).message);
      return false;
    }
  }

  function abrir(novo: string, nome?: string, msg?: string) {
    setLocal(novo);
    setFocoMsg(msg ?? null);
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
  const janelaAgenda = useRef<HTMLDialogElement>(null);
  const [abrirAgenda, setAbrirAgenda] = useState(0);
  const [aoVivo, setAoVivo] = useState<string | null>(null);
  useEffect(() => {
    let vivo = true;
    const ver = () =>
      carregarAgenda()
        .then((a) => vivo && setAoVivo(a.eventos.find((e) => e.agora)?.titulo ?? null))
        .catch(() => {});
    void ver();
    const t = setInterval(ver, 60_000);
    return () => {
      vivo = false;
      clearInterval(t);
    };
  }, []);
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
    <FotosContexto.Provider value={inicio.fotos ?? {}}>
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
          <button type="button" className="cm-item cm-item--agenda" onClick={() => { setAbrirAgenda((n) => n + 1); janelaAgenda.current?.showModal(); }}>
            <span className="cm-item__emoji" aria-hidden="true">📅</span>
            <span className="cm-item__nome">Agenda de encontros</span>
            {aoVivo ? <span className="cm-etiqueta cm-etiqueta--vivo" title={aoVivo}>ao vivo</span> : null}
          </button>
          <p className="cm-lado__titulo">Canais</p>
          {canaisVisiveis.map((c) => (
            <Fragment key={c.id}>
            <button type="button" className="cm-item" aria-current={local === `c:${c.id}` || undefined} onClick={() => abrir(`c:${c.id}`)}>
              <span className="cm-item__emoji" aria-hidden="true">
                {c.emoji}
              </span>
              <span className="cm-item__nome">{c.nome}</span>
              {c.tipo === "voz" ? (
                salas[c.id]?.length ? <span className="cm-etiqueta cm-etiqueta--voz">{salas[c.id].length}</span> : null
              ) : naoLido(`c:${c.id}`) ? (
                <span className="cm-novo" aria-label="mensagens novas" />
              ) : c.soAdmins ? (
                <span className="cm-etiqueta">avisos</span>
              ) : c.quemVe === "moderacao" ? (
                <span className="cm-etiqueta">equipe</span>
              ) : null}
            </button>
            {c.tipo === "voz" && salas[c.id]?.length ? (
              <ul className="cm-voz-lista">
                {salas[c.id].map((p) => (
                  <li key={p.uid}>
                    <Avatar uid={p.uid} nome={p.nome} />
                    {p.nome}
                  </li>
                ))}
              </ul>
            ) : null}
            </Fragment>
          ))}
          <p className="cm-lado__titulo">Mensagens privadas</p>
          {!inicio.privadas ? (
            <p className="cm-lado__nota">Ficam disponíveis quando o banco de dados estiver fechado ao público (configuração do site).</p>
          ) : conversasVisiveis.length ? (
            conversasVisiveis.map((c) => (
              <button key={c.uid} type="button" className="cm-item" aria-current={local === `p:${c.uid}` || undefined} onClick={() => abrir(`p:${c.uid}`)}>
                <Avatar uid={c.uid} nome={c.nome} />
                <span className="cm-item__nome">{c.nome}</span>
                {naoLido(`p:${c.uid}`) ? <span className="cm-novo" aria-label="mensagens novas" /> : null}
              </button>
            ))
          ) : (
            <p className="cm-lado__nota">Toque no nome de alguém numa mensagem para conversar em particular.</p>
          )}
        </nav>
        <div className="cm-eu">
          <button type="button" className="cm-eu__perfil" onClick={() => void verPerfil(eu.uid)} aria-label="Meu perfil">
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
          <button type="button" className="cm-icone cm-so-celular cm-com-ponto" onClick={() => setMenuAberto(true)} aria-label="Abrir canais">
            ☰{Object.keys(inicio.atividade).some(naoLido) ? <span className="cm-ponto" aria-hidden="true" /> : null}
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
          <button type="button" className="cm-icone cm-com-ponto" onClick={abrirAvisos} aria-label={avisosNovos ? `Avisos: ${avisosNovos} novo(s)` : "Avisos"} title="Respostas e mensagens para você">
            🔔{avisosNovos ? <span className="cm-contagem">{avisosNovos > 9 ? "9+" : avisosNovos}</span> : null}
          </button>
        </header>
        {chamadaCanal ? (
          <SalaDeVoz
            key={chamadaCanal.id}
            canal={chamadaCanal}
            eu={eu}
            visivel={local === `c:${chamadaCanal.id}`}
            Avatar={avatarDe}
            aoVoltar={() => abrir(`c:${chamadaCanal.id}`)}
            aoSair={sairDaChamada}
            avisar={setAviso}
          />
        ) : null}
        {canal?.tipo === "voz" ? (
          chamada === canal.id ? null : (
            <div className="cm-voz-portao">
              <span className="cm-voz-portao__icone" aria-hidden="true">
                {canal.emoji}
              </span>
              <h3>{canal.nome}</h3>
              <p>{canal.descricao || "Sala de voz"}</p>
              {salas[canal.id]?.length ? (
                <ul className="cm-voz-lista cm-voz-lista--portao">
                  {salas[canal.id].map((p) => (
                    <li key={p.uid}>
                      <Avatar uid={p.uid} nome={p.nome} />
                      {p.nome}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="cm-lado__nota">Ninguém na sala agora.</p>
              )}
              <button type="button" className="ed-botao" disabled={(salas[canal.id]?.length ?? 0) >= canal.limite} onClick={() => setChamada(canal.id)}>
                {chamada ? "Trocar para esta sala" : "Entrar na sala"}
              </button>
              <small className="cm-lado__nota">
                Até {canal.limite} pessoas. {pode(eu.papel, canal.quemEscreve) ? "O navegador vai pedir acesso ao microfone." : "Você entra como ouvinte."}
              </small>
            </div>
          )
        ) : (
        <>
        {local === "c:liturgia" ? <EvangelhoNoCanal /> : null}
        {buscaNaConversa !== null ? (
          <div className="cm-busca">
            <input
              autoFocus
              type="search"
              aria-label="Buscar nesta conversa"
              placeholder="Buscar nas mensagens…"
              value={buscaNaConversa}
              onChange={(e) => {
                setBuscaNaConversa(e.target.value);
                setResultados(null);
              }}
              onKeyDown={(e) => e.key === "Enter" && void procurarNoHistorico(canal ? "todos" : local)}
            />
            <div className="cm-busca__mais">
              <button type="button" className="cm-botao" disabled={procurando} onClick={() => void procurarNoHistorico(local)}>
                Procurar no histórico desta conversa
              </button>
              {canal ? (
                <button type="button" className="cm-botao" disabled={procurando} onClick={() => void procurarNoHistorico("todos")}>
                  Em todos os canais
                </button>
              ) : null}
            </div>
            {procurando ? <p className="cm-lado__nota">Procurando…</p> : null}
            {resultados ? (
              <div className="cm-resultados">
                <p className="cm-lado__nota">
                  {resultados.lista.length ? `${resultados.lista.length} ${resultados.lista.length === 1 ? "mensagem encontrada" : "mensagens encontradas"}` : "Nenhuma mensagem encontrada."}
                  {resultados.lista.length ? " · as mais recentes primeiro" : ""}
                </p>
                <ul>
                  {resultados.lista.map((r) => {
                    const c = inicio.canais.find((x) => `c:${x.id}` === r.local);
                    return (
                      <li key={r.local + r.id}>
                        <button type="button" onClick={() => { abrir(r.local, undefined, r.id); setResultados(null); }}>
                          <small>
                            {c ? `${c.emoji} ${c.nome} · ` : ""}
                            {r.nome} · {new Date(r.ts).toLocaleString("pt-BR", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" })}
                          </small>
                          <span>{r.texto || (r.imagem ? "📷 Imagem" : "")}</span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ) : null}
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
          bloqueio={
            eu.suspenso
              ? "Sua conta está suspensa pela moderação."
              : canal && !pode(eu.papel, canal.quemEscreve)
                ? canal.quemEscreve === "admins"
                  ? "Somente a administração publica neste canal."
                  : "Somente a equipe de moderação publica neste canal."
                : null
          }
          imagens={canal ? canal.imagens : true}
          avisar={setAviso}
          mencionar={!!canal}
          intencoes={local === "c:oracoes"}
          enviar={(texto, resposta, extra) => agir({ acao: "enviar", texto, resposta, ...(extra?.imagem ? { imagem: extra.imagem } : {}), ...(extra?.mencoes?.length ? { mencoes: extra.mencoes } : {}), ...(extra?.vela ? { vela: true, ...extra.vela } : {}) })}
          editar={(id, texto) => agir({ acao: "editar", id, texto }, "Mensagem editada.")}
        />
        </>
        )}
      </section>

      <dialog ref={janelaImagem} className="cm-janela cm-janela--imagem" aria-label="Imagem ampliada" onClick={(e) => e.target === e.currentTarget && e.currentTarget.close()} onClose={() => setAmpliada(null)}>
        <button type="button" className="cm-fechar" onClick={() => janelaImagem.current?.close()} aria-label="Fechar">
          ×
        </button>
        {ampliada ? (
          <>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={urlDaImagem(ampliada)} alt="Imagem ampliada" />
            <a href={urlDaImagem(ampliada)} target="_blank" rel="noopener" className="cm-botao">
              Abrir em nova aba
            </a>
          </>
        ) : null}
      </dialog>

      <dialog ref={janelaPerfil} className="cm-janela" aria-labelledby={`${ids}-p`} onClick={(e) => e.target === e.currentTarget && e.currentTarget.close()}>
        <button type="button" className="cm-fechar" onClick={() => janelaPerfil.current?.close()} aria-label="Fechar">
          ×
        </button>
        {perfilAberto ? (
          <JanelaPerfil
            key={perfilAberto.uid + perfilAberto.nome + perfilAberto.foto + perfilAberto.banner}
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
            aoMudarImagem={async (campo, arquivo) => {
              try {
                let id: string | null = null;
                if (arquivo) id = (await enviarImagem(await prepararImagem(arquivo, campo), campo)).id;
                await pedir("/api/comunidade", { acao: "imagemDoPerfil", campo, imagem: id });
                const p = await pedir<{ perfil: Perfil }>(`/api/comunidade?perfil=${encodeURIComponent(eu.uid)}`);
                setPerfilAberto(p.perfil);
                setAviso(campo === "foto" ? (id ? "Foto de perfil atualizada." : "Foto removida.") : id ? "Banner atualizado." : "Banner removido.");
                setVersaoInicio((v) => v + 1);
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

      <dialog ref={janelaAvisos} className="cm-janela" aria-labelledby={`${ids}-a`} onClick={(e) => e.target === e.currentTarget && e.currentTarget.close()}>
        <button type="button" className="cm-fechar" onClick={() => janelaAvisos.current?.close()} aria-label="Fechar">
          ×
        </button>
        <h2 id={`${ids}-a`}>Para você</h2>
        {inicio.avisos.length ? (
          <ul className="cm-avisos">
            {inicio.avisos.map((a) => (
              <li key={a.id}>
                <button
                  type="button"
                  onClick={() => {
                    janelaAvisos.current?.close();
                    abrir(a.local, a.deNome, a.msg);
                  }}
                >
                  <Avatar uid={a.de} nome={a.deNome} />
                  <span>
                    <strong>{a.tipo === "privada" ? `Mensagem de ${a.deNome}` : a.tipo === "mencao" ? `${a.deNome} mencionou você` : `${a.deNome} respondeu você`}</strong>
                    <small>{a.trecho}</small>
                    <time dateTime={new Date(a.ts).toISOString()}>{new Date(a.ts).toLocaleString("pt-BR", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" })}</time>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <p className="cm-lado__nota">Quando alguém responder a uma mensagem sua ou escrever para você em particular, o aviso aparece aqui.</p>
        )}
        <div className="cm-avisos__ativar">
          {permissao === "default" ? (
            <button type="button" className="cm-botao" onClick={() => void Notification.requestPermission().then(setPermissao)}>
              Avisar neste navegador enquanto o site estiver aberto
            </button>
          ) : permissao === "granted" ? (
            <p className="cm-lado__nota">✓ Avisos deste navegador ativados enquanto a comunidade estiver aberta.</p>
          ) : null}
          <a className="cm-botao cm-botao--link" href="/lembretes#comunidade">
            Receber no celular mesmo com o site fechado →
          </a>
        </div>
      </dialog>

      <dialog ref={janelaAgenda} className="cm-janela cm-janela--larga" aria-labelledby={`${ids}-ag`} onClick={(e) => e.target === e.currentTarget && e.currentTarget.close()}>
        <button type="button" className="cm-fechar" onClick={() => janelaAgenda.current?.close()} aria-label="Fechar">
          ×
        </button>
        {abrirAgenda ? (
          <Agenda
            key={abrirAgenda}
            idTitulo={`${ids}-ag`}
            canais={inicio.canais}
            avisar={setAviso}
            abrirCanal={(id) => {
              janelaAgenda.current?.close();
              abrir(`c:${id}`);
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
    </FotosContexto.Provider>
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
                <article className="cm-msg" data-minha={minha || undefined} data-mencao={(eu && m.mencoes?.[eu.uid] && !minha) || undefined} id={`m-${m.id}`} tabIndex={-1}>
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
                    {m.texto ? (
                      <p className="cm-msg__texto">
                        <ComLinks texto={m.texto} mencoes={m.mencoes} euUid={eu?.uid} />
                      </p>
                    ) : null}
                    {m.imagem ? (
                      <button type="button" className="cm-msg__imagem" onClick={() => window.dispatchEvent(new CustomEvent("cm:ampliar", { detail: m.imagem!.id }))} aria-label="Ampliar imagem">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={urlDaImagem(m.imagem.id)} alt={`Imagem enviada por ${m.nome}`} width={m.imagem.w || undefined} height={m.imagem.h || undefined} loading="lazy" decoding="async" />
                      </button>
                    ) : null}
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
  bloqueio, enviar, editar, intencoes = false, imagens = true, avisar, mencionar = false,
}: {
  mencionar?: boolean;
  bloqueio: string | null;
  enviar: (texto: string, resposta?: string, extra?: EnvioExtra) => Promise<boolean>;
  editar: (id: string, texto: string) => Promise<boolean>;
  intencoes?: boolean;
  imagens?: boolean;
  avisar: (m: string) => void;
}) {
  const [anexo, setAnexo] = useState<{ previa: string; estado: "enviando" | "pronta"; id?: string } | null>(null);
  const seletor = useRef<HTMLInputElement>(null);
  async function anexar(arquivo: File | null | undefined) {
    if (!arquivo || !imagens) return;
    try {
      const prep = await prepararImagem(arquivo, "mensagem");
      setAnexo({ previa: prep.previa, estado: "enviando" });
      const { id } = await enviarImagem(prep, "mensagem");
      setAnexo((a) => (a?.previa === prep.previa ? { ...a, estado: "pronta", id } : a));
    } catch (e) {
      setAnexo(null);
      avisar((e as Error).message);
    }
  }
  function colar(e: ClipboardEvent<HTMLTextAreaElement>) {
    const arquivo = [...e.clipboardData.files].find((f) => f.type.startsWith("image/"));
    if (arquivo && imagens) {
      e.preventDefault();
      void anexar(arquivo);
    }
  }
  const [comVela, setComVela] = useState(false);
  const [cidade, setCidade] = useState("");
  const [uf, setUf] = useState("");
  const [texto, setTexto] = useState("");
  const [resposta, setResposta] = useState<Mensagem | null>(null);
  const [edicao, setEdicao] = useState<Mensagem | null>(null);
  const [enviando, setEnviando] = useState(false);
  const campo = useRef<HTMLTextAreaElement>(null);
  // @nome: sugestões de membros enquanto se digita
  const [mencionados, setMencionados] = useState<Record<string, string>>({});
  const [sugestao, setSugestao] = useState<{ termo: string; inicio: number; lista: { uid: string; nome: string }[]; ativo: number } | null>(null);
  const termoAtual = useRef("");
  function procurarMencao(valor: string, cursor: number) {
    if (!mencionar) return;
    const m = /(?:^|\s)@([\p{L}\p{N}_]{0,20})$/u.exec(valor.slice(0, cursor));
    if (!m) {
      termoAtual.current = "";
      setSugestao(null);
      return;
    }
    const termo = m[1];
    const inicio = cursor - termo.length - 1;
    termoAtual.current = termo;
    setTimeout(async () => {
      if (termoAtual.current !== termo) return;
      const r = await pedir<{ pessoas: { uid: string; nome: string }[] }>(`/api/comunidade?pessoas=${encodeURIComponent(termo)}`).catch(() => ({ pessoas: [] }));
      if (termoAtual.current !== termo) return;
      // Nome digitado por inteiro (sem escolher na lista) também vale como menção.
      const exato = r.pessoas.find((p) => p.nome.toLowerCase() === termo.toLowerCase());
      if (exato) setMencionados((x) => ({ ...x, [exato.uid]: exato.nome }));
      setSugestao(r.pessoas.length ? { termo, inicio, lista: r.pessoas, ativo: 0 } : null);
    }, 180);
  }
  function escolherMencao(p: { uid: string; nome: string }) {
    if (!sugestao) return;
    const fim = sugestao.inicio + 1 + sugestao.termo.length;
    const novo = `${texto.slice(0, sugestao.inicio)}@${p.nome} ${texto.slice(fim)}`;
    setTexto(novo);
    setMencionados((x) => ({ ...x, [p.uid]: p.nome }));
    setSugestao(null);
    termoAtual.current = "";
    const pos = sugestao.inicio + p.nome.length + 2;
    requestAnimationFrame(() => {
      campo.current?.focus();
      campo.current?.setSelectionRange(pos, pos);
    });
  }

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
    if (anexo?.estado === "enviando") return;
    const imagem = !edicao && anexo?.estado === "pronta" ? anexo.id : undefined;
    if ((!t && !imagem) || enviando) return;
    setEnviando(true);
    const vela = !edicao && intencoes && comVela && t ? { cidade: cidade.trim(), uf } : undefined;
    const mencoes = Object.entries(mencionados)
      .filter(([, nome]) => t.toLowerCase().includes(`@${nome.toLowerCase()}`))
      .map(([uid]) => uid);
    const ok = edicao ? await editar(edicao.id, t) : await enviar(t, resposta?.id, { vela, imagem, mencoes });
    setEnviando(false);
    if (ok) {
      setTexto("");
      setResposta(null);
      setEdicao(null);
      setComVela(false);
      setMencionados({});
      if (imagem) setAnexo(null);
    }
  }
  function tecla(e: KeyboardEvent<HTMLTextAreaElement>) {
    if (sugestao) {
      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        e.preventDefault();
        const n = sugestao.lista.length;
        setSugestao({ ...sugestao, ativo: (sugestao.ativo + (e.key === "ArrowDown" ? 1 : n - 1)) % n });
        return;
      }
      if (e.key === "Enter" || e.key === "Tab") {
        e.preventDefault();
        escolherMencao(sugestao.lista[sugestao.ativo]);
        return;
      }
      if (e.key === "Escape") {
        e.preventDefault();
        setSugestao(null);
        return;
      }
    }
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
      {anexo ? (
        <div className="cm-anexo">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={anexo.previa} alt="Imagem anexada" />
          <span>{anexo.estado === "enviando" ? "Enviando imagem…" : "Imagem pronta para enviar"}</span>
          <button type="button" onClick={() => setAnexo(null)} aria-label="Remover imagem">
            ×
          </button>
        </div>
      ) : null}
      <div className="cm-escrever__linha">
        {imagens && !edicao ? (
          <>
            <button type="button" className="cm-anexar" onClick={() => seletor.current?.click()} aria-label="Anexar imagem" title="Anexar imagem">
              🖼
            </button>
            <input
              ref={seletor}
              type="file"
              accept="image/*"
              hidden
              onChange={(e) => {
                void anexar(e.target.files?.[0]);
                e.target.value = "";
              }}
            />
          </>
        ) : null}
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
          onChange={(e) => {
            setTexto(e.target.value);
            procurarMencao(e.target.value, e.target.selectionStart ?? e.target.value.length);
          }}
          onKeyDown={tecla}
          onPaste={colar}
          onBlur={() => setTimeout(() => setSugestao(null), 150)}
          aria-autocomplete={mencionar ? "list" : undefined}
          aria-controls={sugestao ? "cm-mencoes" : undefined}
        />
        {sugestao ? (
          <ul className="cm-sugestoes" id="cm-mencoes" role="listbox" aria-label="Mencionar alguém">
            {sugestao.lista.map((p, i) => (
              <li key={p.uid} role="option" aria-selected={i === sugestao.ativo}>
                <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => escolherMencao(p)}>
                  <Avatar uid={p.uid} nome={p.nome} />
                  {p.nome}
                </button>
              </li>
            ))}
          </ul>
        ) : null}
        <button type="submit" className="cm-enviar" disabled={(!texto.trim() && anexo?.estado !== "pronta") || anexo?.estado === "enviando" || enviando} aria-label={edicao ? "Salvar edição" : "Enviar"}>
          {edicao ? "✓" : "➤"}
        </button>
      </div>
      {texto.length > LIMITE - 150 ? <small className="cm-contador">{LIMITE - texto.length} caracteres restantes</small> : null}
      {intencoes && !edicao ? (
        <div className="cm-vela">
          <label className="cm-vela__marca">
            <input type="checkbox" checked={comVela} onChange={(e) => setComVela(e.target.checked)} />
            <span>🕯️ Acender também uma vela no Velário com esta intenção</span>
          </label>
          {comVela ? (
            <div className="cm-vela__campos">
              <label>
                <span className="sr-only">Cidade</span>
                <input required maxLength={60} placeholder="Sua cidade" value={cidade} onChange={(e) => setCidade(e.target.value)} />
              </label>
              <label>
                <span className="sr-only">UF</span>
                <select required value={uf} onChange={(e) => setUf(e.target.value)}>
                  <option value="">UF</option>
                  {UFS.map((u) => (
                    <option key={u}>{u}</option>
                  ))}
                </select>
              </label>
              <small>A vela aparece no Velário Virtual com seu nome, cidade e a intenção (até 500 caracteres).</small>
            </div>
          ) : null}
        </div>
      ) : null}
    </form>
  );
}

/* ---------- perfil ---------- */
function JanelaPerfil({
  idTitulo, perfil, proprio, privadas, aoSalvar, aoConversar, aoDenunciar, aoMudarImagem,
}: {
  idTitulo: string;
  perfil: Perfil;
  proprio: boolean;
  privadas: boolean;
  aoSalvar: (nome: string, bio: string) => void;
  aoConversar: () => void;
  aoDenunciar: (motivo: string) => void;
  aoMudarImagem: (campo: "foto" | "banner", arquivo: File | null) => Promise<void>;
}) {
  const [nome, setNome] = useState(perfil.nome);
  const [bio, setBio] = useState(perfil.bio);
  const [enviando, setEnviando] = useState<"foto" | "banner" | null>(null);
  const seletorFoto = useRef<HTMLInputElement>(null);
  const seletorBanner = useRef<HTMLInputElement>(null);
  async function trocar(campo: "foto" | "banner", arquivo: File | null) {
    setEnviando(campo);
    await aoMudarImagem(campo, arquivo);
    setEnviando(null);
  }
  return (
    <div className="cm-perfil">
      <div className="cm-perfil__banner" style={perfil.banner ? { backgroundImage: `url(${urlDaImagem(perfil.banner)})` } : { background: `linear-gradient(135deg, ${corDe(perfil.uid)}, var(--ouro))` }}>
        {proprio ? (
          <div className="cm-perfil__trocar">
            <button type="button" onClick={() => seletorBanner.current?.click()} disabled={!!enviando}>
              {enviando === "banner" ? "Enviando…" : perfil.banner ? "Trocar banner" : "Adicionar banner"}
            </button>
            {perfil.banner ? (
              <button type="button" onClick={() => void trocar("banner", null)} disabled={!!enviando}>
                Remover
              </button>
            ) : null}
            <input ref={seletorBanner} type="file" accept="image/*" hidden onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ""; if (f) void trocar("banner", f); }} />
          </div>
        ) : null}
      </div>
      <div className="cm-perfil__foto">
        <Avatar uid={perfil.uid} nome={perfil.nome} grande />
        {proprio ? (
          <>
            <button type="button" className="cm-perfil__camera" onClick={() => seletorFoto.current?.click()} disabled={!!enviando} aria-label={perfil.foto ? "Trocar foto de perfil" : "Adicionar foto de perfil"} title="Foto de perfil">
              {enviando === "foto" ? "…" : "📷"}
            </button>
            <input ref={seletorFoto} type="file" accept="image/*" hidden onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ""; if (f) void trocar("foto", f); }} />
          </>
        ) : null}
      </div>
      {proprio && perfil.foto ? (
        <button type="button" className="cm-perfil__remover" onClick={() => void trocar("foto", null)} disabled={!!enviando}>
          Remover foto
        </button>
      ) : null}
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
        <ConfigCanais canais={canais} pedir={pedir} avisar={avisar} aoMudar={aoMudar} />
      )}
    </>
  );
}
