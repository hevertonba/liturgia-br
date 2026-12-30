"use client";

import { useDeferredValue, useEffect, useId, useMemo, useRef, useState, useSyncExternalStore, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { JanelaDeEntrada, useConta } from "@/components/conta/Conta";
import { PainelAdministrativo, type PedidoDoPainel } from "./PainelAdministrativo";
import { JanelaDeImpressao, type PedidoDeImpressao } from "./Impressao";
import { useArmazenado } from "@/lib/armazenamento";
import { semAcento } from "@/lib/texto";
import { buscarCelebracoes, celebracaoPadrao, type Celebracao } from "@/lib/liturgia-diaria";
import { useCorDoDia } from "@/lib/cor-do-dia";
import { useDepoisDasVesperas, useHoje } from "@/lib/relogio";
import {
  ATALHOS, COR_DO_TEMPO, NOME_DA_MARCA, PARTES, SEM_FILTROS, TEMPOS, idDoYoutube, posicao, transpor,
  type Agenda, type Filtros, type Musica,
} from "./dados";

// Músicas para Missa. O script do Blogger (≈1.700 linhas que montavam tudo com innerHTML e
// ouviam o Firebase no navegador) virou estado React. O catálogo e a agenda chegam prontos do
// servidor; a liturgia do dia vem da mesma API pública que o original usava.

const SEMANA = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];

/* ---------- datas (sempre como texto AAAA-MM-DD, para não ler o relógio durante a renderização) ---------- */
const chaveDe = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const dataDe = (k: string) => {
  const [a, m, d] = k.split("-").map(Number);
  return new Date(a, m - 1, d);
};
const somar = (k: string, dias: number) => {
  const d = dataDe(k);
  d.setDate(d.getDate() + dias);
  return chaveDe(d);
};
const valida = (k: string | null) => (k && /^\d{4}-\d{2}-\d{2}$/.test(k) && chaveDe(dataDe(k)) === k ? k : null);
const porExtenso = (k: string) => dataDe(k).toLocaleDateString("pt-BR", { weekday: "long", day: "numeric", month: "long", year: "numeric" });

const nada = () => () => {};
const lerBusca = () => location.search;
const temVoz = () => "SpeechRecognition" in window || "webkitSpeechRecognition" in window;

/* ---------- liturgia do dia ---------- */
type Leitura = { rotulo: string; referencia: string; refrao: string; texto: string };
type Diario = { liturgia: string; cor: string; leituras: Leitura[] };

/** Celebração escolhida pela regra do site (24 de dezembro é Advento até as 18h) em lista para a tela. */
function paraDiario(c: Celebracao): Diario {
  const leituras: Leitura[] = [];
  if (c.antifonas.entrada) leituras.push({ rotulo: "Antífona de entrada", referencia: "", refrao: "", texto: c.antifonas.entrada });
  for (const l of c.leituras)
    for (const o of l.opcoes) if (o.texto || o.referencia) leituras.push({ rotulo: l.rotulo, referencia: o.referencia ?? "", refrao: o.refrao ?? "", texto: o.texto ?? "" });
  if (c.antifonas.comunhao) leituras.push({ rotulo: "Antífona da comunhão", referencia: "", refrao: "", texto: c.antifonas.comunhao });
  return { liturgia: c.liturgia, cor: c.cor, leituras };
}
function corDoTexto(c: string) {
  const n = semAcento(c);
  if (n.includes("verd")) return "verde";
  if (n.includes("rox")) return "roxo";
  if (n.includes("verm")) return "vermelho";
  if (n.includes("ros")) return "rosa";
  if (n.includes("azul")) return "azul";
  if (n.includes("branc") || n.includes("dour")) return "branco";
  return "";
}

const paragrafos = (t: string) =>
  t
    .split(/\n+/)
    .map((s) => s.trim())
    .filter(Boolean);
const autoria = (m: Musica) => `${m.autor || "Autor não informado"}${m.subautor ? ` · ${m.subautor}` : ""}`;

type Detalhe = { id: string; aba: "letra" | "cifra" | "melodica"; tom: number };

