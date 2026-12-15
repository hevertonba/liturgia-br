"use client";

import { Fragment, useCallback, useEffect, useId, useMemo, useRef, useState, type FormEvent, type ReactNode } from "react";
import { useArmazenado } from "@/lib/armazenamento";
import { semAcento } from "@/lib/texto";
import { AT, LIVROS, lerReferencia } from "./livros";

// Leitor da Bíblia Ave Maria. O texto vem do mesmo arquivo que a página do Blogger usava
// (biblia-scraper, no GitHub Pages do Liturgia.br), baixado pelo navegador uma vez e guardado
// em cache. O script antigo (60 funções e HTML montado em texto) virou estado React.
const FONTE = "https://hevertonba.github.io/biblia-scraper/bibliaAveMaria.json";
const LIMITE = 300;

type Versiculo = { n: number; texto: string };
type Capitulo = { n: number; versiculos: Versiculo[] };
type Livro = { nome: string; sigla: string; capitulos: Capitulo[] };
type Bruto = { antigoTestamento: BrutoLivro[]; novoTestamento: BrutoLivro[] };
type BrutoLivro = { nome: string; capitulos: { capitulo: number; versiculos: { versiculo: number; texto: string }[] }[] };

type Posicao = { livro: number; capitulo: number };
type Destaque = { inicio: number; fim: number } | null;
type Resultado = { livro: number; capitulo: number; n: number; texto: string };

function normalizar(bruto: Bruto): Livro[] {
  const lista = [...bruto.antigoTestamento, ...bruto.novoTestamento];
  return lista.map((b, i) => ({
    nome: LIVROS[i]?.nome ?? b.nome,
    sigla: LIVROS[i]?.sigla ?? b.nome,
    capitulos: b.capitulos.map((c) => ({ n: c.capitulo, versiculos: c.versiculos.map((v) => ({ n: v.versiculo, texto: v.texto })) })),
  }));
}

const chaveV = (p: Posicao, n: number) => `${LIVROS[p.livro].sigla}:${p.capitulo}:${n}`;
const chaveC = (p: Posicao) => `${LIVROS[p.livro].sigla}:${p.capitulo}`;
function deChave(k: string): (Posicao & { n?: number }) | null {
  const [sigla, cap, v] = k.split(":");
  const livro = LIVROS.findIndex((l) => l.sigla === sigla);
  if (livro < 0) return null;
  return { livro, capitulo: Number(cap), n: v ? Number(v) : undefined };
}
const endereco = (p: Posicao, v?: number | null) => {
  const q = new URLSearchParams({ livro: LIVROS[p.livro].sigla, capitulo: String(p.capitulo) });
  if (v) q.set("versiculo", String(v));
  return `${location.pathname}?${q}`;
};

function realcar(original: string, termo: string): ReactNode {
  const texto = original.normalize("NFC");
  if (!termo) return texto;
  const alvo = semAcento(termo);
  const base = semAcento(texto); // mesmo comprimento: os acentos combinantes são removidos depois da NFD
  if (base.length !== texto.length) return texto;
  const partes: ReactNode[] = [];
  let pos = 0;
  for (let i = base.indexOf(alvo); i >= 0; i = base.indexOf(alvo, i + alvo.length)) {
    partes.push(texto.slice(pos, i), <mark key={i}>{texto.slice(i, i + alvo.length)}</mark>);
    pos = i + alvo.length;
  }
  partes.push(texto.slice(pos));
  return partes;
}

type Leitor = { fonte: number; largura: number; linha: number };
type Favoritos = { versiculos: string[]; capitulos: string[] };

