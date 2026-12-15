"use client";

import Link from "next/link";
import { Fragment, useEffect, useId, useRef, useState, useSyncExternalStore } from "react";
import { semAcento } from "@/lib/texto";

// Busca única: consulta /api/busca (orações, cantos, santos, Bíblia e páginas), sem acentos e por voz.
// A consulta fica no endereço (?q=), então dá para compartilhar uma busca.

type Resultado = { titulo: string; resumo: string; href: string };
type Versiculo = { ref: string; texto: string; href: string };
type Resposta = {
  q: string;
  paginas: Resultado[];
  oracoes: Resultado[];
  cantos: Resultado[];
  santos: Resultado[];
  biblia: { referencia: Resultado | null; versiculos: Versiculo[]; total: number; indisponivel?: boolean };
};
type Grupo = "tudo" | "oracoes" | "cantos" | "santos" | "biblia" | "paginas";
const GRUPOS: [Grupo, string, string][] = [
  ["tudo", "Tudo", "fa-magnifying-glass"],
  ["oracoes", "Orações", "fa-hands-praying"],
  ["cantos", "Cantos", "fa-music"],
  ["santos", "Santos", "fa-cross"],
  ["biblia", "Bíblia", "fa-book-bible"],
  ["paginas", "Páginas", "fa-book-open"],
];
const SUGESTOES = ["Salve Rainha", "Jo 3,16", "São José", "Santo Antônio", "Glória", "misericórdia"];

const nada = () => () => {};
const qInicial = () => new URLSearchParams(location.search).get("q") ?? "";
const temVoz = () => "SpeechRecognition" in window || "webkitSpeechRecognition" in window;

/** Marca os termos buscados no texto (sem diferenciar acentos). */
function Destaque({ texto, termos }: { texto: string; termos: string[] }) {
  if (!termos.length) return <>{texto}</>;
  const norm = semAcento(texto);
  const marcas: [number, number][] = [];
  for (const t of termos) {
    let i = norm.indexOf(t);
    while (i >= 0 && marcas.length < 40) {
      marcas.push([i, i + t.length]);
      i = norm.indexOf(t, i + t.length);
    }
  }
  if (!marcas.length) return <>{texto}</>;
  marcas.sort((a, b) => a[0] - b[0]);
  const partes: React.ReactNode[] = [];
  let pos = 0;
  for (const [a, b] of marcas) {
    if (a < pos) continue;
    partes.push(<Fragment key={`t${a}`}>{texto.slice(pos, a)}</Fragment>, <mark key={`m${a}`}>{texto.slice(a, b)}</mark>);
    pos = b;
  }
  partes.push(<Fragment key="fim">{texto.slice(pos)}</Fragment>);
  return <>{partes}</>;
}

