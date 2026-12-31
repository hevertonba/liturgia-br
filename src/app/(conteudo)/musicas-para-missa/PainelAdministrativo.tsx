"use client";

import { useEffect, useId, useMemo, useRef, useState, type FormEvent } from "react";
import { semAcento } from "@/lib/texto";
import { PainelPlayer, type ConfigPlayer } from "./PainelPlayer";
import { PainelVisitas } from "./PainelVisitas";
import {
  LIMITES_MUSICA, ORDEM_PADRAO, PARTES, PARTES_DA_AGENDA, SITUACOES, TEMPOS, chaveDaParte,
  type AgendaCompleta, type MusicaCompleta, type ResumoDaImportacao, type Situacao,
} from "./dados";

// Painel administrativo de Músicas para Missa (o mesmo do Blogger: músicas, agenda das Missas,
// backup e verificação). Toda gravação passa por /api/musicas/admin, que confere no servidor se a
// conta conectada é de administração.

type Dados = { musicas: MusicaCompleta[]; agenda: AgendaCompleta[]; player: ConfigPlayer; backup: unknown };
type Aba = "musicas" | "agenda" | "inicial" | "ferramentas";
export type PedidoDoPainel = { aba: Aba; data?: string; /** Abre esta música para edição. */ musica?: string } | null;

const MUSICA_VAZIA: Omit<MusicaCompleta, "id" | "atualizada"> = {
  titulo: "", autor: "", subautor: "", parte: "", tempo: "", descricao: "", letra: "", cifra: "", cifraMelodica: "", mostrarCifra: false,
  youtube: "", fonte: "", parteFixa: false, solenidade: false, memoria: false, antifona: false, situacao: "active",
};
const agendaVazia = (data = ""): AgendaCompleta => ({ id: "", momento: "", liturgiaDe: "", data, titulo: "", tempo: "", ciclo: "", descricao: "", leituras: "", cantos: {}, especial: null, ordem: [] });
const dataBR = (k: string) => {
  const [a, m, d] = k.split("-").map(Number);
  return new Date(a, m - 1, d).toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit", year: "numeric" });
};
const totalDeCantos = (a: AgendaCompleta) => Object.values(a.cantos).reduce((n, l) => n + l.length, 0) + (a.especial?.cantos.length ?? 0);

async function enviar(corpo: Record<string, unknown>) {
  const r = await fetch("/api/musicas/admin", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(corpo) });
  const j = (await r.json().catch(() => ({}))) as { erro?: string; erros?: string[]; id?: string; resumo?: ResumoDaImportacao };
  if (!r.ok) throw Object.assign(new Error(j.erro ?? "Não foi possível salvar."), { erros: j.erros ?? [] });
  return j;
}

