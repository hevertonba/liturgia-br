"use client";

import { useEffect, useRef, useState, useSyncExternalStore, type TouchEvent } from "react";
import { TextoRico } from "@/components/editorial/TextoRico";
import { ESTACOES } from "./estacoes";
import { ControlesDeNarracao, useNarrador, type Bloco } from "@/components/audio/Narrador";
import { CANTO } from "./canto";
import { useCanto } from "./useCanto";

// O script do Blogger trocava textos e imagem com innerHTML e escondia blocos com style.display.
// Aqui a etapa atual vem do endereço (#abertura, #estacao-1 … #estacao-15): o link de cada
// estação pode ser compartilhado e o botão "voltar" do navegador volta uma estação.

const TOTAL = ESTACOES.length;
const ancora = (i: number) => (i === 0 ? "abertura" : `estacao-${ESTACOES[i].numero}`);
const doEndereco = () => {
  const h = decodeURIComponent(location.hash.slice(1));
  const i = ESTACOES.findIndex((_, j) => ancora(j) === h);
  return i < 0 ? 0 : i;
};
const aoMudarEndereco = (avisar: () => void) => {
  window.addEventListener("hashchange", avisar);
  return () => window.removeEventListener("hashchange", avisar);
};
const MINUTOS = 3;
const formatar = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
// Refrão cantado só depois da estrofe da 1ª estação.
const REFRAO = ["Pela Virgem dolorosa,", "Vossa Mãe tão piedosa,", "Perdoai-me, bom Jesus."];

/** O que a voz lê em cada etapa, na ordem da página; no lugar da estrofe, toca o trecho do canto. */
function falaDaEstacao(i: number, cantar: (i: number) => Promise<void>): Bloco[] {
  const e = ESTACOES[i];
  const estacao = e.rotulo.includes("Estação");
  const b: Bloco[] = [{ texto: `${e.rotulo}. ${e.titulo}.`, pausa: 700 }];
  if (estacao) b.push({ texto: "Nós Vos adoramos, ó Cristo, e Vos bendizemos. Porque pela vossa santa cruz remistes o mundo.", pausa: 700 });
  b.push({ texto: `${e.escritura} ${e.referencia.replace(/,\s*/, ", versículos ")}.`, pausa: 900 });
  e.meditacao.forEach((m) => b.push({ texto: m, pausa: 600 }));
  if (e.oracao) b.push({ texto: e.oracao, pausa: 900 });
  if (estacao) b.push({ texto: "Rezemos um Pai-Nosso, uma Ave-Maria e um Glória.", pausa: 6000 });
  b.push({ texto: "", esperar: () => cantar(i), pausa: 1200 });
  return b;
}