export function Biblia() {
  const [livros, setLivros] = useState<Livro[] | null>(null);
  const [erro, setErro] = useState(false);
  const [pos, setPos] = useState<Posicao>({ livro: 0, capitulo: 1 });
  const [destaque, setDestaque] = useState<Destaque>(null);
  const [busca, setBusca] = useState("");
  const [modo, setModo] = useState<"auto" | "referencia" | "palavra">("auto");
  const [resultados, setResultados] = useState<{ termo: string; itens: Resultado[]; total: number } | null>(null);
  const [aviso, setAviso] = useState<string | null>(null);
  const [foco, setFoco] = useState(false);
  const [falando, setFalando] = useState<number | null>(null);
  const [leitor, setLeitor] = useArmazenado<Leitor>("liturgia:biblia:leitor", { fonte: 19, largura: 820, linha: 1.9 });
  const [favoritos, setFavoritos] = useArmazenado<Favoritos>("liturgia:biblia:favoritos", { versiculos: [], capitulos: [] });
  const [ultima, setUltima] = useArmazenado<Posicao | null>("liturgia:biblia:ultima", null);
  const ajustes = useRef<HTMLDialogElement>(null);
  const campoBusca = useRef<HTMLInputElement>(null);
  const texto = useRef<HTMLDivElement>(null);
  const falar = useRef({ ativo: false, fila: [] as Versiculo[], i: 0 });
  const ids = useId();
  const timerAviso = useRef<ReturnType<typeof setTimeout>>(undefined);

  const avisar = useCallback((m: string) => {
    setAviso(m);
    clearTimeout(timerAviso.current);
    timerAviso.current = setTimeout(() => setAviso(null), 2600);
  }, []);

  const pararFala = useCallback(() => {
    falar.current.ativo = false;
    if (typeof speechSynthesis !== "undefined") speechSynthesis.cancel();
    setFalando(null);
  }, []);

  const abrir = useCallback(
    (p: Posicao, d: Destaque = null) => {
      pararFala();
      setPos(p);
      setDestaque(d);
      setResultados(null);
      setUltima(p);
      history.replaceState(null, "", endereco(p, d?.inicio));
      if (!d) requestAnimationFrame(() => texto.current?.scrollIntoView({ block: "start", behavior: "smooth" }));
    },
    [pararFala, setUltima],
  );

  // Carrega a Bíblia e abre a referência do endereço (?livro=Jo&capitulo=3&versiculo=16),
  // a última leitura ou Gênesis 1.
  useEffect(() => {
    const controle = new AbortController();
    fetch(FONTE, { signal: controle.signal })
      .then((r) => (r.ok ? (r.json() as Promise<Bruto>) : Promise.reject(new Error(String(r.status)))))
      .then((bruto) => {
        const lista = normalizar(bruto);
        setLivros(lista);
        const q = new URLSearchParams(location.search);
        const ref = q.get("livro") && q.get("capitulo") ? lerReferencia(`${q.get("livro")} ${q.get("capitulo")}${q.get("versiculo") ? "," + q.get("versiculo") : ""}`) : null;
        if (ref && lista[ref.livro]?.capitulos.some((c) => c.n === ref.capitulo)) {
          setPos({ livro: ref.livro, capitulo: ref.capitulo });
          setDestaque(ref.inicio ? { inicio: ref.inicio, fim: ref.fim ?? ref.inicio } : null);
          return;
        }
        let salvo: Posicao | null = null;
        try {
          salvo = JSON.parse(localStorage.getItem("liturgia:biblia:ultima") ?? "null");
        } catch {}
        if (salvo && lista[salvo.livro]?.capitulos.some((c) => c.n === salvo!.capitulo)) setPos(salvo);
      })
      .catch(() => {
        if (!controle.signal.aborted) setErro(true);
      });
    return () => controle.abort();
  }, []);

  // Leva ao versículo destacado.
  useEffect(() => {
    if (!livros || !destaque) return;
    document.getElementById(`v${destaque.inicio}`)?.scrollIntoView({ block: "center", behavior: "smooth" });
  }, [livros, destaque, pos]);

  useEffect(() => () => pararFala(), [pararFala]);

  const livro = livros?.[pos.livro];
  const capIdx = livro ? livro.capitulos.findIndex((c) => c.n === pos.capitulo) : -1;
  const capitulo = livro?.capitulos[capIdx];

  const anterior = useCallback(() => {
    if (!livros || !livro) return;
    if (capIdx > 0) abrir({ livro: pos.livro, capitulo: livro.capitulos[capIdx - 1].n });
    else if (pos.livro > 0) {
      const l = livros[pos.livro - 1];
      abrir({ livro: pos.livro - 1, capitulo: l.capitulos[l.capitulos.length - 1].n });
    }
  }, [livros, livro, capIdx, pos.livro, abrir]);
  const proximo = useCallback(() => {
    if (!livros || !livro) return;
    if (capIdx < livro.capitulos.length - 1) abrir({ livro: pos.livro, capitulo: livro.capitulos[capIdx + 1].n });
    else if (pos.livro < livros.length - 1) abrir({ livro: pos.livro + 1, capitulo: livros[pos.livro + 1].capitulos[0].n });
  }, [livros, livro, capIdx, pos.livro, abrir]);

  // Atalhos do original: Ctrl+K busca; Alt+← / Alt+→ capítulos.
  useEffect(() => {
    function tecla(e: KeyboardEvent) {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        campoBusca.current?.focus();
      } else if (e.altKey && e.key === "ArrowLeft") {
        e.preventDefault();
        anterior();
      } else if (e.altKey && e.key === "ArrowRight") {
        e.preventDefault();
        proximo();
      }
    }
    window.addEventListener("keydown", tecla);
    return () => window.removeEventListener("keydown", tecla);
  }, [anterior, proximo]);

  const indicePalavras = useMemo(() => {
    if (!livros) return null;
    const lista: (Resultado & { base: string })[] = [];
    livros.forEach((l, li) => l.capitulos.forEach((c) => c.versiculos.forEach((v) => lista.push({ livro: li, capitulo: c.n, n: v.n, texto: v.texto, base: semAcento(v.texto) }))));
    return lista;
  }, [livros]);

  function pesquisar(e?: FormEvent) {
    e?.preventDefault();
    const termo = busca.trim();
    if (!termo || !livros || !indicePalavras) return avisar("Digite algo para pesquisar.");
    if (modo !== "palavra") {
      const ref = lerReferencia(termo);
      if (ref) {
        if (!livros[ref.livro].capitulos.some((c) => c.n === ref.capitulo)) return avisar("Capítulo não encontrado.");
        return abrir({ livro: ref.livro, capitulo: ref.capitulo }, ref.inicio ? { inicio: ref.inicio, fim: ref.fim ?? ref.inicio } : null);
      }
      if (modo === "referencia") return avisar("Referência não reconhecida. Ex.: Jo 3,16 ou 1Cor 13.");
    }
    if (termo.length < 3) return avisar("Use ao menos três letras para buscar uma palavra.");
    const alvo = semAcento(termo);
    const achados = indicePalavras.filter((v) => v.base.includes(alvo));
    setResultados({ termo, itens: achados.slice(0, LIMITE), total: achados.length });
    requestAnimationFrame(() => texto.current?.scrollIntoView({ block: "start", behavior: "smooth" }));
  }

  function aoAcaso() {
    if (!livros) return;
    const li = Math.floor(Math.random() * livros.length);
    const c = livros[li].capitulos[Math.floor(Math.random() * livros[li].capitulos.length)];
    const v = c.versiculos[Math.floor(Math.random() * c.versiculos.length)];
    abrir({ livro: li, capitulo: c.n }, { inicio: v.n, fim: v.n });
    avisar(`${livros[li].nome} ${c.n},${v.n}`);
  }

  async function copiar(texto: string, mensagem: string) {
    try {
      await navigator.clipboard.writeText(texto);
      avisar(mensagem);
    } catch {
      avisar("Não foi possível copiar.");
    }
  }
  async function compartilhar(titulo: string, conteudo: string, url: string) {
    if (navigator.share) {
      try {
        await navigator.share({ title: titulo, text: conteudo, url });
      } catch {}
    } else copiar(`${conteudo}\n${url}`, "Link copiado.");
  }

  const alternar = (lista: "versiculos" | "capitulos", k: string) =>
    setFavoritos((f) => {
      const atual = f[lista] ?? [];
      return { ...f, [lista]: atual.includes(k) ? atual.filter((x) => x !== k) : [...atual, k] };
    });

  // Leitura em voz alta, versículo a versículo (Web Speech API, voz do próprio aparelho).
  const temVoz = typeof window !== "undefined" && "speechSynthesis" in window;
  function falarProximo() {
    const f = falar.current;
    if (!f.ativo) return;
    if (f.i >= f.fila.length) {
      pararFala();
      avisar("Leitura em voz alta concluída.");
      return;
    }
    const v = f.fila[f.i++];
    setFalando(v.n);
    document.getElementById(`v${v.n}`)?.scrollIntoView({ block: "center", behavior: "smooth" });
    const u = new SpeechSynthesisUtterance(v.texto);
    u.lang = "pt-BR";
    u.onend = falarProximo;
    u.onerror = (ev) => {
      if (ev.error !== "interrupted" && ev.error !== "canceled") {
        pararFala();
        avisar("A voz do navegador não conseguiu continuar.");
      }
    };
    speechSynthesis.speak(u);
  }
  function alternarFala() {
    if (!temVoz) return avisar("Este navegador não oferece leitura em voz alta.");
    if (falar.current.ativo) return pararFala();
    if (!capitulo) return;
    const inicio = destaque ? capitulo.versiculos.findIndex((v) => v.n === destaque.inicio) : 0;
    falar.current = { ativo: true, fila: capitulo.versiculos, i: Math.max(0, inicio) };
    falarProximo();
  }

  const favCap = livro ? favoritos.capitulos?.includes(chaveC(pos)) : false;
  const estilo = { "--leitor-fonte": `${leitor.fonte}px`, "--leitor-largura": `${leitor.largura}px`, "--leitor-linha": leitor.linha } as React.CSSProperties;

  if (erro)
    return (
      <div className="bb-estado" role="alert">
        <p>
          <strong>Não foi possível carregar a Bíblia.</strong>
        </p>
        <p>Verifique sua conexão e recarregue a página.</p>
      </div>
    );

  return (
    <div className={foco ? "bb bb--foco" : "bb"} style={estilo}>
      <div className="bb-ferramentas">
        <form className="bb-busca" role="search" onSubmit={pesquisar}>
          <div className="bb-busca__modos" role="radiogroup" aria-label="Tipo de pesquisa">
            {(
              [
                ["auto", "Pesquisa"],
                ["referencia", "Referência"],
                ["palavra", "Palavra-chave"],
              ] as const
            ).map(([m, r]) => (
              <button key={m} type="button" role="radio" aria-checked={modo === m} onClick={() => setModo(m)}>
                {r}
              </button>
            ))}
          </div>
          <div className="bb-busca__linha">
            <label htmlFor={`${ids}-busca`} className="sr-only">
              Pesquisar na Bíblia
            </label>
            <input
              ref={campoBusca}
              id={`${ids}-busca`}
              type="search"
              value={busca}
              onChange={(e) => setBusca(e.target.value)}
              placeholder={modo === "palavra" ? "Palavra ou expressão…" : "Ex.: Jo 3,16 ou uma palavra…"}
              autoComplete="off"
              disabled={!livros}
            />
            <button type="submit" className="ed-botao" disabled={!livros}>
              <i className="fas fa-magnifying-glass" aria-hidden="true" /> <span className="bb-busca__rotulo">Pesquisar</span>
            </button>
          </div>
        </form>

        <div className="bb-navegacao">
          <label htmlFor={`${ids}-livro`} className="sr-only">
            Livro
          </label>
          <select id={`${ids}-livro`} value={pos.livro} disabled={!livros} onChange={(e) => abrir({ livro: Number(e.target.value), capitulo: livros?.[Number(e.target.value)].capitulos[0].n ?? 1 })}>
            {LIVROS.map((l, i) => (
              <Fragment key={l.sigla}>
                {i === 0 ? <option disabled>— Antigo Testamento —</option> : i === AT ? <option disabled>— Novo Testamento —</option> : null}
                <option value={i}>{l.nome}</option>
              </Fragment>
            ))}
          </select>
          <label htmlFor={`${ids}-cap`} className="sr-only">
            Capítulo
          </label>
          <select id={`${ids}-cap`} value={pos.capitulo} disabled={!livro} onChange={(e) => abrir({ livro: pos.livro, capitulo: Number(e.target.value) })}>
            {(livro?.capitulos ?? [{ n: 1 }]).map((c) => (
              <option key={c.n} value={c.n}>
                Capítulo {c.n}
              </option>
            ))}
          </select>
          <label htmlFor={`${ids}-ver`} className="sr-only">
            Versículo
          </label>
          <select
            id={`${ids}-ver`}
            value={destaque?.inicio ?? ""}
            disabled={!capitulo}
            onChange={(e) => {
              const n = Number(e.target.value);
              if (n) abrir(pos, { inicio: n, fim: n });
            }}
          >
            <option value="">Versículo</option>
            {capitulo?.versiculos.map((v) => (
              <option key={v.n} value={v.n}>
                {v.n}
              </option>
            ))}
          </select>
          <button type="button" className="bb-icone" onClick={aoAcaso} disabled={!livros} title="Versículo ao acaso" aria-label="Versículo ao acaso">
            <i className="fas fa-shuffle" aria-hidden="true" />
          </button>
          <button type="button" className="bb-icone" onClick={() => setFoco((f) => !f)} aria-pressed={foco} title="Modo foco" aria-label="Modo foco">
            <i className="fas fa-expand" aria-hidden="true" />
          </button>
          <button type="button" className="bb-icone" onClick={() => ajustes.current?.showModal()} title="Ajustes de leitura" aria-label="Ajustes de leitura">
            <i className="fas fa-sliders" aria-hidden="true" />
          </button>
        </div>
      </div>

      <section className="bb-leitor" ref={texto} aria-labelledby="bb-titulo" aria-busy={!livros}>
        {!livros ? (
          <div className="bb-estado">
            <p>
              <strong>Carregando a Bíblia…</strong>
            </p>
            <p>Na primeira visita o texto completo é baixado; depois ele fica guardado no navegador.</p>
          </div>
        ) : resultados ? (
          <div className="bb-resultados">
            <div className="bb-resultados__topo">
              <div>
                <h2 id="bb-titulo">Resultados</h2>
                <p>Pesquisa por “{resultados.termo}”</p>
              </div>
              <p className="bb-resultados__total">
                {resultados.total} resultado{resultados.total === 1 ? "" : "s"}
              </p>
            </div>
            {resultados.total > LIMITE ? <p className="bb-resultados__aviso">Mostrando os {LIMITE} primeiros. Refine a pesquisa para ver outros.</p> : null}
            {resultados.itens.length ? (
              <ol>
                {resultados.itens.map((r) => (
                  <li key={`${r.livro}-${r.capitulo}-${r.n}`}>
                    <button type="button" onClick={() => abrir({ livro: r.livro, capitulo: r.capitulo }, { inicio: r.n, fim: r.n })}>
                      <span className="bb-resultados__ref">
                        {livros[r.livro].nome} {r.capitulo},{r.n}
                      </span>
                      <span>{realcar(r.texto, resultados.termo)}</span>
                    </button>
                  </li>
                ))}
              </ol>
            ) : (
              <p className="bb-estado">Nenhum versículo encontrado.</p>
            )}
            <button type="button" className="ed-botao ed-botao--secundario" onClick={() => setResultados(null)}>
              ← Voltar ao capítulo
            </button>
          </div>
        ) : livro && capitulo ? (
          <>
            <div className="bb-leitor__barra">
              <p>
                {livro.nome} {capitulo.n}
              </p>
              <div className="bb-leitor__acoes">
                <button type="button" onClick={() => setLeitor({ ...leitor, fonte: Math.max(14, leitor.fonte - 1) })} aria-label="Diminuir a letra">
                  A−
                </button>
                <button type="button" onClick={() => setLeitor({ ...leitor, fonte: Math.min(30, leitor.fonte + 1) })} aria-label="Aumentar a letra">
                  A+
                </button>
                <button type="button" onClick={alternarFala} aria-pressed={falando !== null} aria-label={falando !== null ? "Parar a leitura em voz alta" : "Ouvir o capítulo"}>
                  <i className={`fas ${falando !== null ? "fa-stop" : "fa-volume-high"}`} aria-hidden="true" />
                </button>
                <button type="button" onClick={() => alternar("capitulos", chaveC(pos))} aria-pressed={favCap} aria-label={favCap ? "Tirar o capítulo dos favoritos" : "Favoritar o capítulo"}>
                  <i className={`${favCap ? "fas" : "far"} fa-bookmark`} aria-hidden="true" />
                </button>
                <button type="button" onClick={() => compartilhar(`${livro.nome} ${capitulo.n}`, `${livro.nome} ${capitulo.n} · Bíblia Ave Maria`, location.origin + endereco(pos))} aria-label="Compartilhar o capítulo">
                  <i className="fas fa-share-nodes" aria-hidden="true" />
                </button>
              </div>
            </div>
            <header className="bb-capitulo">
              <p className="bb-capitulo__livro">{livro.nome}</p>
              <h2 id="bb-titulo">Capítulo {capitulo.n}</h2>
              <p className="bb-capitulo__traducao">Bíblia Ave Maria</p>
            </header>
            <div className="bb-versiculos">
              {capitulo.versiculos.map((v) => {
                const k = chaveV(pos, v.n);
                const fav = favoritos.versiculos?.includes(k);
                const ref = `${livro.nome} ${capitulo.n},${v.n}`;
                const classes = ["bb-v", destaque && v.n >= destaque.inicio && v.n <= destaque.fim ? "is-destaque" : "", fav ? "is-favorito" : "", falando === v.n ? "is-falando" : ""].filter(Boolean).join(" ");
                return (
                  <p key={v.n} id={`v${v.n}`} className={classes}>
                    <sup className="bb-v__n">{v.n}</sup> {v.texto}
                    <span className="bb-v__acoes">
                      <button type="button" onClick={() => copiar(`“${v.texto}” (${ref})`, "Versículo copiado.")} aria-label={`Copiar ${ref}`}>
                        <i className="far fa-copy" aria-hidden="true" />
                      </button>
                      <button type="button" onClick={() => alternar("versiculos", k)} aria-pressed={fav} aria-label={fav ? `Tirar ${ref} dos favoritos` : `Favoritar ${ref}`}>
                        <i className={`${fav ? "fas" : "far"} fa-heart`} aria-hidden="true" />
                      </button>
                      <button type="button" onClick={() => compartilhar(ref, `“${v.texto}” (${ref})`, location.origin + endereco(pos, v.n))} aria-label={`Compartilhar ${ref}`}>
                        <i className="fas fa-share-nodes" aria-hidden="true" />
                      </button>
                    </span>
                  </p>
                );
              })}
            </div>
            <nav className="bb-paginas" aria-label="Capítulos">
              <button type="button" className="ed-botao ed-botao--secundario" onClick={anterior} disabled={pos.livro === 0 && capIdx === 0}>
                ← Anterior
              </button>
              <button type="button" className="ed-botao" onClick={proximo} disabled={pos.livro === livros.length - 1 && capIdx === livro.capitulos.length - 1}>
                Próximo →
              </button>
            </nav>
          </>
        ) : null}
      </section>

      {livros ? (
        <div className="bb-painel">
          <section aria-labelledby={`${ids}-continuar`}>
            <h2 id={`${ids}-continuar`}>Continuar lendo</h2>
            {ultima && livros[ultima.livro] ? (
              <button type="button" className="bb-painel__item" onClick={() => abrir(ultima)}>
                <i className="fas fa-book-open" aria-hidden="true" /> {livros[ultima.livro].nome} {ultima.capitulo}
              </button>
            ) : (
              <p>Nenhuma leitura recente.</p>
            )}
          </section>
          <section aria-labelledby={`${ids}-favoritos`}>
            <h2 id={`${ids}-favoritos`}>Favoritos</h2>
            {(favoritos.capitulos?.length ?? 0) + (favoritos.versiculos?.length ?? 0) ? (
              <ul>
                {[...(favoritos.capitulos ?? []), ...(favoritos.versiculos ?? [])].map((k) => {
                  const f = deChave(k);
                  if (!f || !livros[f.livro]) return null;
                  const cap = livros[f.livro].capitulos.find((c) => c.n === f.capitulo);
                  const v = f.n ? cap?.versiculos.find((x) => x.n === f.n) : null;
                  return (
                    <li key={k}>
                      <button type="button" className="bb-painel__item" onClick={() => abrir({ livro: f.livro, capitulo: f.capitulo }, f.n ? { inicio: f.n, fim: f.n } : null)}>
                        <i className={`fas ${f.n ? "fa-heart" : "fa-bookmark"}`} aria-hidden="true" />
                        <span>
                          <strong>
                            {livros[f.livro].nome} {f.capitulo}
                            {f.n ? `,${f.n}` : ""}
                          </strong>
                          {v ? <small>{v.texto.length > 90 ? v.texto.slice(0, 90) + "…" : v.texto}</small> : null}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <p>Nenhum favorito salvo. Use o coração ao lado de um versículo ou o marcador do capítulo.</p>
            )}
          </section>
        </div>
      ) : null}

      <nav className="bb-celular" aria-label="Controles rápidos de leitura">
        <button type="button" onClick={anterior} disabled={!livros}>
          ‹ Anterior
        </button>
        <button type="button" onClick={alternarFala} disabled={!livros}>
          {falando !== null ? "■ Parar" : "▶ Ouvir"}
        </button>
        <button type="button" onClick={proximo} disabled={!livros}>
          Próximo ›
        </button>
      </nav>

      <dialog ref={ajustes} className="bb-ajustes" aria-labelledby={`${ids}-ajustes`} onClick={(e) => e.target === e.currentTarget && ajustes.current?.close()}>
        <h2 id={`${ids}-ajustes`}>Ajustes de leitura</h2>
        <label>
          Tamanho da letra <output>{leitor.fonte}px</output>
          <input type="range" min={14} max={30} value={leitor.fonte} onChange={(e) => setLeitor({ ...leitor, fonte: Number(e.target.value) })} />
        </label>
        <label>
          Largura do texto <output>{leitor.largura === 820 ? "Normal" : `${leitor.largura}px`}</output>
          <input type="range" min={560} max={1100} step={20} value={leitor.largura} onChange={(e) => setLeitor({ ...leitor, largura: Number(e.target.value) })} />
        </label>
        <label>
          Espaço entre linhas <output>{leitor.linha.toFixed(1)}</output>
          <input type="range" min={1.4} max={2.6} step={0.1} value={leitor.linha} onChange={(e) => setLeitor({ ...leitor, linha: Number(e.target.value) })} />
        </label>
        <div className="bb-ajustes__acoes">
          <button type="button" className="ed-botao ed-botao--secundario" onClick={() => setLeitor({ fonte: 19, largura: 820, linha: 1.9 })}>
            Restaurar
          </button>
          <button type="button" className="ed-botao" onClick={() => ajustes.current?.close()}>
            Fechar
          </button>
        </div>
      </dialog>

      <p className="bb-aviso" role="status" aria-live="polite" data-visivel={aviso ? "" : undefined}>
        {aviso}
      </p>
    </div>
  );
}