export function PainelAdministrativo({
  janela, email, pedido, aoMudar, aoSair, avisar,
}: {
  janela: React.RefObject<HTMLDialogElement | null>;
  email: string;
  pedido: PedidoDoPainel;
  aoMudar: () => void;
  aoSair: () => void;
  avisar: (m: string) => void;
}) {
  const ids = useId();
  const [dados, setDados] = useState<Dados | null>(null);
  const [falha, setFalha] = useState("");
  const [aba, setAba] = useState<Aba>("musicas");
  const [musica, setMusica] = useState<(Omit<MusicaCompleta, "id" | "atualizada"> & { id?: string }) | null>(null);
  const [agenda, setAgenda] = useState<(AgendaCompleta & { anterior?: string }) | null>(null);
  const [erros, setErros] = useState<{ titulo: string; itens: string[] } | null>(null);
  const [salvando, setSalvando] = useState(false);
  const [busca, setBusca] = useState("");
  const [situacao, setSituacao] = useState<"" | Situacao>("");
  const [verificacao, setVerificacao] = useState<string[] | null>(null);
  const [importacao, setImportacao] = useState<{ nome: string; arquivo: unknown; resumo: ResumoDaImportacao } | null>(null);
  const [comoRascunho, setComoRascunho] = useState(false);
  const corpo = useRef<HTMLDivElement>(null);

  const carregar = () =>
    fetch("/api/musicas/admin", { cache: "no-store" })
      .then(async (r) => {
        const j = (await r.json()) as Dados & { erro?: string };
        if (!r.ok) throw new Error(j.erro ?? "Não foi possível carregar.");
        setDados(j);
        setFalha("");
      })
      .catch((e: Error) => setFalha(e.message));
  useEffect(() => {
    void carregar();
     
  }, []);

  // Pedido vindo da página (ex.: "Montar esta Missa" num dia sem agenda).
  const [pedidoAtendido, setPedidoAtendido] = useState<PedidoDoPainel>(null);
  // Para abrir uma música é preciso esperar o catálogo do painel chegar.
  if (pedido && pedido !== pedidoAtendido && (!pedido.musica || dados)) {
    setPedidoAtendido(pedido);
    setAba(pedido.aba);
    if (pedido.data) setAgenda(agendaVazia(pedido.data));
    const m = pedido.musica ? dados?.musicas.find((x) => x.id === pedido.musica) : undefined;
    if (m) setMusica(m);
  }

  const rolarParaOTopo = () => requestAnimationFrame(() => corpo.current?.scrollTo({ top: 0, behavior: "smooth" }));

  async function executar(acao: () => Promise<unknown>, sucesso: string, depois?: () => void) {
    setSalvando(true);
    setErros(null);
    try {
      await acao();
      avisar(sucesso);
      depois?.();
      await carregar();
      aoMudar();
    } catch (e) {
      setErros({ titulo: (e as Error).message, itens: (e as { erros?: string[] }).erros ?? [] });
      rolarParaOTopo();
    } finally {
      setSalvando(false);
    }
  }

  const musicas = useMemo(() => dados?.musicas ?? [], [dados]);
  const listaFiltrada = useMemo(() => {
    const q = semAcento(busca.trim());
    return musicas
      .filter((m) => (!situacao || m.situacao === situacao) && (!q || semAcento(`${m.titulo} ${m.autor} ${m.parte}`).includes(q)))
      .sort((a, b) => b.atualizada - a.atualizada);
  }, [musicas, busca, situacao]);
  const estatisticas = {
    ativas: musicas.filter((m) => m.situacao === "active").length,
    rascunhos: musicas.filter((m) => m.situacao !== "active").length,
    agendas: dados?.agenda.length ?? 0,
    videos: musicas.filter((m) => m.youtube).length,
  };

  function salvarMusica(e: FormEvent) {
    e.preventDefault();
    if (!musica) return;
    const { id, ...m } = musica;
    void executar(() => enviar({ acao: "salvarMusica", id, musica: m }), "Música salva com sucesso.", () => setMusica(null));
  }
  function excluirMusica(m: MusicaCompleta) {
    if (!confirm(`Excluir “${m.titulo}”? Ela também será retirada das agendas.`)) return;
    void executar(() => enviar({ acao: "excluirMusica", id: m.id }), "Música excluída.");
  }
  function salvarAgenda(e: FormEvent) {
    e.preventDefault();
    if (!agenda) return;
    const { anterior, ...a } = agenda;
    if (!anterior && dados?.agenda.some((x) => x.data === a.data) && !confirm("Já existe uma celebração nessa data. Acrescentar esta como outra celebração do mesmo dia?")) return;
    void executar(() => enviar({ acao: "salvarAgenda", anterior, agenda: a }), "Agenda publicada com sucesso.", () => setAgenda(null));
  }
  function duplicarAgenda(a: AgendaCompleta) {
    const [y, m, d] = a.data.split("-").map(Number);
    const prox = new Date(y, m - 1, d + 7);
    const sugestao = `${prox.getFullYear()}-${String(prox.getMonth() + 1).padStart(2, "0")}-${String(prox.getDate()).padStart(2, "0")}`;
    const alvo = prompt("Data da nova agenda (AAAA-MM-DD):", sugestao);
    if (!alvo || !/^\d{4}-\d{2}-\d{2}$/.test(alvo)) return;
    if (dados?.agenda.some((x) => x.data === alvo) && !confirm("Já existe uma celebração nessa data. Acrescentar esta como outra celebração do mesmo dia?")) return;
    void executar(() => enviar({ acao: "salvarAgenda", agenda: { ...a, data: alvo } }), "Agenda duplicada.");
  }
  function excluirAgenda(a: AgendaCompleta) {
    if (!confirm(`Excluir “${a.titulo}” (${dataBR(a.data)}${a.momento ? `, ${a.momento.toLowerCase()}` : ""})?`)) return;
    void executar(() => enviar({ acao: "excluirAgenda", id: a.id }), "Agenda excluída.");
  }

  function exportar() {
    if (!dados) return;
    const blob = new Blob([JSON.stringify(dados.backup, null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    const hoje = new Date();
    a.download = `backup-liturgia-${hoje.getFullYear()}-${String(hoje.getMonth() + 1).padStart(2, "0")}-${String(hoje.getDate()).padStart(2, "0")}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 500);
  }
  async function restaurarDe(arquivo: File | undefined) {
    if (!arquivo) return;
    let backup: unknown;
    try {
      backup = JSON.parse(await arquivo.text());
    } catch {
      avisar("O arquivo não é um JSON válido.");
      return;
    }
    if (!confirm("Restaurar este backup substituirá TODAS as músicas e agendas atuais. Continuar?")) return;
    void executar(() => enviar({ acao: "restaurar", backup }), "Backup restaurado.");
  }
  async function preverImportacao(f: File | undefined) {
    if (!f) return;
    setImportacao(null);
    let arquivo: unknown;
    try {
      arquivo = JSON.parse(await f.text());
    } catch {
      avisar("O arquivo não é um JSON válido.");
      return;
    }
    setSalvando(true);
    setErros(null);
    try {
      const { resumo } = await enviar({ acao: "importar", arquivo });
      if (resumo) setImportacao({ nome: f.name, arquivo, resumo });
    } catch (e) {
      setErros({ titulo: (e as Error).message, itens: [] });
      rolarParaOTopo();
    } finally {
      setSalvando(false);
    }
  }
  function confirmarImportacao() {
    if (!importacao) return;
    void executar(
      () => enviar({ acao: "importar", arquivo: importacao.arquivo, confirmar: true, rascunho: comoRascunho }),
      "Importação concluída.",
      () => setImportacao(null),
    );
  }
  function verificar() {
    setVerificacao(
      musicas
        .map((m) => {
          const faltando = [!m.titulo && "nome", !m.autor && "autor", !m.parte && "parte", !m.letra && !m.youtube && "letra ou vídeo"].filter(Boolean);
          return faltando.length ? `${m.titulo || m.id}: ${faltando.join(", ")}` : "";
        })
        .filter(Boolean),
    );
  }

  const m = musica;
  const mudarM = (p: Partial<typeof MUSICA_VAZIA>) => setMusica((x) => (x ? { ...x, ...p } : x));
  const a = agenda;
  const mudarA = (p: Partial<AgendaCompleta>) => setAgenda((x) => (x ? { ...x, ...p } : x));
  const ordem = a ? [...a.ordem.filter((k) => ORDEM_PADRAO.includes(k)), ...ORDEM_PADRAO.filter((k) => !a.ordem.includes(k))] : [];
  const nomeDaChave = (k: string) => (k === "_especial" ? a?.especial?.nome || "Categoria especial" : PARTES_DA_AGENDA.find((p) => chaveDaParte(p) === k) ?? k);

  return (
    <dialog ref={janela} className="mm-painel" aria-labelledby={`${ids}-t`}>
      <div className="mm-painel__topo">
        <div>
          <h2 id={`${ids}-t`}>Painel administrativo</h2>
          <span className="mm-sub">{email}</span>
        </div>
        <div className="mm-linha">
          <button type="button" className="mm-botao" onClick={() => janela.current?.close()}>
            ← Voltar ao site
          </button>
          <button type="button" className="mm-botao" onClick={aoSair}>
            Sair
          </button>
        </div>
      </div>

      <div className="mm-painel__corpo" ref={corpo}>
        <nav className="mm-abas" role="tablist" aria-label="Seções administrativas">
          {(
            [
              ["musicas", "Músicas"],
              ["agenda", "Agenda"],
              ["inicial", "Página inicial"],
              ["ferramentas", "Ferramentas"],
            ] as [Aba, string][]
          ).map(([k, t]) => (
            <button key={k} type="button" role="tab" aria-selected={aba === k} onClick={() => setAba(k)}>
              {t}
            </button>
          ))}
        </nav>

        <div className="mm-estatisticas" hidden={aba === "inicial"}>
          <div><strong>{estatisticas.ativas}</strong><span>Músicas ativas</span></div>
          <div><strong>{estatisticas.rascunhos}</strong><span>Rascunhos / revisão</span></div>
          <div><strong>{estatisticas.agendas}</strong><span>Agendas publicadas</span></div>
          <div><strong>{estatisticas.videos}</strong><span>Músicas com vídeo</span></div>
        </div>

        {erros ? (
          <div className="mm-painel__erro" role="alert">
            {erros.titulo}
            {erros.itens.length ? (
              <ul>
                {erros.itens.map((x) => (
                  <li key={x}>{x}</li>
                ))}
              </ul>
            ) : null}
          </div>
        ) : null}
        {falha ? (
          <div className="mm-painel__erro" role="alert">
            {falha}{" "}
            <button type="button" className="mm-botao" onClick={() => void carregar()}>
              Tentar novamente
            </button>
          </div>
        ) : !dados ? (
          <p className="mm-carregando">Carregando o acervo…</p>
        ) : null}

        {/* ---------- músicas ---------- */}
        {dados && aba === "musicas" ? (
          m ? (
            <form className="mm-form" onSubmit={salvarMusica}>
              <h3>{m.id ? "Editar música" : "Nova música"}</h3>
              <Campo rotulo="Nome da música *">
                <input required maxLength={LIMITES_MUSICA.titulo} value={m.titulo} onChange={(e) => mudarM({ titulo: e.target.value })} />
              </Campo>
              <Campo rotulo="Parte da Missa *">
                <select required value={m.parte} onChange={(e) => mudarM({ parte: e.target.value })}>
                  <option value="">Selecione a parte</option>
                  {PARTES.map((p) => <option key={p}>{p}</option>)}
                </select>
              </Campo>
              <Campo rotulo="Autor *">
                <input required maxLength={LIMITES_MUSICA.autor} value={m.autor} onChange={(e) => mudarM({ autor: e.target.value })} />
              </Campo>
              <Campo rotulo="Subautor / Coral">
                <input maxLength={LIMITES_MUSICA.subautor} placeholder="Ex.: Coral Litúrgico da Paróquia" value={m.subautor} onChange={(e) => mudarM({ subautor: e.target.value })} />
              </Campo>
              <Campo rotulo="Tempo litúrgico">
                <select value={m.tempo} onChange={(e) => mudarM({ tempo: e.target.value })}>
                  <option value="">Selecione o tempo</option>
                  {TEMPOS.map((t) => <option key={t}>{t}</option>)}
                </select>
              </Campo>
              <Campo rotulo="Link do YouTube">
                <input type="url" placeholder="https://www.youtube.com/watch?v=…" value={m.youtube} onChange={(e) => mudarM({ youtube: e.target.value })} />
              </Campo>
              <Campo rotulo="Status de publicação">
                <select value={m.situacao} onChange={(e) => mudarM({ situacao: e.target.value as Situacao })}>
                  {Object.entries(SITUACOES).map(([k, t]) => <option key={k} value={k}>{t}</option>)}
                </select>
              </Campo>
              <fieldset className="mm-form__inteiro mm-marcas">
                <legend>Classificações adicionais</legend>
                {(
                  [
                    ["parteFixa", "Parte fixa"],
                    ["solenidade", "Solenidade"],
                    ["memoria", "Memória"],
                    ["antifona", "Antífona"],
                  ] as const
                ).map(([k, t]) => (
                  <label key={k}>
                    <input type="checkbox" checked={m[k]} onChange={(e) => mudarM({ [k]: e.target.checked })} /> {t}
                  </label>
                ))}
              </fieldset>
              <Campo rotulo="Descrição opcional" inteiro>
                <textarea rows={3} maxLength={LIMITES_MUSICA.descricao} placeholder="Indicação de uso, tonalidade, contexto…" value={m.descricao} onChange={(e) => mudarM({ descricao: e.target.value })} />
              </Campo>
              <Campo rotulo="Cifra">
                <textarea className="mm-mono" rows={8} maxLength={LIMITES_MUSICA.cifra} value={m.cifra} onChange={(e) => mudarM({ cifra: e.target.value })} />
              </Campo>
              <Campo rotulo="Cifra melódica">
                <textarea className="mm-mono" rows={8} maxLength={LIMITES_MUSICA.cifra} value={m.cifraMelodica} onChange={(e) => mudarM({ cifraMelodica: e.target.value })} />
              </Campo>
              <label className="mm-form__inteiro mm-marca">
                <input type="checkbox" checked={m.mostrarCifra} onChange={(e) => mudarM({ mostrarCifra: e.target.checked })} /> Exibir cifra no catálogo público
              </label>
              <Campo rotulo="Letra da música (opcional se houver vídeo)" inteiro>
                <textarea required={!m.youtube} rows={12} maxLength={LIMITES_MUSICA.letra} placeholder="Digite ou envie a letra completa…" value={m.letra} onChange={(e) => mudarM({ letra: e.target.value })} />
                <span className="mm-ajuda">
                  Também é possível enviar um arquivo de texto:{" "}
                  <input
                    type="file"
                    accept=".txt,text/plain"
                    onChange={async (e) => {
                      const f = e.target.files?.[0];
                      e.target.value = "";
                      if (!f) return;
                      if (f.size > 200_000) return avisar("Arquivo muito grande para uma letra.");
                      mudarM({ letra: (await f.text()).replace(/\r\n/g, "\n").trim() });
                      avisar("Letra carregada do arquivo.");
                    }}
                  />
                </span>
              </Campo>
              <div className="mm-form__inteiro mm-linha mm-form__acoes">
                <button type="button" className="mm-botao" onClick={() => { setMusica(null); setErros(null); }}>
                  Cancelar
                </button>
                <button type="submit" className="ed-botao" disabled={salvando}>
                  {salvando ? "Salvando…" : m.id ? "Atualizar música" : "Salvar música"}
                </button>
              </div>
            </form>
          ) : (
            <>
              <div className="mm-painel__barra">
                <input type="search" aria-label="Procurar música no painel" placeholder="Procurar por nome, autor ou parte…" value={busca} onChange={(e) => setBusca(e.target.value)} />
                <select aria-label="Status" value={situacao} onChange={(e) => setSituacao(e.target.value as "" | Situacao)}>
                  <option value="">Todos os status</option>
                  {Object.entries(SITUACOES).map(([k, t]) => <option key={k} value={k}>{t}</option>)}
                </select>
                <button type="button" className="ed-botao" onClick={() => { setMusica({ ...MUSICA_VAZIA }); setErros(null); rolarParaOTopo(); }}>
                  + Nova música
                </button>
              </div>
              <ul className="mm-painel__lista">
                {listaFiltrada.length ? (
                  listaFiltrada.map((x) => (
                    <li key={x.id}>
                      <div>
                        <strong>{x.titulo}</strong>
                        <small>
                          {x.parte} · <span data-situacao={x.situacao}>{SITUACOES[x.situacao]}</span>
                          {x.atualizada ? ` · atualizada em ${new Date(x.atualizada).toLocaleDateString("pt-BR")}` : ""}
                        </small>
                      </div>
                      <div className="mm-linha">
                        <button type="button" className="mm-botao" onClick={() => { const { atualizada: _, ...resto } = x; void _; setMusica(resto); setErros(null); rolarParaOTopo(); }}>
                          Editar
                        </button>
                        <button type="button" className="mm-botao mm-botao--perigo" onClick={() => excluirMusica(x)} aria-label={`Excluir ${x.titulo}`}>
                          Excluir
                        </button>
                      </div>
                    </li>
                  ))
                ) : (
                  <li className="mm-sub">Nenhuma música encontrada.</li>
                )}
              </ul>
            </>
          )
        ) : null}

        {/* ---------- agenda ---------- */}
        {dados && aba === "agenda" ? (
          a ? (
            <form className="mm-form" onSubmit={salvarAgenda}>
              <h3>{a.anterior ? "Editar agenda" : "Nova agenda"}</h3>
              <Campo rotulo="Data da celebração *">
                <input type="date" required value={a.data} onChange={(e) => mudarA({ data: e.target.value })} />
              </Campo>
              <Campo rotulo="Título da celebração *">
                <input required maxLength={200} placeholder="Ex.: 3º Domingo do Advento" value={a.titulo} onChange={(e) => mudarA({ titulo: e.target.value })} />
              </Campo>
              <Campo rotulo="Momento (se o dia tem mais de uma celebração)">
                <input maxLength={40} list="mm-momentos" placeholder="Ex.: Manhã" value={a.momento} onChange={(e) => mudarA({ momento: e.target.value })} />
                <datalist id="mm-momentos">
                  <option value="Manhã" />
                  <option value="Tarde ou noite" />
                </datalist>
              </Campo>
              <Campo rotulo="Usa a liturgia de outro dia (vigília ou véspera)">
                <input type="date" value={a.liturgiaDe} onChange={(e) => mudarA({ liturgiaDe: e.target.value })} />
              </Campo>
              <Campo rotulo="Tempo litúrgico">
                <select value={a.tempo} onChange={(e) => mudarA({ tempo: e.target.value })}>
                  <option value="">Selecione o tempo</option>
                  {TEMPOS.map((t) => <option key={t}>{t}</option>)}
                </select>
              </Campo>
              <Campo rotulo="Ano / ciclo">
                <input maxLength={60} placeholder="Ex.: Ano A" value={a.ciclo} onChange={(e) => mudarA({ ciclo: e.target.value })} />
              </Campo>
              <Campo rotulo="Descrição" inteiro>
                <textarea rows={2} maxLength={2000} value={a.descricao} onChange={(e) => mudarA({ descricao: e.target.value })} />
              </Campo>
              <Campo rotulo="Leituras (referências)" inteiro>
                <input maxLength={500} placeholder="Ex.: Is 61,1-2a.10-11; Sl; 1Ts 5,16-24; Jo 1,6-8.19-28" value={a.leituras} onChange={(e) => mudarA({ leituras: e.target.value })} />
              </Campo>

              <div className="mm-form__inteiro">
                <p className="mm-ajuda">Escolha músicas já cadastradas para cada momento da celebração. Partes sem música podem ficar em branco.</p>
                {PARTES_DA_AGENDA.map((parte, i) => {
                  const k = chaveDaParte(parte);
                  const opcoes = musicas.filter((x) => x.parte === parte);
                  const marcadas = a.cantos[k] ?? [];
                  return (
                    <details key={k} className="mm-sanfona" open={i === 0 || marcadas.length > 0}>
                      <summary>
                        {parte}
                        <small>
                          {opcoes.length} disponíveis · {marcadas.length} marcadas
                        </small>
                      </summary>
                      <div className="mm-escolhas">
                        {opcoes.length ? (
                          opcoes.map((x) => (
                            <label key={x.id}>
                              <input
                                type="checkbox"
                                checked={marcadas.includes(x.id)}
                                onChange={(e) =>
                                  mudarA({ cantos: { ...a.cantos, [k]: e.target.checked ? [...marcadas, x.id] : marcadas.filter((y) => y !== x.id) } })
                                }
                              />
                              <span>
                                {x.titulo}
                                <small>
                                  {x.autor || "Autor não informado"}
                                  {x.situacao !== "active" ? " · não publicada" : ""}
                                </small>
                              </span>
                            </label>
                          ))
                        ) : (
                          <span className="mm-ajuda">Nenhuma música cadastrada nesta parte.</span>
                        )}
                      </div>
                    </details>
                  );
                })}
              </div>

              <Campo rotulo="Categoria especial (opcional)" inteiro>
                <input
                  maxLength={80}
                  placeholder="Ex.: Bênção das velas, Procissão de Ramos"
                  value={a.especial?.nome ?? ""}
                  onChange={(e) => mudarA({ especial: { nome: e.target.value, cantos: a.especial?.cantos ?? [] } })}
                />
              </Campo>
              {a.especial?.nome ? (
                <details className="mm-sanfona mm-form__inteiro" open>
                  <summary>
                    Músicas da categoria especial <small>{a.especial.cantos.length} marcadas</small>
                  </summary>
                  <div className="mm-escolhas">
                    {musicas.map((x) => (
                      <label key={x.id}>
                        <input
                          type="checkbox"
                          checked={a.especial!.cantos.includes(x.id)}
                          onChange={(e) =>
                            mudarA({
                              especial: { nome: a.especial!.nome, cantos: e.target.checked ? [...a.especial!.cantos, x.id] : a.especial!.cantos.filter((y) => y !== x.id) },
                            })
                          }
                        />
                        <span>
                          {x.titulo}
                          <small>
                            {x.parte} · {x.autor || "Autor não informado"}
                          </small>
                        </span>
                      </label>
                    ))}
                  </div>
                </details>
              ) : null}

              <div className="mm-form__inteiro">
                <span className="mm-form__rotulo">Ordem das partes na página</span>
                <ol className="mm-ordem">
                  {ordem.map((k, i) => (
                    <li key={k}>
                      <span>{nomeDaChave(k)}</span>
                      <span className="mm-linha">
                        <button type="button" className="mm-mini" disabled={i === 0} aria-label={`Subir ${nomeDaChave(k)}`} onClick={() => { const o = [...ordem]; [o[i - 1], o[i]] = [o[i], o[i - 1]]; mudarA({ ordem: o }); }}>
                          ▲
                        </button>
                        <button type="button" className="mm-mini" disabled={i === ordem.length - 1} aria-label={`Descer ${nomeDaChave(k)}`} onClick={() => { const o = [...ordem]; [o[i + 1], o[i]] = [o[i], o[i + 1]]; mudarA({ ordem: o }); }}>
                          ▼
                        </button>
                      </span>
                    </li>
                  ))}
                </ol>
              </div>
              <div className="mm-form__inteiro mm-linha mm-form__acoes">
                <button type="button" className="mm-botao" onClick={() => { setAgenda(null); setErros(null); }}>
                  Cancelar
                </button>
                <button type="submit" className="ed-botao" disabled={salvando}>
                  {salvando ? "Salvando…" : a.anterior ? "Atualizar agenda" : "Publicar agenda"}
                </button>
              </div>
            </form>
          ) : (
            <>
              <div className="mm-painel__barra">
                <span className="mm-sub">Agendas publicadas</span>
                <button type="button" className="ed-botao" onClick={() => { setAgenda(agendaVazia()); setErros(null); rolarParaOTopo(); }}>
                  + Nova agenda
                </button>
              </div>
              <ul className="mm-painel__lista">
                {dados.agenda.length ? (
                  [...dados.agenda].reverse().map((x) => (
                    <li key={x.id}>
                      <div>
                        <strong>{x.titulo || "Celebração litúrgica"}</strong>
                        <small>
                          {dataBR(x.data)}
                          {x.momento ? ` · ${x.momento}` : ""} · {totalDeCantos(x)} cantos selecionados
                        </small>
                      </div>
                      <div className="mm-linha">
                        <button type="button" className="mm-botao" onClick={() => { setAgenda({ ...x, anterior: x.id }); setErros(null); rolarParaOTopo(); }}>
                          Editar
                        </button>
                        <button type="button" className="mm-botao" onClick={() => duplicarAgenda(x)}>
                          Duplicar
                        </button>
                        <button type="button" className="mm-botao mm-botao--perigo" onClick={() => excluirAgenda(x)} aria-label={`Excluir agenda de ${dataBR(x.data)}`}>
                          Excluir
                        </button>
                      </div>
                    </li>
                  ))
                ) : (
                  <li className="mm-sub">Nenhuma agenda publicada.</li>
                )}
              </ul>
            </>
          )
        ) : null}

        {/* ---------- página inicial ---------- */}
        {aba === "inicial" ? <PainelVisitas /> : null}
        {dados && aba === "inicial" ? (
          <PainelPlayer
            key={JSON.stringify(dados.player)}
            inicial={dados.player}
            salvar={async (player) => {
              let ok = false;
              await executar(() => enviar({ acao: "salvarPlayer", player }), "Player da página inicial salvo.", () => (ok = true));
              return ok;
            }}
          />
        ) : null}

        {/* ---------- ferramentas ---------- */}
        {dados && aba === "ferramentas" ? (
          <div className="mm-ferramentas-admin">
            <article>
              <h3>Importar músicas</h3>
              <p>Acrescenta músicas e agendas de um arquivo. Nada do que já existe é alterado, e você vê um resumo antes de confirmar.</p>
              <label className="mm-botao mm-botao--arquivo">
                Escolher arquivo…
                <input type="file" accept="application/json,.json" disabled={salvando} onChange={(e) => { void preverImportacao(e.target.files?.[0]); e.target.value = ""; }} />
              </label>
              {importacao ? (
                <div role="status">
                  <p>
                    <strong>{importacao.nome}</strong>
                  </p>
                  <ul>
                    <li>{importacao.resumo.novas} música(s) nova(s)</li>
                    <li>{importacao.resumo.existentes.length} já existe(m) no acervo e será(ão) reaproveitada(s)</li>
                    <li>
                      {importacao.resumo.agendasNovas.length} agenda(s) nova(s)
                      {importacao.resumo.agendasNovas.length ? `: ${importacao.resumo.agendasNovas.map(dataBR).join(", ")}` : ""}
                    </li>
                    {importacao.resumo.agendasMantidas.length ? (
                      <li>Datas que já têm agenda e ficam como estão: {importacao.resumo.agendasMantidas.map(dataBR).join(", ")}</li>
                    ) : null}
                    {importacao.resumo.problemas.slice(0, 15).map((x, i) => (
                      <li key={i}>Não entra: {x}</li>
                    ))}
                    {importacao.resumo.problemas.length > 15 ? <li>E mais {importacao.resumo.problemas.length - 15} com problema.</li> : null}
                  </ul>
                  {importacao.resumo.novas + importacao.resumo.agendasNovas.length ? (
                    <>
                      <p>
                        <label>
                          <input type="checkbox" checked={comoRascunho} onChange={(e) => setComoRascunho(e.target.checked)} /> Importar as músicas como
                          rascunho (só aparecem no site depois de ativadas)
                        </label>
                      </p>
                      <button type="button" className="mm-botao" disabled={salvando} onClick={confirmarImportacao}>
                        {salvando ? "Importando…" : "Confirmar importação"}
                      </button>
                    </>
                  ) : (
                    <p>Não há nada novo para importar.</p>
                  )}
                </div>
              ) : null}
            </article>
            <article>
              <h3>Backup do conteúdo</h3>
              <p>Exporte músicas e agendas em um arquivo JSON (o mesmo formato do painel do Blogger).</p>
              <button type="button" className="mm-botao" onClick={exportar}>
                Exportar backup
              </button>
            </article>
            <article>
              <h3>Restaurar backup</h3>
              <p>Envie um arquivo JSON exportado por este painel. Isto substitui os dados atuais.</p>
              <label className="mm-botao mm-botao--arquivo">
                Escolher arquivo…
                <input type="file" accept="application/json,.json" onChange={(e) => { void restaurarDe(e.target.files?.[0]); e.target.value = ""; }} />
              </label>
            </article>
            <article>
              <h3>Conteúdo incompleto</h3>
              <p>{verificacao === null ? "Verifique se há músicas sem autor, sem parte ou sem letra e vídeo." : verificacao.length ? `${verificacao.length} música(s) precisam de revisão.` : "Nenhuma pendência encontrada."}</p>
              <button type="button" className="mm-botao" onClick={verificar}>
                Verificar agora
              </button>
              {verificacao?.length ? (
                <ul>
                  {verificacao.slice(0, 15).map((x) => (
                    <li key={x}>{x}</li>
                  ))}
                </ul>
              ) : null}
            </article>
          </div>
        ) : null}
      </div>
    </dialog>
  );
}

function Campo({ rotulo, inteiro, children }: { rotulo: string; inteiro?: boolean; children: React.ReactNode }) {
  return (
    <label className={inteiro ? "mm-campo mm-form__inteiro" : "mm-campo"}>
      <span className="mm-form__rotulo">{rotulo}</span>
      {children}
    </label>
  );
}