export function BuscaDoSite() {
  const ids = useId();
  const doEndereco = useSyncExternalStore(nada, qInicial, () => "");
  const [digitado, setDigitado] = useState<string | null>(null);
  const q = digitado ?? doEndereco;
  const [grupo, setGrupo] = useState<Grupo>("tudo");
  const [resposta, setResposta] = useState<Resposta | null>(null);
  const [carregando, setCarregando] = useState(false);
  const [falhou, setFalhou] = useState(false);
  const campo = useRef<HTMLInputElement>(null);

  // Consulta com espera curta enquanto a pessoa digita; mantém ?q= no endereço.
  useEffect(() => {
    const termo = q.trim();
    if (digitado !== null) {
      // Só reescreve o endereço depois que a pessoa digita (na carga, ?q= é a fonte).
      const url = new URL(location.href);
      if (termo) url.searchParams.set("q", termo);
      else url.searchParams.delete("q");
      history.replaceState(history.state, "", url);
    }
    if (termo.length < 2) return;
    const controle = new AbortController();
    const t = setTimeout(() => {
      setCarregando(true);
      fetch(`/api/busca?q=${encodeURIComponent(termo)}`, { signal: controle.signal })
        .then((r) => (r.ok ? (r.json() as Promise<Resposta>) : Promise.reject(new Error(String(r.status)))))
        .then((j) => {
          setResposta(j);
          setFalhou(false);
        })
        .catch(() => !controle.signal.aborted && setFalhou(true))
        .finally(() => !controle.signal.aborted && setCarregando(false));
    }, 250);
    return () => {
      clearTimeout(t);
      controle.abort();
    };
  }, [q, digitado]);

  /* voz */
  const vozDisponivel = useSyncExternalStore(nada, temVoz, () => false);
  const [ouvindo, setOuvindo] = useState(false);
  function ouvir() {
    const w = window as unknown as Record<string, new () => {
      lang: string; interimResults: boolean; start(): void;
      onresult: (e: { results: { 0: { 0: { transcript: string } } } }) => void; onend: () => void; onerror: () => void;
    }>;
    const Rec = w.SpeechRecognition ?? w.webkitSpeechRecognition;
    if (!Rec) return;
    const r = new Rec();
    r.lang = "pt-BR";
    r.interimResults = false;
    r.onresult = (e) => setDigitado(e.results[0][0].transcript.replace(/[.?!]$/, ""));
    r.onend = r.onerror = () => setOuvindo(false);
    setOuvindo(true);
    try {
      r.start();
    } catch {
      setOuvindo(false);
    }
  }

  const termos = semAcento(q.trim()).split(/\s+/).filter((t) => t.length > 1);
  const atual = resposta;
  const contagem = atual
    ? {
        oracoes: atual.oracoes.length,
        cantos: atual.cantos.length,
        santos: atual.santos.length,
        biblia: atual.biblia.versiculos.length + (atual.biblia.referencia ? 1 : 0),
        paginas: atual.paginas.length,
      }
    : null;
  const total = contagem ? Object.values(contagem).reduce((a, b) => a + b, 0) : 0;
  const mostra = (g: Grupo) => grupo === "tudo" || grupo === g;
  const curta = q.trim().length < 2;

  const lista = (titulo: string, g: Grupo, itens: Resultado[], icone: string) =>
    mostra(g) && itens.length ? (
      <section className="bs-grupo" aria-labelledby={`${ids}-${g}`}>
        <h2 id={`${ids}-${g}`}>
          <i className={`fas ${icone}`} aria-hidden="true" /> {titulo}
        </h2>
        <ul>
          {itens.map((r) => (
            <li key={r.href + r.titulo}>
              <Link href={r.href}>
                <strong>
                  <Destaque texto={r.titulo} termos={termos} />
                </strong>
                <span>{r.resumo}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    ) : null;

  const secaoBiblia = atual ? (
    mostra("biblia") && (atual.biblia.referencia || atual.biblia.versiculos.length) ? (
      <section className="bs-grupo" aria-labelledby={`${ids}-biblia`}>
        <h2 id={`${ids}-biblia`}>
          <i className="fas fa-book-bible" aria-hidden="true" /> Bíblia
          {atual.biblia.total > atual.biblia.versiculos.length ? <small> · mostrando {atual.biblia.versiculos.length} de {atual.biblia.total}</small> : null}
        </h2>
        <ul>
          {atual.biblia.referencia ? (
            <li className="bs-destaque">
              <Link href={atual.biblia.referencia.href}>
                <strong>{atual.biblia.referencia.titulo}</strong>
                <span>{atual.biblia.referencia.resumo}</span>
              </Link>
            </li>
          ) : null}
          {atual.biblia.versiculos.map((v) => (
            <li key={v.href}>
              <Link href={v.href}>
                <strong>{v.ref}</strong>
                <span className="bs-versiculo">
                  <Destaque texto={v.texto} termos={termos} />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    ) : null
  ) : null;

  return (
    <div className="bs">
      <form
        className="bs-campo"
        role="search"
        onSubmit={(e) => {
          e.preventDefault();
          campo.current?.blur();
        }}
      >
        <i className="fas fa-magnifying-glass" aria-hidden="true" />
        <label htmlFor={`${ids}-q`} className="sr-only">
          O que você procura?
        </label>
        <input
          ref={campo}
          id={`${ids}-q`}
          type="search"
          autoFocus
          autoComplete="off"
          enterKeyHint="search"
          placeholder="Ex.: Salve Rainha, Jo 3,16, Santa Teresinha…"
          value={q}
          onChange={(e) => setDigitado(e.target.value)}
        />
        {vozDisponivel ? (
          <button type="button" className="bs-voz" onClick={ouvir} aria-label="Buscar por voz" aria-pressed={ouvindo} title="Buscar por voz">
            <i className={`fas ${ouvindo ? "fa-wave-square" : "fa-microphone"}`} aria-hidden="true" />
          </button>
        ) : null}
      </form>

      {curta ? (
        <div className="bs-sugestoes">
          <p>Experimente:</p>
          {SUGESTOES.map((s) => (
            <button key={s} type="button" onClick={() => setDigitado(s)}>
              {s}
            </button>
          ))}
        </div>
      ) : (
        <>
          <div className="bs-filtros" role="group" aria-label="Filtrar resultados">
            {GRUPOS.map(([g, rotulo, icone]) => (
              <button key={g} type="button" aria-pressed={grupo === g} onClick={() => setGrupo(g)}>
                <i className={`fas ${icone}`} aria-hidden="true" /> {rotulo}
                {contagem && g !== "tudo" ? <span>{contagem[g]}</span> : null}
              </button>
            ))}
          </div>
          <p className="bs-estado" role="status" aria-live="polite">
            {carregando && !atual ? "Buscando…" : falhou ? "Não foi possível buscar agora. Tente de novo." : atual && !total ? `Nada encontrado para “${q.trim()}”.` : atual ? `${total} resultado${total === 1 ? "" : "s"} em destaque${carregando ? " · atualizando…" : ""}` : ""}
          </p>
          {atual ? (
            <div className="bs-resultados" aria-busy={carregando}>
              {atual.biblia.referencia ? secaoBiblia : null}
              {lista("Orações", "oracoes", atual.oracoes, "fa-hands-praying")}
              {lista("Cantos para a Missa", "cantos", atual.cantos, "fa-music")}
              {lista("Santos", "santos", atual.santos, "fa-cross")}
              {atual.biblia.referencia ? null : secaoBiblia}
              {lista("Páginas", "paginas", atual.paginas, "fa-book-open")}
              {atual.biblia.indisponivel && mostra("biblia") ? <p className="bs-estado">A Bíblia não respondeu agora; os demais resultados aparecem normalmente.</p> : null}
            </div>
          ) : null}
        </>
      )}
    </div>
  );
}