export function ViaSacra() {
  const atual = useSyncExternalStore(aoMudarEndereco, doEndereco, () => 0);
  const [visitadas, setVisitadas] = useState(() => new Set([0]));
  const [timer, setTimer] = useState({ etapa: -1, restante: MINUTOS * 60, rodando: false });
  const [imagemFalhou, setImagemFalhou] = useState<number | null>(null);
  const indice = useRef<HTMLDialogElement>(null);
  const texto = useRef<HTMLDivElement>(null);
  const toque = useRef<{ x: number; y: number } | null>(null);
  const narrador = useNarrador();
  const canto = useCanto();
  const [continua, setContinua] = useState(false);
  const [acompanhar, setAcompanhar] = useState(false);

  // Pausar a narração também pausa o canto (e continuar retoma do mesmo ponto).
  const estadoDaVoz = narrador.estado;
  const { pausar: pausarCanto, continuar: continuarCanto } = canto;
  useEffect(() => {
    if (estadoDaVoz === "pausado") pausarCanto();
    if (estadoDaVoz === "falando") continuarCanto();
  }, [estadoDaVoz, pausarCanto, continuarCanto]);

  /** Lê a etapa atual; no modo contínuo, segue sozinha até o fim da Via-Sacra. */
  function ouvir(todas: boolean) {
    setContinua(todas);
    canto.parar();
    const blocos: Bloco[] = [];
    const ate = todas ? TOTAL : atual + 1;
    for (let i = atual; i < ate; i++) {
      const fala = falaDaEstacao(i, canto.tocar);
      if (i !== atual) {
        fala[0] = {
          ...fala[0],
          aoComecar: () => {
            setVisitadas((v) => new Set(v).add(i));
            location.hash = ancora(i);
            document.getElementById("via-sacra")?.scrollIntoView({ block: "start", behavior: "smooth" });
          },
        };
      }
      blocos.push(...fala);
    }
    narrador.falar(blocos, () => setContinua(false));
  }

  const e = ESTACOES[atual];
  const ehEstacao = e.rotulo.includes("Estação");
  // O cronômetro pertence a uma etapa: ao mudar de estação ele volta a 3:00, parado.
  const relogio = timer.etapa === atual ? timer : { etapa: atual, restante: MINUTOS * 60, rodando: false };

  function ir(i: number) {
    if (i < 0 || i >= TOTAL || i === atual) return;
    narrador.parar();
    // Com "Canto nas estações" ligado, cada estação começa com a sua estrofe.
    if (acompanhar) canto.tocar(i);
    else canto.parar();
    setVisitadas((v) => new Set(v).add(i));
    location.hash = ancora(i);
    texto.current?.scrollTo({ top: 0 });
    document.getElementById("via-sacra")?.scrollIntoView({ block: "start", behavior: "smooth" });
  }

  useEffect(() => {
    if (!relogio.rodando) return;
    const id = setInterval(
      () =>
        setTimer((t) => {
          if (t.etapa !== atual || !t.rodando) return t;
          return t.restante <= 1 ? { ...t, restante: 0, rodando: false } : { ...t, restante: t.restante - 1 };
        }),
      1000,
    );
    return () => clearInterval(id);
  }, [relogio.rodando, atual]);

  // Setas do teclado mudam de estação (como no original), exceto com um diálogo aberto.
  useEffect(() => {
    function tecla(ev: KeyboardEvent) {
      if (ev.altKey || ev.ctrlKey || ev.metaKey || indice.current?.open) return;
      if (ev.target instanceof Element && ev.target.closest("input, textarea, select, [contenteditable]")) return;
      if (ev.key === "ArrowRight") ir(atual + 1);
      if (ev.key === "ArrowLeft") ir(atual - 1);
    }
    window.addEventListener("keydown", tecla);
    return () => window.removeEventListener("keydown", tecla);
  });

  function inicioToque(ev: TouchEvent) {
    toque.current = { x: ev.changedTouches[0].screenX, y: ev.changedTouches[0].screenY };
  }
  function fimToque(ev: TouchEvent) {
    if (!toque.current) return;
    const dx = ev.changedTouches[0].screenX - toque.current.x;
    const dy = ev.changedTouches[0].screenY - toque.current.y;
    toque.current = null;
    if (Math.abs(dx) > Math.abs(dy) && Math.abs(dx) > 60) ir(atual + (dx < 0 ? 1 : -1));
  }

  return (
    <div className="vs" id="via-sacra">
      <div className="vs-barra">
        <p className="vs-contador">
          Etapa <strong>{atual + 1}</strong> de <strong>{TOTAL}</strong>
        </p>
        <ol className="vs-pontos" aria-label="Estações">
          {ESTACOES.map((s, i) => (
            <li key={s.numero}>
              <button
                type="button"
                className={visitadas.has(i) ? "is-visitada" : undefined}
                aria-current={i === atual ? "step" : undefined}
                aria-label={`${s.rotulo}: ${s.titulo}`}
                title={s.rotulo}
                onClick={() => ir(i)}
              />
            </li>
          ))}
        </ol>
        <div className="vs-relogio" role="group" aria-label="Cronômetro de meditação">
          <button
            type="button"
            onClick={() => setTimer({ ...relogio, rodando: !relogio.rodando, restante: relogio.restante || MINUTOS * 60 })}
            aria-label={relogio.rodando ? "Pausar o cronômetro" : "Iniciar 3 minutos de meditação"}
          >
            <i className={`fas ${relogio.rodando ? "fa-pause" : "fa-play"}`} aria-hidden="true" />
          </button>
          <span className={relogio.rodando ? "is-rodando" : undefined} aria-live={relogio.restante === 0 ? "polite" : "off"}>
            {relogio.restante === 0 ? "Tempo concluído" : formatar(relogio.restante)}
          </span>
          <button type="button" onClick={() => setTimer({ etapa: atual, restante: MINUTOS * 60, rodando: false })} aria-label="Reiniciar o cronômetro">
            <i className="fas fa-rotate-left" aria-hidden="true" />
          </button>
        </div>
        <div className="vs-ferramentas">
          <button type="button" onClick={() => indice.current?.showModal()}>
            <i className="fas fa-list" aria-hidden="true" /> Índice
          </button>
          <button
            type="button"
            aria-pressed={acompanhar}
            onClick={() => {
              const ligar = !acompanhar;
              setAcompanhar(ligar);
              if (ligar) canto.tocar(atual);
              else canto.parar();
            }}
            title="Toca a estrofe do canto de cada estação ao chegar nela"
          >
            <i className="fas fa-music" aria-hidden="true" /> {acompanhar ? "Canto ligado" : "Canto nas estações"}
          </button>
        </div>
      </div>
      {narrador.disponivel ? (
        <div className="vs-voz">
          <ControlesDeNarracao
            narrador={narrador}
            aoOuvir={() => ouvir(false)}
            aoParar={() => {
              canto.parar();
              setContinua(false);
            }}
            rotulo="Ouvir esta estação"
          />
          {narrador.estado === "parado" ? (
            <button type="button" className="vs-voz__tudo" onClick={() => ouvir(true)}>
              <i className="fas fa-person-walking" aria-hidden="true" /> {atual === 0 ? "Ouvir a Via-Sacra inteira" : "Ouvir daqui até o fim"}
            </button>
          ) : continua ? (
            <span className="vs-voz__nota">Narração contínua: avança sozinha entre as estações.</span>
          ) : null}
        </div>
      ) : null}
      <div className="vs-progresso" aria-hidden="true">
        <span style={{ width: `${((atual + 1) / TOTAL) * 100}%` }} />
      </div>

      <div className="vs-corpo" onTouchStart={inicioToque} onTouchEnd={fimToque}>
        <figure className="vs-imagem" key={`img-${atual}`}>
          {imagemFalhou === atual ? (
            <div className="vs-imagem__vazia" aria-hidden="true">
              ✝
            </div>
          ) : (
            /* eslint-disable-next-line @next/next/no-img-element -- imagem externa; o original a carregava do mesmo endereço */
            <img src={e.imagem} alt={`${e.rotulo}: ${e.titulo}`} referrerPolicy="no-referrer" onError={() => setImagemFalhou(atual)} />
          )}
          <figcaption>
            <span>{e.rotulo}</span>
            {e.titulo}
          </figcaption>
        </figure>

        <div className="vs-texto" ref={texto} key={`txt-${atual}`} aria-live="polite">
          <p className="vs-texto__rotulo">{e.rotulo}</p>
          <h2>{e.titulo}</h2>
          {ehEstacao ? (
            <p className="vs-aclamacao">
              <span className="vs-sigla">℣.</span> Nós Vos adoramos, ó Cristo, e Vos bendizemos.
              <br />
              <span className="vs-sigla">℟.</span> <em>Porque pela vossa santa cruz remistes o mundo.</em>
            </p>
          ) : null}
          <blockquote className="vs-escritura">
            <p>“{e.escritura}”</p>
            <cite>— {e.referencia}</cite>
          </blockquote>
          <div className="vs-meditacao">
            {e.meditacao.map((p, i) => (
              <p key={i} className={i === 0 ? "ed-capitular" : undefined}>
                <TextoRico texto={p} />
              </p>
            ))}
          </div>
          {e.oracao ? (
            <div className="vs-oracao">
              <p className="vs-oracao__rotulo">Oração de Santo Afonso</p>
              <p>
                <TextoRico texto={e.oracao} />
              </p>
            </div>
          ) : null}
          {ehEstacao ? (
            <p className="vs-instrucao">
              <span>Pai-Nosso</span> · <span>Ave-Maria</span> · <span>Glória</span>
            </p>
          ) : null}
          <div className="vs-canto" data-tocando={canto.etapa === atual && canto.tocando ? "" : undefined}>
            <div className="vs-canto__topo">
              <p className="vs-canto__nome">
                <i className="fas fa-music" aria-hidden="true" /> {CANTO.titulo} <span>· {CANTO.autor}</span>
              </p>
              <button
                type="button"
                className="vs-canto__tocar"
                onClick={() => (canto.etapa === atual && canto.tocando ? canto.pausar() : canto.etapa === atual && canto.progresso > 0 && canto.progresso < 1 ? canto.continuar() : canto.tocar(atual))}
                aria-label={canto.etapa === atual && canto.tocando ? "Pausar o canto" : ehEstacao ? "Cantar a estrofe desta estação" : "Ouvir a introdução do canto"}
              >
                <i className={`fas ${canto.etapa === atual && canto.tocando ? "fa-pause" : "fa-play"}`} aria-hidden="true" />
                {canto.etapa === atual && canto.tocando ? " Pausar" : ehEstacao || e.stabat.length ? " Cantar esta estrofe" : " Ouvir a introdução"}
              </button>
            </div>
            <div className="vs-canto__barra" aria-hidden="true">
              <span style={{ width: `${canto.etapa === atual ? canto.progresso * 100 : 0}%` }} />
            </div>
            {e.stabat.length ? (
              <div className="vs-stabat">
                <p>
                  {e.stabat.map((l, i) => (
                    <span key={i}>
                      {i ? <br /> : null}
                      <TextoRico texto={l} />
                    </span>
                  ))}
                </p>
                {e.numero === 1 ? (
                  <p>
                    <em>
                      {REFRAO.map((l, i) => (
                        <span key={i}>
                          {i ? <br /> : null}
                          {l}
                        </span>
                      ))}
                    </em>
                  </p>
                ) : null}
              </div>
            ) : (
              <p className="vs-canto__nota">O canto acompanha cada estação com a sua estrofe e para sozinho ao fim dela.</p>
            )}
          </div>
        </div>
      </div>

      <nav className="vs-navegacao" aria-label="Estações">
        <button type="button" className="ed-botao ed-botao--secundario" disabled={atual === 0} onClick={() => ir(atual - 1)}>
          ← Anterior
        </button>
        <button type="button" className="ed-botao" disabled={atual === TOTAL - 1} onClick={() => ir(atual + 1)}>
          {atual === TOTAL - 1 ? "Caminhada concluída" : "Próxima estação →"}
        </button>
      </nav>

      <dialog ref={indice} className="vs-dialogo vs-dialogo--indice" aria-labelledby="vs-indice-titulo" onClick={(ev) => ev.target === ev.currentTarget && indice.current?.close()}>
        <div className="vs-dialogo__topo">
          <h2 id="vs-indice-titulo">Índice das estações</h2>
          <button type="button" onClick={() => indice.current?.close()} aria-label="Fechar">
            <i className="fas fa-times" aria-hidden="true" />
          </button>
        </div>
        <ol className="vs-lista">
          {ESTACOES.map((s, i) => (
            <li key={s.numero}>
              <button
                type="button"
                aria-current={i === atual ? "step" : undefined}
                onClick={() => {
                  indice.current?.close();
                  ir(i);
                }}
              >
                <span>{s.rotulo}</span>
                {s.titulo}
              </button>
            </li>
          ))}
        </ol>
      </dialog>

    </div>
  );
}