export function MusicasParaMissa({ musicas, agenda }: { musicas: Musica[]; agenda: Agenda[] }) {
  const ids = useId();
  const porId = useMemo(() => new Map(musicas.map((m) => [m.id, m])), [musicas]);
  const agendaPorData = useMemo(() => {
    const m = new Map<string, Agenda[]>();
    for (const a of agenda) m.set(a.data, [...(m.get(a.data) ?? []), a]);
    return m;
  }, [agenda]);

  const hoje = useHoje();
  const busca = useSyncExternalStore(nada, lerBusca, () => "");
  const parametros = useMemo(() => new URLSearchParams(busca), [busca]);

  const [favoritos, setFavoritos] = useArmazenado<string[]>("liturgiaFavoriteMusic", []);
  const [repertorio, setRepertorio] = useArmazenado<string[]>("liturgiaRepertorio", []);
  const [historico, setHistorico] = useArmazenado<string[]>("liturgiaMusicHistory", []);
  const [escala, setEscala] = useArmazenado<number>("liturgiaFontScale", 1);
  const [vista, setVista] = useArmazenado<"grade" | "lista">("liturgiaCatalogView", "grade");

  const [aviso, setAviso] = useState<string | null>(null);
  useEffect(() => {
    if (!aviso) return;
    const t = setTimeout(() => setAviso(null), 3200);
    return () => clearTimeout(t);
  }, [aviso]);

  /* ---------- administração ---------- */
  const router = useRouter();
  const { usuario, setUsuario, sair } = useConta();
  const janelaEntrada = useRef<HTMLDialogElement>(null);
  const janelaPainel = useRef<HTMLDialogElement>(null);
  const [pedidoPainel, setPedidoPainel] = useState<PedidoDoPainel>(null);
  function abrirAdministracao(pedido: PedidoDoPainel = { aba: "musicas" }) {
    if (!usuario) {
      janelaEntrada.current?.showModal();
      return;
    }
    if (!usuario.admin) {
      setAviso("Esta conta não tem acesso à administração.");
      return;
    }
    setPedidoPainel(pedido);
    janelaPainel.current?.showModal();
  }
  // Logo depois de entrar o painel ainda não existe na página: abre assim que ele aparecer.
  const [abrirAoEntrar, setAbrirAoEntrar] = useState(false);
  useEffect(() => {
    if (abrirAoEntrar && usuario?.admin && janelaPainel.current && !janelaPainel.current.open) {
      janelaPainel.current.showModal();
      setAbrirAoEntrar(false);
    }
  }, [abrirAoEntrar, usuario]);

  /* menus de atalho: fecham ao tocar fora ou com Esc */
  const atalhos = useRef<HTMLElement>(null);
  useEffect(() => {
    const fechar = (e: Event) => {
      if (e instanceof KeyboardEvent ? e.key === "Escape" : !atalhos.current?.contains(e.target as Node))
        atalhos.current?.querySelectorAll("details[open]").forEach((d) => d.removeAttribute("open"));
    };
    document.addEventListener("pointerdown", fechar);
    document.addEventListener("keydown", fechar);
    return () => {
      document.removeEventListener("pointerdown", fechar);
      document.removeEventListener("keydown", fechar);
    };
  }, []);

  /* ---------- agenda ---------- */
  const dataDaUrl = valida(parametros.get("data"));
  const [escolhida, setEscolhida] = useState<string | null>(null);
  const dataSel = escolhida ?? (dataDaUrl && agendaPorData.has(dataDaUrl) ? dataDaUrl : hoje);
  const [mesEscolhido, setMesEscolhido] = useState<string | null>(null);
  const mes = mesEscolhido ?? dataSel?.slice(0, 7) ?? null;
  const [aba, setAba] = useState<"cantos" | "leitura">("cantos");

  /* liturgia do dia: hoje e o dia escolhido */
  const [diarios, setDiarios] = useState<Record<string, Celebracao[] | "erro">>({});
  const depoisDas18 = useDepoisDasVesperas();
  const [missa, setMissa] = useState<{ data: string; id: string } | null>(null);
  /* o dia pode ter mais de uma celebração: hoje, depois das 18h, a da noite já vem escolhida */
  const [agendaEscolhida, setAgendaEscolhida] = useState<string | null>(null);
  const agendaPadrao = (k: string | null) => {
    const lista = (k && agendaPorData.get(k)) || [];
    return k === hoje && depoisDas18 ? lista.at(-1) : lista[0];
  };
  const agendasSel = (dataSel && agendaPorData.get(dataSel)) || [];
  const idPedido = agendaEscolhida ?? parametros.get("missa");
  const agendaSel = agendasSel.find((a) => a.id === idPedido) ?? agendaPadrao(dataSel);
  const agendaHoje = agendaPadrao(hoje);
  /** Dia cuja liturgia vale para a celebração escolhida (a vigília usa a do dia seguinte). */
  const dataLiturgia = agendaSel?.liturgiaDe || dataSel;
  const dataLiturgiaHoje = agendaHoje?.liturgiaDe || hoje;
  const pedidos = useRef(new Set<string>());
  useEffect(() => {
    for (const k of [dataLiturgiaHoje, dataLiturgia]) {
      if (!k || diarios[k] || pedidos.current.has(k)) continue;
      pedidos.current.add(k);
      buscarCelebracoes(k)
        .then((lista) => setDiarios((x) => ({ ...x, [k]: lista })))
        .catch(() => setDiarios((x) => ({ ...x, [k]: "erro" })))
        .finally(() => pedidos.current.delete(k));
    }
  }, [dataLiturgiaHoje, dataLiturgia, diarios]);
  const tentarDeNovo = (k: string) =>
    setDiarios((x) => {
      const y = { ...x };
      delete y[k];
      return y;
    });

  function escolherData(k: string, foco = false) {
    setEscolhida(k);
    setAgendaEscolhida(null);
    setMesEscolhido(null);
    if (foco) requestAnimationFrame(() => document.querySelector<HTMLButtonElement>(`[data-dia="${k}"]`)?.focus());
  }
  const rolarAte = (id: string) =>
    document.getElementById(id)?.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });

  const proximas = useMemo(() => (hoje ? agenda.filter((a) => a.data >= hoje).slice(0, 8) : []), [agenda, hoje]);

  /* ---------- catálogo ---------- */
  const [filtros, setFiltros] = useState<Filtros>(SEM_FILTROS);
  const q = useDeferredValue(filtros.q);
  const filtrando = !!(filtros.q || filtros.parte || filtros.tempo || filtros.marca || filtros.video || filtros.favoritos);
  const visiveis = useMemo(() => {
    const alvo = semAcento(q.trim());
    return musicas.filter((m) => {
      if (alvo && !semAcento([m.titulo, m.autor, m.subautor, m.descricao, m.letra, m.cifra, m.cifraMelodica, m.parte, m.tempo].join(" ")).includes(alvo)) return false;
      if (filtros.parte && m.parte !== filtros.parte) return false;
      if (filtros.tempo && m.tempo !== filtros.tempo) return false;
      if (filtros.marca && !m[filtros.marca]) return false;
      if (filtros.video && (filtros.video === "sim" ? !m.youtube : !!m.youtube)) return false;
      if (filtros.favoritos && !favoritos.includes(m.id)) return false;
      return true;
    });
  }, [musicas, q, filtros, favoritos]);
  const grupos = useMemo(() => {
    const g = new Map<string, Musica[]>();
    for (const m of visiveis) {
      const k = m.parte || "Outras músicas";
      g.set(k, [...(g.get(k) ?? []), m]);
    }
    return [...g.entries()].sort(([a], [b]) => posicao(a) - posicao(b) || a.localeCompare(b, "pt-BR"));
  }, [visiveis]);
  const vistos = historico.filter((id) => porId.has(id)).slice(0, 6);
  const filtrar = (f: Partial<Filtros>, rolar = true) => {
    setFiltros({ ...SEM_FILTROS, ...f });
    if (rolar) rolarAte(`${ids}-catalogo`);
  };

  /* busca por voz */
  const vozDisponivel = useSyncExternalStore(nada, temVoz, () => false);
  const [ouvindo, setOuvindo] = useState(false);
  function ouvir() {
    const w = window as unknown as Record<string, new () => {
      lang: string; interimResults: boolean; start(): void; stop(): void;
      onresult: (e: { results: { 0: { 0: { transcript: string } } } }) => void; onend: () => void; onerror: () => void;
    }>;
    const Rec = w.SpeechRecognition ?? w.webkitSpeechRecognition;
    if (!Rec) return;
    const r = new Rec();
    r.lang = "pt-BR";
    r.interimResults = false;
    r.onresult = (e) => setFiltros((f) => ({ ...f, q: e.results[0][0].transcript }));
    r.onend = r.onerror = () => setOuvindo(false);
    setOuvindo(true);
    try {
      r.start();
    } catch {
      setOuvindo(false);
    }
  }

  /* ---------- favoritos, repertório, compartilhar ---------- */
  const alternarFavorito = (id: string) => setFavoritos((f) => (f.includes(id) ? f.filter((v) => v !== id) : [...f, id]));
  function alternarRepertorio(id: string) {
    const tinha = repertorio.includes(id);
    setRepertorio((r) => (r.includes(id) ? r.filter((v) => v !== id) : [...r, id]));
    setAviso(tinha ? "Removido do repertório." : "Adicionado ao repertório.");
  }
  async function compartilhar(url: string, titulo: string, texto: string) {
    try {
      if (navigator.share) {
        await navigator.share({ title: titulo, text: texto, url });
        return;
      }
    } catch (e) {
      if ((e as Error).name === "AbortError") return;
    }
    try {
      await navigator.clipboard.writeText(url);
      setAviso("Link copiado.");
    } catch {
      setAviso("Não foi possível compartilhar.");
    }
  }
  const enderecoBase = () => `${location.origin}${location.pathname}`;

  /* ---------- janela da música ---------- */
  const janela = useRef<HTMLDialogElement>(null);
  const [detalhe, setDetalhe] = useState<Detalhe | null>(null);
  const [urlAtendida, setUrlAtendida] = useState(false);
  const musicaDaUrl = parametros.get("musica");
  const aberto = useMemo<Detalhe | null>(
    () => detalhe ?? (!urlAtendida && musicaDaUrl && porId.has(musicaDaUrl) ? { id: musicaDaUrl, aba: "letra", tom: 0 } : null),
    [detalhe, urlAtendida, musicaDaUrl, porId],
  );
  const atual = aberto ? porId.get(aberto.id) : undefined;

  useEffect(() => {
    const d = janela.current;
    if (!d) return;
    if (aberto && !d.open) {
      d.showModal();
      setHistorico((h) => [aberto.id, ...h.filter((v) => v !== aberto.id)].slice(0, 8));
    } else if (!aberto && d.open) d.close();
  }, [aberto, setHistorico]);

  function abrirMusica(id: string) {
    repertorioJanela.current?.close();
    setDetalhe({ id, aba: "letra", tom: 0 });
    history.replaceState(null, "", `${location.pathname}?musica=${encodeURIComponent(id)}`);
  }
  function fecharMusica() {
    setDetalhe(null);
    setUrlAtendida(true);
    if (/[?&]musica=/.test(location.search)) history.replaceState(null, "", location.pathname);
  }
  const mudarDetalhe = (p: Partial<Detalhe>) => aberto && setDetalhe({ ...aberto, ...p });
  const mudarEscala = (delta: number) => setEscala((e) => Math.min(1.8, Math.max(0.8, Math.round((e + delta) * 10) / 10)));

  /* ---------- repertório ---------- */
  const repertorioJanela = useRef<HTMLDialogElement>(null);
  const gruposDoRepertorio = useMemo(() => {
    const g = new Map<string, Musica[]>();
    for (const id of repertorio) {
      const m = porId.get(id);
      if (!m) continue;
      const k = m.parte || "Outros";
      g.set(k, [...(g.get(k) ?? []), m]);
    }
    return [...g.entries()].sort(([a], [b]) => posicao(a) - posicao(b));
  }, [repertorio, porId]);
  const totalNoRepertorio = gruposDoRepertorio.reduce((n, [, l]) => n + l.length, 0);
  const textoDoRepertorio = () =>
    gruposDoRepertorio.map(([p, l]) => `${p}\n${l.map((m) => `  • ${m.titulo}${m.autor ? ` — ${m.autor}` : ""}`).join("\n")}`).join("\n\n");

  /* impressão: a janela pergunta o que sai na folha (ver Impressao.tsx) */
  const [impressao, setImpressao] = useState<PedidoDeImpressao | null>(null);

  /* ---------- renderização ---------- */
  const celebracaoDe = (k: string | null, id?: string) => {
    const lista = k ? diarios[k] : undefined;
    if (!k || !hoje || !Array.isArray(lista)) return null;
    return lista.find((c) => c.id === id) ?? celebracaoPadrao(lista, k, hoje, depoisDas18);
  };
  const diarioDe = (k: string | null, id?: string) => {
    if (k && diarios[k] === "erro") return "erro" as const;
    const c = celebracaoDe(k, id);
    return c ? paraDiario(c) : undefined;
  };
  const diarioHoje = diarioDe(dataLiturgiaHoje);
  useCorDoDia(diarioHoje && diarioHoje !== "erro" ? diarioHoje.cor : null);
  const celebracaoSel = celebracaoDe(dataLiturgia, missa?.data === dataLiturgia ? missa?.id : undefined);
  const diarioSel = diarioDe(dataLiturgia, celebracaoSel?.id);
  const celebracoesDoDia = dataLiturgia ? diarios[dataLiturgia] : undefined;
  const celebracoesSel = Array.isArray(celebracoesDoDia) ? celebracoesDoDia : [];
  const corSel =
    (diarioSel && diarioSel !== "erro" && corDoTexto(diarioSel.cor)) || (agendaSel && COR_DO_TEMPO[agendaSel.tempo]) || "verde";

  return (
    <div className="mm" data-cor={corSel} style={{ ["--mm-escala" as string]: escala }}>
      {/* abertura: busca e celebração de hoje */}
      <section className="mm-abertura" aria-label="Procurar cantos e celebração de hoje">
        <div>
          <p className="ed-lead">
            Escolha o dia da celebração para ver as sugestões de canto e a liturgia da Palavra. Ou procure um canto pelo nome, autor ou trecho da letra.
          </p>
          <form
            className="mm-busca-grande"
            role="search"
            onSubmit={(e: FormEvent<HTMLFormElement>) => {
              e.preventDefault();
              rolarAte(`${ids}-catalogo`);
            }}
          >
            <label htmlFor={`${ids}-q1`} className="sr-only">
              Procurar um canto
            </label>
            <input id={`${ids}-q1`} type="search" placeholder="Ex.: Santo, Ave Maria, Cordeiro de Deus" value={filtros.q} onChange={(e) => setFiltros((f) => ({ ...f, q: e.target.value }))} />
            <button type="submit" className="ed-botao">
              Procurar
            </button>
          </form>
        </div>
        <aside className="mm-hoje" aria-live="polite" aria-label="Celebração de hoje">
          {hoje ? (
            <>
              <div className="mm-hoje__quando">
                <span className="mm-hoje__dia">{dataDe(hoje).getDate()}</span>
                <span>
                  {dataDe(hoje).toLocaleDateString("pt-BR", { weekday: "long" })}
                  <small>{dataDe(hoje).toLocaleDateString("pt-BR", { month: "long", year: "numeric" })}</small>
                </span>
              </div>
              <h2>{agendaHoje?.titulo || (diarioHoje && diarioHoje !== "erro" ? diarioHoje.liturgia : "") || (diarioHoje ? "Celebração do dia" : "Consultando a liturgia de hoje…")}</h2>
              {diarioHoje && diarioHoje !== "erro" && diarioHoje.cor ? (
                <p className="mm-cor" data-cor={corDoTexto(diarioHoje.cor)}>
                  <i aria-hidden="true" /> Cor litúrgica: {diarioHoje.cor}
                </p>
              ) : null}
              <div className="mm-linha">
                <button type="button" className="ed-botao" onClick={() => { setAba("cantos"); escolherData(hoje); rolarAte(`${ids}-agenda`); }}>
                  Cantos de hoje
                </button>
                <button type="button" className="ed-botao ed-botao--secundario" onClick={() => { setAba("leitura"); escolherData(hoje); rolarAte(`${ids}-agenda`); }}>
                  Leituras
                </button>
              </div>
            </>
          ) : (
            <p className="mm-carregando">Consultando a liturgia de hoje…</p>
          )}
        </aside>
      </section>

      <nav ref={atalhos} className="mm-atalhos" aria-label="Atalhos do catálogo">
        {ATALHOS.map((grupo) => (
          <details
            key={grupo.rotulo}
            className="mm-atalho"
            onToggle={(e) => {
              // um menu aberto por vez
              if (e.currentTarget.open) atalhos.current?.querySelectorAll("details[open]").forEach((d) => d !== e.currentTarget && d.removeAttribute("open"));
            }}
          >
            <summary>{grupo.rotulo}</summary>
            <div>
              {grupo.itens.map((it) => (
                <button key={it.t} type="button" onClick={(e) => { e.currentTarget.closest("details")?.removeAttribute("open"); filtrar(it.f); }}>
                  {it.t}
                </button>
              ))}
            </div>
          </details>
        ))}
        <button type="button" className="mm-atalho-botao" onClick={() => rolarAte(`${ids}-agenda`)}>
          Agenda
        </button>
        <button type="button" className="mm-atalho-botao mm-admin-botao" onClick={() => abrirAdministracao()}>
          <svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true">
            <path fill="currentColor" d={usuario?.admin ? "M3 17.25V21h3.75L17.8 9.94l-3.75-3.75L3 17.25Zm17.7-10.2a1 1 0 0 0 0-1.42l-2.33-2.33a1 1 0 0 0-1.42 0l-1.83 1.83 3.75 3.75 1.83-1.83Z" : "M12 2a5 5 0 0 0-5 5v3H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8a2 2 0 0 0-2-2h-1V7a5 5 0 0 0-5-5Zm-3 8V7a3 3 0 0 1 6 0v3H9Z"} />
          </svg>
          {usuario?.admin ? "Painel" : "Administração"}
        </button>
      </nav>

      {/* agenda */}
      <section id={`${ids}-agenda`} className="mm-secao" aria-labelledby={`${ids}-agenda-t`}>
        <h2 id={`${ids}-agenda-t`}>Agenda litúrgica</h2>
        <p className="mm-sub">Clique no dia da Missa para ver as sugestões de canto e as leituras.</p>
        <div className="mm-agenda">
          <Calendario
            mes={mes}
            hoje={hoje}
            selecionada={dataSel}
            comAgenda={agendaPorData}
            aoMudarMes={(m) => setMesEscolhido(m)}
            aoEscolher={escolherData}
          />
          <div className="mm-dia" aria-live="polite">
            {dataSel ? (
              <>
                <div className="mm-dia__cabeca">
                  <span className="mm-dia__num" aria-hidden="true">{dataDe(dataSel).getDate()}</span>
                  <div>
                    <small>{porExtenso(dataSel)}</small>
                    <h3>{agendaSel?.titulo || (diarioSel && diarioSel !== "erro" ? diarioSel.liturgia : "") || "Celebração do dia"}</h3>
                    <div className="mm-etiquetas">
                      {[agendaSel?.tempo, agendaSel?.ciclo].filter(Boolean).map((x) => (
                        <span key={x} className="mm-etiqueta">{x}</span>
                      ))}
                      {diarioSel && diarioSel !== "erro" && diarioSel.cor ? (
                        <span className="mm-etiqueta mm-etiqueta--cor" data-cor={corDoTexto(diarioSel.cor)}>
                          <i aria-hidden="true" /> Cor: {diarioSel.cor}
                        </span>
                      ) : null}
                    </div>
                  </div>
                </div>
                {agendasSel.length > 1 ? (
                  <fieldset className="mm-celebracoes">
                    <legend>Este dia tem {agendasSel.length} celebrações. Confirme com o celebrante qual será usada.</legend>
                    {agendasSel.map((x) => (
                      <label key={x.id}>
                        <input type="radio" name={`${ids}-celebracao`} checked={x.id === agendaSel?.id} onChange={() => setAgendaEscolhida(x.id)} />
                        <span>
                          {x.momento ? <small>{x.momento}</small> : null}
                          <strong>{x.titulo}</strong>
                        </span>
                      </label>
                    ))}
                  </fieldset>
                ) : null}
                <div className="mm-linha">
                  {agendaSel ? (
                    <button type="button" className="mm-botao" onClick={() => compartilhar(`${enderecoBase()}?data=${dataSel}${agendasSel.length > 1 ? `&missa=${agendaSel.id}` : ""}`, agendaSel.titulo || "Celebração", `Sugestões de canto para ${agendaSel.titulo || "a celebração"}`)}>
                      Compartilhar
                    </button>
                  ) : null}
                  {agendaSel?.grupos.length ? (
                    <button
                      type="button"
                      className="mm-botao"
                      onClick={() => {
                        setRepertorio((r) => [...r, ...agendaSel.grupos.flatMap((g) => g.ids).filter((id, i, a) => !r.includes(id) && a.indexOf(id) === i)]);
                        setAviso("Cantos da Missa adicionados ao repertório.");
                      }}
                    >
                      Levar para meu repertório
                    </button>
                  ) : null}
                  {agendaSel?.grupos.length ? (
                    <button
                      type="button"
                      className="mm-botao"
                      onClick={() =>
                        setImpressao({
                          titulo: agendaSel.titulo || "Cantos da Missa",
                          sub: [porExtenso(dataSel), agendaSel.momento.toLowerCase()].filter(Boolean).join(" · "),
                          grupos: agendaSel.grupos.map((g) => ({ nome: g.nome, musicas: g.ids.flatMap((id) => porId.get(id) ?? []) })),
                        })
                      }
                    >
                      Imprimir cantos
                    </button>
                  ) : null}
                </div>
                {celebracoesSel.length > 1 && celebracaoSel ? (
                  <label className="mm-missas">
                    Celebração
                    <select value={celebracaoSel.id} onChange={(e) => setMissa({ data: dataLiturgia ?? dataSel, id: e.target.value })}>
                      {celebracoesSel.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.liturgia}
                        </option>
                      ))}
                    </select>
                  </label>
                ) : null}
                <div className="mm-abas" role="tablist" aria-label="Conteúdo do dia">
                  {(["cantos", "leitura"] as const).map((a) => (
                    <button key={a} type="button" role="tab" id={`${ids}-aba-${a}`} aria-selected={aba === a} aria-controls={`${ids}-painel`} onClick={() => setAba(a)}>
                      {a === "cantos" ? "Cantos da Missa" : "Liturgia da Palavra"}
                    </button>
                  ))}
                </div>
                <div role="tabpanel" id={`${ids}-painel`} aria-labelledby={`${ids}-aba-${aba}`}>
                  {aba === "cantos" ? (
                    !agendaSel ? (
                      <div className="mm-vazio">
                        <strong>Sem sugestões publicadas para este dia</strong>Escolha outro dia no calendário ou procure um canto no catálogo.
                        {usuario?.admin ? (
                          <div>
                            <button type="button" className="ed-botao" onClick={() => abrirAdministracao({ aba: "agenda", data: dataSel })}>
                              Montar esta Missa
                            </button>
                          </div>
                        ) : null}
                      </div>
                    ) : (
                      <>
                        {agendaSel.descricao ? <p className="mm-sub">{agendaSel.descricao}</p> : null}
                        {agendaSel.leituras ? (
                          <p className="mm-sub">
                            <strong>Leituras:</strong> {agendaSel.leituras}
                          </p>
                        ) : null}
                        {agendaSel.grupos.length ? (
                          agendaSel.grupos.map((g, i) => (
                            <details key={g.chave} className="mm-sanfona" open={i === 0}>
                              <summary>
                                {g.especial ? "★ " : ""}
                                {g.nome} <small>{g.ids.length}</small>
                              </summary>
                              <ul>
                                {g.ids.map((id) => {
                                  const m = porId.get(id)!;
                                  const tem = repertorio.includes(id);
                                  return (
                                    <li key={id} className="mm-canto-linha">
                                      <div>
                                        <strong>{m.titulo}</strong>
                                        <small>{autoria(m)}</small>
                                      </div>
                                      <div className="mm-linha">
                                        <button type="button" className="mm-mini" data-ativo={tem || undefined} aria-pressed={tem} aria-label={`${tem ? "Remover" : "Adicionar"} ${m.titulo} ${tem ? "do" : "ao"} repertório`} onClick={() => alternarRepertorio(id)}>
                                          {tem ? "✓" : "+"}
                                        </button>
                                        <button type="button" className="mm-botao" onClick={() => abrirMusica(id)}>
                                          Ver
                                        </button>
                                      </div>
                                    </li>
                                  );
                                })}
                              </ul>
                            </details>
                          ))
                        ) : (
                          <div className="mm-vazio">Nenhum canto foi selecionado para esta data.</div>
                        )}
                      </>
                    )
                  ) : !diarioSel ? (
                    <p className="mm-carregando">Carregando a liturgia…</p>
                  ) : diarioSel === "erro" ? (
                    <div className="mm-vazio">
                      <strong>Não foi possível carregar a liturgia</strong>Verifique sua conexão e tente de novo.
                      <div>
                        <button type="button" className="mm-botao" onClick={() => tentarDeNovo(dataLiturgia ?? dataSel)}>
                          Tentar novamente
                        </button>
                      </div>
                    </div>
                  ) : !diarioSel.leituras.length ? (
                    <div className="mm-vazio">A liturgia deste dia ainda não está disponível.</div>
                  ) : (
                    <>
                      <TamanhoDoTexto escala={escala} mudar={mudarEscala} />
                      {diarioSel.leituras.map((r, i) => (
                        <details key={`${r.rotulo}-${i}`} className="mm-sanfona" open={i === 0 || r.rotulo === "Evangelho"}>
                          <summary>
                            {r.rotulo} {r.referencia ? <small>{r.referencia}</small> : null}
                          </summary>
                          <div className="mm-texto">
                            {r.refrao ? (
                              <p className="mm-refrao">
                                <strong>Refrão:</strong> {r.refrao}
                              </p>
                            ) : null}
                            {paragrafos(r.texto).map((p, j) => (
                              <p key={j}>{p}</p>
                            ))}
                          </div>
                        </details>
                      ))}
                      <p className="mm-fonte">Textos: API pública de liturgia diária (liturgia.up.railway.app).</p>
                    </>
                  )}
                </div>
              </>
            ) : (
              <p className="mm-carregando">Carregando agenda…</p>
            )}
          </div>
        </div>
      </section>

      <section className="mm-secao" aria-labelledby={`${ids}-prox`}>
        <h2 id={`${ids}-prox`}>Próximas celebrações</h2>
        <p className="mm-sub">Missas com sugestões de canto já publicadas.</p>
        {proximas.length ? (
          <ul className="mm-proximas">
            {proximas.map((a) => (
              <li key={a.id}>
                <button type="button" data-cor={COR_DO_TEMPO[a.tempo] ?? "verde"} onClick={() => { setAba("cantos"); escolherData(a.data); setAgendaEscolhida(a.id); rolarAte(`${ids}-agenda`); }}>
                  <time dateTime={a.data}>
                    {porExtenso(a.data)}
                    {a.momento ? ` · ${a.momento.toLowerCase()}` : ""}
                  </time>
                  <strong>{a.titulo || "Celebração litúrgica"}</strong>
                  <small>
                    {a.tempo || "Sugestões de canto"}
                    {a.ciclo ? ` · ${a.ciclo}` : ""}
                  </small>
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mm-vazio">{hoje ? "Nenhuma próxima celebração cadastrada." : "Carregando…"}</p>
        )}
      </section>

      {/* catálogo */}
      <section id={`${ids}-catalogo`} className="mm-secao" aria-labelledby={`${ids}-cat`}>
        <div className="mm-secao__cabeca">
          <div>
            <h2 id={`${ids}-cat`}>Catálogo de músicas</h2>
            <p className="mm-sub">Organizado pelas partes da Missa. Use os atalhos ou os filtros.</p>
          </div>
          <div className="mm-linha">
            <span className="mm-contagem" role="status">
              {visiveis.length} {visiveis.length === 1 ? "música" : "músicas"}
            </span>
            <div className="mm-grupo" role="group" aria-label="Modo de visualização">
              <button type="button" aria-pressed={vista !== "lista"} onClick={() => setVista("grade")}>
                Grade
              </button>
              <button type="button" aria-pressed={vista === "lista"} onClick={() => setVista("lista")}>
                Lista
              </button>
            </div>
          </div>
        </div>

        <div className="mm-filtros" role="search" aria-label="Filtros do catálogo">
          <div className="mm-filtros__busca">
            <label htmlFor={`${ids}-q2`} className="sr-only">
              Pesquisar no catálogo
            </label>
            <input id={`${ids}-q2`} type="search" placeholder="Música, autor, letra ou cifra…" value={filtros.q} onChange={(e) => setFiltros((f) => ({ ...f, q: e.target.value }))} />
            {vozDisponivel ? (
              <button type="button" className="mm-voz" data-ouvindo={ouvindo || undefined} onClick={ouvir} aria-label="Pesquisar por voz" title="Pesquisar por voz">
                <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
                  <path fill="currentColor" d="M12 14a3 3 0 0 0 3-3V5a3 3 0 0 0-6 0v6a3 3 0 0 0 3 3Zm5-3a5 5 0 0 1-10 0H5a7 7 0 0 0 6 6.92V21h2v-3.08A7 7 0 0 0 19 11h-2Z" />
                </svg>
              </button>
            ) : null}
          </div>
          <Seletor rotulo="Parte da Missa" valor={filtros.parte} opcoes={PARTES} primeira="Parte da Missa: todas" mudar={(v) => setFiltros((f) => ({ ...f, parte: v }))} />
          <Seletor rotulo="Tempo litúrgico" valor={filtros.tempo} opcoes={TEMPOS} primeira="Tempo litúrgico: todos" mudar={(v) => setFiltros((f) => ({ ...f, tempo: v }))} />
          <Seletor
            rotulo="Vídeo"
            valor={filtros.video}
            opcoes={[["sim", "Com vídeo"], ["nao", "Sem vídeo"]]}
            primeira="Com ou sem vídeo"
            mudar={(v) => setFiltros((f) => ({ ...f, video: v as Filtros["video"] }))}
          />
          <Seletor rotulo="Favoritos" valor={filtros.favoritos} opcoes={[["sim", "Só favoritos"]]} primeira="Todas as músicas" mudar={(v) => setFiltros((f) => ({ ...f, favoritos: v as Filtros["favoritos"] }))} />
        </div>

        <div className="mm-chips" role="group" aria-label="Atalhos por parte da Missa">
          {ATALHOS[0].itens.map((it) => (
            <button key={it.t} type="button" aria-pressed={filtros.parte === it.f.parte} onClick={() => filtrar(filtros.parte === it.f.parte ? {} : it.f, false)}>
              {it.t}
            </button>
          ))}
        </div>

        {filtrando ? (
          <div className="mm-ativos">
            {(
              [
                ["q", filtros.q && `Busca: “${filtros.q}”`],
                ["parte", filtros.parte],
                ["tempo", filtros.tempo],
                ["marca", filtros.marca && NOME_DA_MARCA[filtros.marca]],
                ["video", filtros.video && (filtros.video === "sim" ? "Com vídeo" : "Sem vídeo")],
                ["favoritos", filtros.favoritos && "Favoritos"],
              ] as [keyof Filtros, string][]
            )
              .filter(([, t]) => t)
              .map(([k, t]) => (
                <button key={k} type="button" className="mm-chip-ativo" aria-label={`Remover filtro ${t}`} onClick={() => setFiltros((f) => ({ ...f, [k]: "" }))}>
                  {t} <span aria-hidden="true">×</span>
                </button>
              ))}
            <button type="button" className="mm-botao" onClick={() => setFiltros(SEM_FILTROS)}>
              Limpar tudo
            </button>
          </div>
        ) : null}

        {vistos.length ? (
          <div className="mm-vistos">
            <span>Vistos recentemente:</span>
            {vistos.map((id) => (
              <button key={id} type="button" onClick={() => abrirMusica(id)}>
                {porId.get(id)!.titulo}
              </button>
            ))}
          </div>
        ) : null}

        {!grupos.length ? (
          <div className="mm-vazio">
            <strong>{musicas.length ? "Nenhuma música encontrada" : "O catálogo está vazio"}</strong>
            {musicas.length ? "Tente outro termo ou remova algum filtro." : "Ainda não há músicas publicadas."}
          </div>
        ) : (
          <div className="mm-grupos" data-vista={vista}>
            {grupos.map(([parte, lista]) => (
              <details key={`${parte}-${filtrando}`} className="mm-grupo-partes" open={filtrando || undefined}>
                <summary>
                  <span className="mm-grupo-partes__nome">{parte}</span>
                  <span className="mm-grupo-partes__n">{lista.length}</span>
                </summary>
                <ul className="mm-cartoes">
                  {lista.map((m) => (
                    <CartaoMusica
                      key={m.id}
                      m={m}
                      favorito={favoritos.includes(m.id)}
                      noRepertorio={repertorio.includes(m.id)}
                      abrir={() => abrirMusica(m.id)}
                      favoritar={() => alternarFavorito(m.id)}
                      repertoriar={() => alternarRepertorio(m.id)}
                      compartilhar={() => compartilhar(`${enderecoBase()}?musica=${encodeURIComponent(m.id)}`, m.titulo, `${m.titulo} — ${m.autor || "Liturgia.br"}`)}
                    />
                  ))}
                </ul>
              </details>
            ))}
          </div>
        )}
      </section>

      {/* botão flutuante do repertório */}
      <button type="button" className="mm-flutuante" onClick={() => repertorioJanela.current?.showModal()} aria-label={`Abrir meu repertório (${totalNoRepertorio} cantos)`}>
        Meu repertório {totalNoRepertorio ? <span className="mm-flutuante__n">{totalNoRepertorio}</span> : null}
      </button>

      {/* janela da música */}
      <dialog ref={janela} className="mm-janela" aria-labelledby={`${ids}-musica`} onClose={fecharMusica} onClick={(e) => e.target === e.currentTarget && e.currentTarget.close()}>
        <button type="button" className="mm-fechar" onClick={() => janela.current?.close()} aria-label="Fechar">
          ×
        </button>
        {atual && aberto ? (
          <JanelaMusica
            m={atual}
            d={aberto}
            idTitulo={`${ids}-musica`}
            escala={escala}
            mudarEscala={mudarEscala}
            mudar={mudarDetalhe}
            favorito={favoritos.includes(atual.id)}
            noRepertorio={repertorio.includes(atual.id)}
            favoritar={() => alternarFavorito(atual.id)}
            repertoriar={() => alternarRepertorio(atual.id)}
            imprimir={() => setImpressao({ titulo: atual.titulo, grupos: [{ nome: atual.parte || "Canto", musicas: [atual] }], tons: { [atual.id]: aberto.tom } })}
            compartilhar={() => compartilhar(`${enderecoBase()}?musica=${encodeURIComponent(atual.id)}`, atual.titulo, `${atual.titulo} — ${atual.autor || "Liturgia.br"}`)}
          />
        ) : null}
      </dialog>

      {/* janela do repertório */}
      <dialog ref={repertorioJanela} className="mm-janela" aria-labelledby={`${ids}-rep`} onClick={(e) => e.target === e.currentTarget && e.currentTarget.close()}>
        <button type="button" className="mm-fechar" onClick={() => repertorioJanela.current?.close()} aria-label="Fechar">
          ×
        </button>
        <h2 id={`${ids}-rep`}>Meu repertório</h2>
        {!gruposDoRepertorio.length ? (
          <div className="mm-vazio">
            <strong>Seu repertório está vazio</strong>Use o botão + nos cantos para montar a lista da celebração.
          </div>
        ) : (
          <>
            <p className="mm-sub">Fica guardado só neste aparelho.</p>
            {gruposDoRepertorio.map(([parte, lista]) => (
              <div key={parte} className="mm-rep-grupo">
                <h3>{parte}</h3>
                <ul>
                  {lista.map((m) => (
                    <li key={m.id} className="mm-canto-linha">
                      <div>
                        <strong>{m.titulo}</strong>
                        <small>{m.autor}</small>
                      </div>
                      <div className="mm-linha">
                        <button type="button" className="mm-botao" onClick={() => abrirMusica(m.id)}>
                          Ver
                        </button>
                        <button type="button" className="mm-botao mm-botao--perigo" aria-label={`Remover ${m.titulo}`} onClick={() => setRepertorio((r) => r.filter((v) => v !== m.id))}>
                          Remover
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
            <div className="mm-linha mm-rep-acoes">
              <button type="button" className="mm-botao" onClick={() => navigator.clipboard.writeText(textoDoRepertorio()).then(() => setAviso("Lista copiada."), () => setAviso("Não foi possível copiar."))}>
                Copiar lista
              </button>
              <button
                type="button"
                className="ed-botao"
                onClick={() => setImpressao({ titulo: "Repertório da celebração", grupos: gruposDoRepertorio.map(([nome, lista]) => ({ nome, musicas: lista })) })}
              >
                Imprimir letras e cifras
              </button>
              <button type="button" className="mm-botao mm-botao--perigo" onClick={() => confirm("Esvaziar o repertório?") && setRepertorio([])}>
                Esvaziar
              </button>
            </div>
          </>
        )}
      </dialog>

      {impressao ? (
        <JanelaDeImpressao
          pedido={impressao}
          fechar={() => setImpressao(null)}
          cadastrar={
            usuario?.admin
              ? (id) => {
                  setImpressao(null);
                  repertorioJanela.current?.close();
                  janela.current?.close();
                  abrirAdministracao({ aba: "musicas", musica: id });
                }
              : undefined
          }
        />
      ) : null}

      <JanelaDeEntrada
        janela={janelaEntrada}
        titulo="Administração"
        explicacao="Acesso restrito à equipe que mantém o catálogo e a agenda."
        aoEntrar={(u) => {
          setUsuario(u);
          if (u.admin) {
            setPedidoPainel({ aba: "musicas" });
            setAbrirAoEntrar(true);
          } else setAviso("Esta conta não tem acesso à administração.");
        }}
      />
      {usuario?.admin ? (
        <PainelAdministrativo
          janela={janelaPainel}
          email={usuario.email}
          pedido={pedidoPainel}
          aoMudar={() => router.refresh()}
          aoSair={() => {
            janelaPainel.current?.close();
            void sair();
            setAviso("Você saiu da administração.");
          }}
          avisar={setAviso}
        />
      ) : null}

      <p className="mm-aviso" role="status" aria-live="polite" data-visivel={aviso ? "" : undefined}>
        {aviso}
      </p>
    </div>
  );
}

/* ---------- peças ---------- */

function Seletor({ rotulo, valor, opcoes, primeira, mudar }: { rotulo: string; valor: string; opcoes: (string | [string, string])[]; primeira: string; mudar: (v: string) => void }) {
  return (
    <select aria-label={rotulo} value={valor} onChange={(e) => mudar(e.target.value)}>
      <option value="">{primeira}</option>
      {opcoes.map((o) => {
        const [v, t] = typeof o === "string" ? [o, o] : o;
        return (
          <option key={v} value={v}>
            {t}
          </option>
        );
      })}
    </select>
  );
}

function TamanhoDoTexto({ escala, mudar }: { escala: number; mudar: (d: number) => void }) {
  return (
    <div className="mm-grupo" role="group" aria-label="Tamanho do texto">
      <button type="button" onClick={() => mudar(-0.1)} aria-label="Diminuir texto">
        A−
      </button>
      <span>{Math.round(escala * 100)}%</span>
      <button type="button" onClick={() => mudar(0.1)} aria-label="Aumentar texto">
        A+
      </button>
    </div>
  );
}

function Calendario({
  mes, hoje, selecionada, comAgenda, aoMudarMes, aoEscolher,
}: {
  mes: string | null; hoje: string | null; selecionada: string | null; comAgenda: Map<string, Agenda[]>;
  aoMudarMes: (m: string) => void; aoEscolher: (k: string, foco?: boolean) => void;
}) {
  if (!mes) return <div className="mm-calendario"><p className="mm-carregando">Carregando calendário…</p></div>;
  const [a, m] = mes.split("-").map(Number);
  const inicio = new Date(a, m - 1, 1);
  inicio.setDate(1 - inicio.getDay());
  const dias = Array.from({ length: 42 }, (_, i) => {
    const d = new Date(inicio);
    d.setDate(inicio.getDate() + i);
    return chaveDe(d);
  });
  const outroMes = (delta: number) => {
    const d = new Date(a, m - 1 + delta, 1);
    aoMudarMes(chaveDe(d).slice(0, 7));
  };
  const passos: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 };
  return (
    <div className="mm-calendario">
      <div className="mm-calendario__cabeca">
        <button type="button" onClick={() => outroMes(-1)} aria-label="Mês anterior">
          ‹
        </button>
        <strong aria-live="polite">{new Date(a, m - 1, 1).toLocaleDateString("pt-BR", { month: "long", year: "numeric" })}</strong>
        <button type="button" onClick={() => outroMes(1)} aria-label="Próximo mês">
          ›
        </button>
      </div>
      <div className="mm-calendario__semana" aria-hidden="true">
        {SEMANA.map((s) => (
          <span key={s}>{s}</span>
        ))}
      </div>
      <div
        className="mm-calendario__dias"
        role="grid"
        aria-label="Calendário de Missas"
        onKeyDown={(e) => {
          const p = passos[e.key];
          if (p && selecionada) {
            e.preventDefault();
            aoEscolher(somar(selecionada, p), true);
          }
        }}
      >
        {dias.map((k) => {
          const tem = comAgenda.has(k);
          return (
            <button
              key={k}
              type="button"
              role="gridcell"
              data-dia={k}
              className="mm-calendario__dia"
              data-fora={k.slice(0, 7) !== mes || undefined}
              data-hoje={k === hoje || undefined}
              data-tem={tem || undefined}
              aria-selected={k === selecionada}
              aria-current={k === hoje ? "date" : undefined}
              tabIndex={k === selecionada ? 0 : -1}
              aria-label={`${porExtenso(k)}${tem ? ", com sugestões de canto" : ""}`}
              onClick={() => aoEscolher(k)}
            >
              {Number(k.slice(8))}
            </button>
          );
        })}
      </div>
      <div className="mm-calendario__pe">
        <span>
          <i aria-hidden="true" /> Há sugestões de canto
        </span>
        {hoje ? (
          <button type="button" className="mm-botao" onClick={() => aoEscolher(hoje)}>
            Ir para hoje
          </button>
        ) : null}
      </div>
    </div>
  );
}

function CartaoMusica({
  m, favorito, noRepertorio, abrir, favoritar, repertoriar, compartilhar,
}: {
  m: Musica; favorito: boolean; noRepertorio: boolean; abrir: () => void; favoritar: () => void; repertoriar: () => void; compartilhar: () => void;
}) {
  const yt = idDoYoutube(m.youtube);
  const etiquetas = [m.tempo, m.parteFixa && "Parte fixa", m.solenidade && "Solenidade", m.memoria && "Memória", m.antifona && "Antífona", m.cifra && "Cifra"].filter(Boolean) as string[];
  return (
    <li className="mm-cartao">
      <button type="button" className="mm-cartao__capa" onClick={abrir} tabIndex={-1} aria-hidden="true">
        {yt ? (
          // eslint-disable-next-line @next/next/no-img-element -- miniatura externa do YouTube
          <img loading="lazy" src={`https://i.ytimg.com/vi/${yt}/mqdefault.jpg`} alt="" />
        ) : (
          <span className="mm-cartao__nota">♪</span>
        )}
      </button>
      <div className="mm-cartao__corpo">
        <h3>
          <button type="button" onClick={abrir}>
            {m.titulo}
          </button>
        </h3>
        <p>{autoria(m)}</p>
        <div className="mm-etiquetas">
          {etiquetas.map((t) => (
            <span key={t} className="mm-etiqueta">{t}</span>
          ))}
          {yt ? <span className="mm-etiqueta">▶ Vídeo</span> : null}
        </div>
      </div>
      <div className="mm-cartao__acoes">
        <button type="button" className="mm-mini" data-ativo={favorito || undefined} aria-pressed={favorito} aria-label={`${favorito ? "Remover dos favoritos" : "Adicionar aos favoritos"}: ${m.titulo}`} title="Favorito" onClick={favoritar}>
          ♥
        </button>
        <button type="button" className="mm-mini" data-ativo={noRepertorio || undefined} aria-pressed={noRepertorio} aria-label={`${noRepertorio ? "Remover do repertório" : "Adicionar ao repertório"}: ${m.titulo}`} title="Repertório" onClick={repertoriar}>
          {noRepertorio ? "✓" : "+"}
        </button>
        <button type="button" className="mm-mini" aria-label={`Compartilhar ${m.titulo}`} title="Compartilhar" onClick={compartilhar}>
          ↗
        </button>
      </div>
    </li>
  );
}

function JanelaMusica({
  m, d, idTitulo, escala, mudarEscala, mudar, favorito, noRepertorio, favoritar, repertoriar, imprimir, compartilhar,
}: {
  m: Musica; d: Detalhe; idTitulo: string; escala: number; mudarEscala: (x: number) => void; mudar: (p: Partial<Detalhe>) => void;
  favorito: boolean; noRepertorio: boolean; favoritar: () => void; repertoriar: () => void; imprimir: () => void; compartilhar: () => void;
}) {
  const [video, setVideo] = useState<string | null>(null);
  const yt = idDoYoutube(m.youtube);
  const abas = [["letra", "Letra"], ...(m.cifra ? [["cifra", "Cifra"]] : []), ...(m.cifraMelodica ? [["melodica", "Cifra melódica"]] : [])] as [Detalhe["aba"], string][];
  const aba = abas.some(([k]) => k === d.aba) ? d.aba : "letra";
  const ehCifra = aba !== "letra";
  const texto = aba === "letra" ? m.letra : transpor(aba === "cifra" ? m.cifra : m.cifraMelodica, d.tom);
  return (
    <>
      <span className="mm-etiqueta">{m.parte || "Música litúrgica"}</span>
      <h2 id={idTitulo}>{m.titulo}</h2>
      <p className="mm-sub">
        {autoria(m)}
        {m.tempo ? ` · ${m.tempo}` : ""}
      </p>
      {m.descricao ? <p className="mm-descricao">{m.descricao}</p> : null}
      <div className="mm-ferramentas">
        <TamanhoDoTexto escala={escala} mudar={mudarEscala} />
        {ehCifra ? (
          <div className="mm-grupo" role="group" aria-label="Transpor cifra">
            <button type="button" onClick={() => mudar({ tom: Math.max(-11, d.tom - 1) })} aria-label="Descer meio tom">
              ♭
            </button>
            <span>
              {d.tom > 0 ? "+" : ""}
              {d.tom}
            </span>
            <button type="button" onClick={() => mudar({ tom: Math.min(11, d.tom + 1) })} aria-label="Subir meio tom">
              ♯
            </button>
          </div>
        ) : null}
        <button type="button" className="mm-botao" data-ativo={favorito || undefined} aria-pressed={favorito} onClick={favoritar}>
          ♥ Favorito
        </button>
        <button type="button" className="mm-botao" data-ativo={noRepertorio || undefined} aria-pressed={noRepertorio} onClick={repertoriar}>
          {noRepertorio ? "✓" : "+"} Repertório
        </button>
        <button type="button" className="mm-botao" onClick={imprimir}>
          Imprimir
        </button>
        <button type="button" className="mm-botao" onClick={compartilhar}>
          Compartilhar
        </button>
      </div>
      {abas.length > 1 ? (
        <div className="mm-abas" role="tablist" aria-label="Letra e cifras">
          {abas.map(([k, t]) => (
            <button key={k} type="button" role="tab" aria-selected={aba === k} onClick={() => mudar({ aba: k })}>
              {t}
            </button>
          ))}
        </div>
      ) : null}
      {aba === "letra" && !m.letra ? (
        <p className="mm-sub">
          {m.fonte ? (
            <>
              A letra não está neste acervo.{" "}
              <a href={m.fonte} target="_blank" rel="noopener noreferrer">
                Ver em {new URL(m.fonte).hostname.replace(/^www\./, "")} ↗
              </a>
            </>
          ) : (
            "Letra não cadastrada."
          )}
        </p>
      ) : (
        <pre className={ehCifra ? "mm-cifra" : "mm-letra"} tabIndex={0}>
          {texto}
        </pre>
      )}
      {yt ? (
        <>
          <h3 className="mm-video-titulo">Ouça no YouTube</h3>
          {video === yt ? (
            <div className="mm-video">
              <iframe src={`https://www.youtube-nocookie.com/embed/${yt}?autoplay=1`} title={`Vídeo de ${m.titulo}`} allow="autoplay; encrypted-media; picture-in-picture" allowFullScreen />
            </div>
          ) : (
            <button type="button" className="mm-video" onClick={() => setVideo(yt)} aria-label={`Carregar vídeo de ${m.titulo}`}>
              {/* eslint-disable-next-line @next/next/no-img-element -- miniatura externa do YouTube */}
              <img loading="lazy" src={`https://i.ytimg.com/vi/${yt}/hqdefault.jpg`} alt="" />
              <span className="mm-video__play" aria-hidden="true">▶</span>
            </button>
          )}
        </>
      ) : null}
    </>
  );
}
