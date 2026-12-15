"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useId,
  useRef,
  useState,
  useSyncExternalStore,
  type KeyboardEvent,
  type MouseEvent,
  type ReactNode,
} from "react";
import {
  centsDe,
  estimarAltura,
  mediana,
  midiParaHz,
  nomeDaNota,
  notaDoPasso,
  notaMaisProxima,
  notasParaAbc,
  rotuloDaNota,
  type Acidente,
  type Duracao,
  type NotaDesenhada,
} from "./afinacao";

// Música Sacra: o script do Blogger (painéis por [hidden], Web Audio, abcjs por CDN e SVG montado
// com createElementNS) virou estado React. Os painéis são abertos pelo endereço (#afinador…), o
// que também permite voltar com o botão do navegador e compartilhar um painel.

const PAINEIS = ["afinador", "voz", "tecnica", "formacao", "gregoriano", "notacao", "leitura", "partitura", "transcritor", "liturgia-musical", "fontes"];

const assinarHash = (avisar: () => void) => {
  window.addEventListener("hashchange", avisar);
  return () => window.removeEventListener("hashchange", avisar);
};
const painelDoHash = () => {
  const h = decodeURIComponent(location.hash.slice(1));
  return PAINEIS.includes(h) ? h : null;
};

type Leitura = { midi: number; hz: number; cents: number; estavel: boolean | null };
type Microfone = { ligado: boolean; status: string; leitura: Leitura | null };
type Contexto = {
  painel: string | null;
  abrir: (id: string) => void;
  voltar: () => void;
  la4: number;
  setLa4: (v: number) => void;
  tocar: (midi: number, duracao?: number, atraso?: number) => void;
  microfone: Microfone;
  ligarMicrofone: () => void;
  desligarMicrofone: () => void;
};
const Ctx = createContext<Contexto | null>(null);
function useMusica() {
  const c = useContext(Ctx);
  if (!c) throw new Error("Componente fora de <MusicaSacra>");
  return c;
}

type Janela = typeof window & { webkitAudioContext?: typeof AudioContext };
type Mic = { stream: MediaStream; fonte: MediaStreamAudioSourceNode; timer: number };

export function MusicaSacra({ children }: { children: ReactNode }) {
  const painel = useSyncExternalStore(assinarHash, painelDoHash, () => null);
  const raiz = useRef<HTMLDivElement>(null);
  const [la4, setLa4] = useState(440);
  const [microfone, setMicrofone] = useState<Microfone>({ ligado: false, status: "O navegador pedirá permissão para usar o microfone.", leitura: null });
  const audio = useRef<AudioContext | null>(null);
  const mic = useRef<Mic | null>(null);
  const la4Ref = useRef(la4);
  useEffect(() => {
    la4Ref.current = la4;
  }, [la4]);

  // Ao trocar de painel, leva ao topo da área e põe o foco no título (como o original).
  const anterior = useRef<string | null | undefined>(undefined);
  useEffect(() => {
    const primeiraVez = anterior.current === undefined;
    anterior.current = painel;
    if (primeiraVez && !painel) return;
    raiz.current?.scrollIntoView({ block: "start", behavior: primeiraVez ? "auto" : "smooth" });
    const alvo = painel ? document.getElementById(painel)?.querySelector("h2") : document.getElementById("lmHomeTitle");
    if (alvo instanceof HTMLElement) {
      alvo.tabIndex = -1;
      setTimeout(() => alvo.focus({ preventScroll: true }), 250);
    }
  }, [painel]);

  const abrir = useCallback((id: string) => {
    location.hash = id;
  }, []);
  const voltar = useCallback(() => {
    history.pushState(null, "", location.pathname + location.search);
    window.dispatchEvent(new HashChangeEvent("hashchange"));
  }, []);

  const contexto = useCallback(() => {
    const C = window.AudioContext ?? (window as Janela).webkitAudioContext;
    if (!C) return null;
    audio.current ??= new C();
    return audio.current;
  }, []);

  const tocar = useCallback(
    (midi: number, duracao = 0.85, atraso = 0) => {
      const ac = contexto();
      if (!ac) return;
      void ac.resume();
      const osc = ac.createOscillator();
      const ganho = ac.createGain();
      const t = ac.currentTime + atraso;
      osc.type = "sine";
      osc.frequency.value = midiParaHz(midi, la4Ref.current);
      ganho.gain.setValueAtTime(0.0001, t);
      ganho.gain.exponentialRampToValueAtTime(0.12, t + 0.04);
      ganho.gain.setTargetAtTime(0.0001, t + duracao - 0.12, 0.04);
      osc.connect(ganho).connect(ac.destination);
      osc.start(t);
      osc.stop(t + duracao);
    },
    [contexto],
  );

  const soltarMicrofone = useCallback(() => {
    const m = mic.current;
    if (!m) return;
    clearTimeout(m.timer);
    m.stream.getTracks().forEach((t) => t.stop());
    m.fonte.disconnect();
    mic.current = null;
  }, []);

  const desligarMicrofone = useCallback(() => {
    soltarMicrofone();
    setMicrofone({ ligado: false, status: "Microfone desligado. Nenhum áudio foi gravado.", leitura: null });
  }, [soltarMicrofone]);

  const ligarMicrofone = useCallback(async () => {
    if (!navigator.mediaDevices?.getUserMedia) {
      setMicrofone((m) => ({ ...m, status: "Este navegador não oferece acesso ao microfone. Abra a página num navegador atualizado." }));
      return;
    }
    let stream: MediaStream | null = null;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } });
      const ac = contexto();
      if (!ac) throw new Error("Web Audio indisponível");
      await ac.resume();
      const fonte = ac.createMediaStreamSource(stream);
      const analisador = ac.createAnalyser();
      analisador.fftSize = 4096;
      analisador.smoothingTimeConstant = 0.15;
      fonte.connect(analisador);
      const buf = new Float32Array(analisador.fftSize);
      const trilhaHz: number[] = [];
      const trilhaCents: { midi: number; cents: number }[] = [];
      const atual: Mic = { stream, fonte, timer: 0 };
      mic.current = atual;
      setMicrofone({ ligado: true, status: "Microfone ativo — canto processado apenas neste dispositivo.", leitura: null });
      const ouvir = () => {
        if (mic.current !== atual) return;
        analisador.getFloatTimeDomainData(buf);
        const hz = estimarAltura(buf, ac.sampleRate);
        if (hz) {
          trilhaHz.push(hz);
          if (trilhaHz.length > 5) trilhaHz.shift();
          const f = mediana(trilhaHz);
          const midi = notaMaisProxima(f, la4Ref.current);
          const cents = centsDe(f, midi, la4Ref.current);
          trilhaCents.push({ midi, cents });
          if (trilhaCents.length > 8) trilhaCents.shift();
          const mesma = trilhaCents.filter((x) => x.midi === midi).map((x) => x.cents);
          const estavel = mesma.length >= 4 ? Math.max(...mesma) - Math.min(...mesma) <= 12 : null;
          setMicrofone((m) => ({ ...m, leitura: { midi, hz: f, cents, estavel } }));
        } else {
          trilhaHz.length = 0;
          trilhaCents.length = 0;
          setMicrofone((m) => (m.leitura ? { ...m, leitura: null } : m));
        }
        atual.timer = window.setTimeout(ouvir, 90);
      };
      ouvir();
    } catch (e) {
      stream?.getTracks().forEach((t) => t.stop());
      mic.current = null;
      setMicrofone({
        ligado: false,
        leitura: null,
        status:
          e instanceof DOMException && e.name === "NotAllowedError"
            ? "Permissão negada. Autorize o microfone nas configurações do navegador e tente novamente."
            : "Não foi possível iniciar o afinador. Verifique a permissão do microfone.",
      });
    }
  }, [contexto]);

  // Desliga o microfone ao sair da página.
  useEffect(() => {
    window.addEventListener("pagehide", soltarMicrofone);
    return () => {
      window.removeEventListener("pagehide", soltarMicrofone);
      soltarMicrofone();
    };
  }, [soltarMicrofone]);

  return (
    <Ctx.Provider value={{ painel, abrir, voltar, la4, setLa4, tocar, microfone, ligarMicrofone, desligarMicrofone }}>
      <div ref={raiz} className="lm-wrap">
        {children}
      </div>
    </Ctx.Provider>
  );
}

// ---------- navegação ----------
export function Inicio({ children }: { children: ReactNode }) {
  const { painel } = useMusica();
  return (
    <section className="lm-home" aria-labelledby="lmHomeTitle" hidden={painel !== null}>
      {children}
    </section>
  );
}

export function Painel({ id, children }: { id: string; children: ReactNode }) {
  const { painel, voltar } = useMusica();
  return (
    <section className="lm-section lm-panel" id={id} hidden={painel !== id}>
      <button type="button" className="lm-back" onClick={voltar}>
        ← Voltar ao menu Música Sacra
      </button>
      {children}
    </section>
  );
}

export function AcoesDoHeroi() {
  return (
    <div className="lm-hero-acts">
      <a className="lm-btn" href="#afinador">
        ♫ Afinar a voz
      </a>
      <a className="lm-btn alt" href="#partitura">
        Abrir o laboratório de partitura
      </a>
    </div>
  );
}

export function MenuDeEstudos({ itens }: { itens: { id: string; icone: string; titulo: string; resumo: string }[] }) {
  return (
    <ul className="lm-home-grid">
      {itens.map((i) => (
        <li key={i.id}>
          <a className="lm-home-card" href={`#${i.id}`}>
            <span className="lm-icon" aria-hidden="true">
              {i.icone}
            </span>
            <span>
              <strong>{i.titulo}</strong>
              <small>{i.resumo}</small>
            </span>
          </a>
        </li>
      ))}
    </ul>
  );
}

// ---------- afinador ----------
function textoDoDesvio(l: Leitura) {
  return `${l.cents === 0 ? "No centro" : l.cents > 0 ? `${l.cents} cents acima` : `${-l.cents} cents abaixo`} da referência`;
}

export function Afinador() {
  const { la4, setLa4, tocar, microfone, ligarMicrofone, desligarMicrofone } = useMusica();
  const [referencia, setReferencia] = useState(69);
  const ids = useId();
  const l = microfone.leitura;
  const posicao = l ? Math.max(2, Math.min(98, 50 + l.cents * 0.88)) : 50;
  const tomDesvio = l ? (Math.abs(l.cents) <= 10 ? " is-perto" : " is-longe") : "";
  const tomEstabilidade = l?.estavel === true ? " is-perto" : l?.estavel === false ? " is-longe" : "";

  return (
    <div className="lm-tool-body">
      <div className="lm-tuner-grid">
        <div className="lm-readout" aria-live="polite">
          <div className="lm-note">{l ? nomeDaNota(l.midi) : "—"}</div>
          <div className="lm-frequency">{l ? `${l.hz.toFixed(1)} Hz` : "0 Hz"}</div>
          <div className="lm-meter" role="meter" aria-label="Desvio da afinação em cents" aria-valuemin={-50} aria-valuemax={50} aria-valuenow={l?.cents ?? 0}>
            <span className="lm-needle" style={{ left: `${posicao}%` }} />
          </div>
          <div className="lm-meter-labels" aria-hidden="true">
            <span>♭ grave</span>
            <span>afinada</span>
            <span>aguda ♯</span>
          </div>
          <div className={`lm-meter-hint${tomDesvio}`}>
            {!microfone.ligado ? "Aguardando uma nota" : l ? textoDoDesvio(l) : "Cante uma nota sustentada, sem forçar."}
          </div>
          <div className={`lm-stability${tomEstabilidade}`}>
            {!microfone.ligado
              ? "A estabilidade aparece durante a leitura."
              : !l
                ? "Aguardando uma nota estável."
                : l.estavel === null
                  ? "Estabilizando a leitura…"
                  : l.estavel
                    ? "Leitura estável · mantenha a vogal"
                    : "Leitura oscilando · sustente sem forçar"}
          </div>
          <div className="lm-tuner-extra">
            <div className="lm-range-box">
              <b>Centro atual</b>
              <span>Lá 4 · {la4.toFixed(1)} Hz</span>
            </div>
            <div className="lm-range-box">
              <b>Desvio</b>
              <span>{l ? `${l.cents > 0 ? "+" : ""}${l.cents} cents` : "— cents"}</span>
            </div>
          </div>
        </div>
        <div>
          <p>
            Use um ambiente tranquilo. Segure a vogal “u” ou “a” por alguns segundos, em volume confortável. A agulha se desloca conforme a nota se afasta do temperamento
            igual.
          </p>
          <div className="lm-controls">
            <button type="button" className="lm-btn" onClick={ligarMicrofone} disabled={microfone.ligado}>
              Ativar microfone
            </button>
            <button type="button" className="lm-btn alt" onClick={desligarMicrofone} disabled={!microfone.ligado}>
              Parar
            </button>
          </div>
          <p className="lm-status" role="status">
            {microfone.status}
          </p>
          <div className="lm-calibration">
            <label htmlFor={`${ids}-la`}>
              Afinação de referência (Lá 4)
              <select id={`${ids}-la`} value={la4} onChange={(e) => setLa4(Number(e.target.value))}>
                <option value={432}>432 Hz</option>
                <option value={440}>440 Hz · padrão comum</option>
                <option value={442}>442 Hz</option>
              </select>
            </label>
            <label htmlFor={`${ids}-ref`}>
              Nota para comparar
              <select id={`${ids}-ref`} value={referencia} onChange={(e) => setReferencia(Number(e.target.value))}>
                {Array.from({ length: 36 }, (_, i) => 48 + i).map((m) => (
                  <option key={m} value={m}>
                    {nomeDaNota(m)} · {midiParaHz(m, la4).toFixed(1)} Hz
                  </option>
                ))}
              </select>
            </label>
          </div>
          <div className="lm-controls">
            <button type="button" className="lm-btn gold" onClick={() => tocar(referencia, 1.05)}>
              Tocar nota de referência
            </button>
          </div>
          <p className="lm-small">
            Ajuste o Lá de referência se sua comunidade usar outra afinação. O afinador mostra a nota mais próxima e o desvio em cents; a leitura depende do microfone, do
            ambiente e da estabilidade da voz.
          </p>
        </div>
      </div>
      <div className="lm-callout">
        <b>Como usar melhor:</b> mantenha o microfone a uma distância confortável, reduza música de fundo e sustente uma vogal sem vibrato por alguns segundos. Verde indica
        proximidade da nota-alvo; o texto de estabilidade ajuda a perceber se a leitura deixou de oscilar. Pare se sentir cansaço ou desconforto.
      </div>
      <div className="lm-callout">
        <b>Privacidade:</b> o sinal de áudio é analisado temporariamente pelo navegador para estimar a frequência. O site não grava, não armazena e não envia sua voz. Você pode
        interromper o microfone a qualquer momento.
      </div>
    </div>
  );
}

// ---------- descobrir a voz ----------
export function ExtensaoVocal() {
  const { microfone, abrir } = useMusica();
  const [grave, setGrave] = useState<number | null>(null);
  const [aguda, setAguda] = useState<number | null>(null);
  const [aviso, setAviso] = useState<string | null>(null);

  function marcar(qual: "grave" | "aguda") {
    const m = microfone.leitura?.midi;
    if (m === undefined) {
      setAviso(`Ative o afinador, cante uma nota ${qual} confortável e tente novamente.`);
      return;
    }
    setAviso(null);
    if (qual === "grave") setGrave(m);
    else setAguda(m);
  }
  const resultado =
    aviso ??
    (grave === null || aguda === null
      ? "As notas marcadas aparecerão aqui. O teste é apenas um registro pessoal e não define sua classificação vocal."
      : `Extensão registrada: de ${nomeDaNota(Math.min(grave, aguda))} a ${nomeDaNota(Math.max(grave, aguda))} (${Math.abs(aguda - grave)} semitons). Isso é somente uma observação do seu alcance confortável; a classificação vocal exige avaliação musical e não deve ser deduzida de um teste automático.`);

  return (
    <>
      <p className="lm-status">
        {microfone.ligado ? (
          <>Microfone ativo{microfone.leitura ? ` · nota atual: ${nomeDaNota(microfone.leitura.midi)}` : " · cante uma nota"}.</>
        ) : (
          <>
            O microfone está desligado.{" "}
            <a
              href="#afinador"
              onClick={(e) => {
                e.preventDefault();
                abrir("afinador");
              }}
            >
              Abra o afinador
            </a>
            , ative-o e volte aqui.
          </>
        )}
      </p>
      <div className="lm-range-grid">
        <div className="lm-range-box">
          <b>Nota grave confortável</b>
          <span className="lm-range-note">{grave === null ? "Ainda não marcada" : nomeDaNota(grave)}</span>
          <button className="lm-btn alt" type="button" onClick={() => marcar("grave")}>
            Marcar nota atual como grave
          </button>
        </div>
        <div className="lm-range-box">
          <b>Nota aguda confortável</b>
          <span className="lm-range-note">{aguda === null ? "Ainda não marcada" : nomeDaNota(aguda)}</span>
          <button className="lm-btn alt" type="button" onClick={() => marcar("aguda")}>
            Marcar nota atual como aguda
          </button>
        </div>
      </div>
      <p className="lm-callout" role="status">
        {resultado}
      </p>
      <button
        className="lm-btn alt"
        type="button"
        onClick={() => {
          setGrave(null);
          setAguda(null);
          setAviso(null);
        }}
      >
        Limpar marcações
      </button>
    </>
  );
}

export function LinhaDeEstudo() {
  const [linha, setLinha] = useState<string | null>(null);
  const id = useId();
  return (
    <>
      <label htmlFor={id}>
        <strong>Minha linha de estudo</strong>
      </label>
      <select className="lm-select lm-select--bloco" id={id} value={linha ?? "Soprano"} onChange={(e) => setLinha(e.target.value)}>
        {["Soprano", "Contralto", "Tenor", "Baixo"].map((v) => (
          <option key={v}>{v}</option>
        ))}
      </select>
      <div className="lm-callout" role="status">
        {linha
          ? `Linha selecionada: ${linha}. Compare a tonalidade e a extensão da partitura com sua zona confortável; se houver tensão, escolha outra linha ou consulte um regente.`
          : "Escolha uma linha e use as partituras por voz do repertório indicado abaixo."}
      </div>
    </>
  );
}

export function Exercicio({ titulo, notas, children }: { titulo: string; notas: number[]; children: ReactNode }) {
  const { tocar } = useMusica();
  return (
    <div className="lm-exercise">
      <div className="lm-exercise-desc">
        <b>{titulo}</b>
        <small>{children}</small>
      </div>
      <button className="lm-btn alt" type="button" onClick={() => notas.forEach((m, i) => tocar(m, 0.46, i * 0.52))} aria-label={`Ouvir as notas do exercício ${titulo}`}>
        Ouvir notas
      </button>
    </div>
  );
}

// ---------- laboratório de partitura (abcjs) ----------
const EXEMPLO = `X:1
T:Exercício de leitura — Liturgia.br
M:4/4
L:1/4
Q:1/4=72
K:C
C D E G | G E D C | E F G A | G E D2 |`;

type Abcjs = typeof import("abcjs");
type Tune = ReturnType<Abcjs["renderAbc"]>[number];
type Sintetizador = InstanceType<Abcjs["synth"]["CreateSynth"]>;

export function LaboratorioDePartitura() {
  const { painel } = useMusica();
  const [abc, setAbc] = useState(EXEMPLO);
  const [andamento, setAndamento] = useState(72);
  const [status, setStatus] = useState("O leitor de partitura é carregado quando este painel é aberto.");
  const [pronto, setPronto] = useState(false);
  const [tocando, setTocando] = useState(false);
  const lib = useRef<Abcjs | null>(null);
  const pauta = useRef<HTMLDivElement>(null);
  const visual = useRef<Tune | null>(null);
  const synth = useRef<Sintetizador | null>(null);
  const ids = useId();
  const aberto = painel === "partitura";

  const comAndamento = (texto: string) =>
    /^Q:/m.test(texto) ? texto.replace(/^Q:.*$/m, `Q:1/4=${andamento}`) : texto.replace(/^K:/m, `Q:1/4=${andamento}\nK:`);

  const desenhar = useCallback((texto: string) => {
    const A = lib.current;
    if (!A || !pauta.current) return false;
    try {
      const [tune] = A.renderAbc(pauta.current, texto, {
        responsive: "resize",
        add_classes: true,
        staffwidth: 700,
        wrap: { minSpacing: 1.6, maxSpacing: 2.7, preferredMeasuresPerLine: 4 },
      });
      if (!tune || !tune.lines?.length) throw new Error("Nenhuma pauta reconhecida");
      visual.current = tune;
      setStatus("Partitura pronta. Você pode estudar a leitura ou ouvir a síntese.");
      return true;
    } catch {
      visual.current = null;
      setStatus("Não foi possível ler a notação. Verifique os cabeçalhos e as notas do exemplo.");
      return false;
    }
  }, []);

  // Carrega o abcjs (pacote npm, sem CDN) só quando o laboratório é aberto pela primeira vez.
  const textoInicial = useRef(EXEMPLO);
  useEffect(() => {
    if (!aberto || lib.current) return;
    let vivo = true;
    import("abcjs")
      .then((m) => {
        if (!vivo) return;
        lib.current = ((m as { default?: Abcjs }).default ?? m) as Abcjs;
        setPronto(true);
        desenhar(textoInicial.current);
      })
      .catch(() => {
        if (vivo) setStatus("O leitor de partituras não carregou. Verifique a conexão e recarregue a página.");
      });
    return () => {
      vivo = false;
    };
  }, [aberto, desenhar]);

  const parar = useCallback((mensagem: string) => {
    const s = synth.current;
    synth.current = null; // antes do stop(): o onEnded de uma reprodução interrompida é ignorado
    try {
      s?.stop();
    } catch {}
    setTocando(false);
    setStatus(mensagem);
  }, []);

  // Para o som ao sair do painel ou da página.
  useEffect(() => {
    if (!aberto && synth.current) parar("Reprodução interrompida.");
  }, [aberto, parar]);
  useEffect(
    () => () => {
      synth.current?.stop();
    },
    [],
  );

  async function ouvir() {
    const A = lib.current;
    if (!A || !desenhar(comAndamento(abc)) || !visual.current) return;
    if (!A.synth.supportsAudio()) {
      setStatus("Este navegador não permite gerar o áudio da partitura.");
      return;
    }
    try {
      synth.current?.stop();
      setTocando(true);
      setStatus("Preparando timbre de estudo…");
      const s = new A.synth.CreateSynth();
      synth.current = s;
      await s.init({ visualObj: visual.current, options: { onEnded: () => synth.current === s && parar("Reprodução concluída.") } });
      await s.prime();
      if (synth.current !== s) return;
      setStatus("Reproduzindo a partitura…");
      s.start();
    } catch {
      synth.current = null;
      setTocando(false);
      setStatus("Não foi possível gerar o áudio. Confirme a conexão e tente novamente.");
    }
  }

  return (
    <div className="lm-tool-body">
      <div className="lm-editor">
        <div>
          <label htmlFor={`${ids}-abc`}>
            <b>Notação ABC</b>
          </label>
          <textarea className="lm-textarea" id={`${ids}-abc`} spellCheck={false} aria-describedby={`${ids}-ajuda`} value={abc} onChange={(e) => setAbc(e.target.value)} />
          <div className="lm-editor-actions">
            <button className="lm-btn" type="button" onClick={() => desenhar(comAndamento(abc))} disabled={!pronto}>
              Desenhar partitura
            </button>
            <button className="lm-btn alt" type="button" onClick={ouvir} disabled={!pronto || tocando}>
              ▶ Ouvir
            </button>
            <button className="lm-btn alt" type="button" onClick={() => parar("Reprodução interrompida.")} disabled={!tocando}>
              ■ Parar
            </button>
          </div>
          <label className="lm-speed" htmlFor={`${ids}-tempo`}>
            Andamento
            <input id={`${ids}-tempo`} type="range" min={45} max={120} value={andamento} onChange={(e) => setAndamento(Number(e.target.value))} />
            <output htmlFor={`${ids}-tempo`}>{andamento}</output> BPM
          </label>
          <p className="lm-small" id={`${ids}-ajuda`}>
            Edite as notas após <code>K:C</code>. Exemplos: C D E são Dó–Ré–Mi; z é pausa; | separa compassos. Para começar, preserve os cabeçalhos X, T, M, L, Q e K.
          </p>
          <p className="lm-player-status" role="status">
            {status}
          </p>
        </div>
        <div>
          <b>Partitura desenhada</b>
          <div className="lm-score" ref={pauta} aria-label="Partitura gerada a partir da notação ABC" />
          <p className="lm-small">A reprodução usa um timbre sintético de estudo. Não substitui a interpretação vocal nem a orientação de um regente.</p>
        </div>
      </div>
      <PautaClicavel
        andamento={andamento}
        pronto={pronto}
        aoCarregar={(texto) => {
          setAbc(texto);
          if (desenhar(texto)) setStatus("Partitura visual carregada no leitor ABC. Use Ouvir para reproduzi-la.");
          pauta.current?.scrollIntoView({ behavior: "smooth", block: "center" });
        }}
      />
    </div>
  );
}

// ---------- pauta clicável ----------
const DURACOES: { valor: Duracao; rotulo: string }[] = [
  { valor: 4, rotulo: "Semibreve · 4 tempos" },
  { valor: 2, rotulo: "Mínima · 2 tempos" },
  { valor: 1, rotulo: "Semínima · 1 tempo" },
  { valor: 0.5, rotulo: "Colcheia · meio tempo" },
  { valor: 0.25, rotulo: "Semicolcheia · ¼ de tempo" },
];

function PautaClicavel({ andamento, pronto, aoCarregar }: { andamento: number; pronto: boolean; aoCarregar: (abc: string) => void }) {
  const [notas, setNotas] = useState<NotaDesenhada[]>([]);
  const [duracao, setDuracao] = useState<Duracao>(1);
  const [acidente, setAcidente] = useState<Acidente>("");
  const [passoTeclado, setPassoTeclado] = useState(4);
  const [aviso, setAviso] = useState<string | null>(null);
  const ids = useId();
  const largura = Math.max(900, 170 + notas.length * 52);
  const alvoTeclado = notaDoPasso(passoTeclado);

  function acrescentar(passo: number) {
    const p = Math.max(-4, Math.min(12, passo));
    setNotas((n) => [...n, { passo: p, ...notaDoPasso(p), acidente, duracao }]);
    setAviso(null);
  }
  function clique(e: MouseEvent<SVGSVGElement>) {
    const r = e.currentTarget.getBoundingClientRect();
    acrescentar(Math.round((140 - (e.clientY - r.top) * (230 / r.height)) / 10));
  }
  // Teclado: ↑/↓ escolhem a altura, Enter/Espaço acrescentam, Backspace desfaz.
  function tecla(e: KeyboardEvent<SVGSVGElement>) {
    if (e.key === "ArrowUp" || e.key === "ArrowDown") {
      e.preventDefault();
      setPassoTeclado((p) => Math.max(-4, Math.min(12, p + (e.key === "ArrowUp" ? 1 : -1))));
    } else if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      acrescentar(passoTeclado);
    } else if (e.key === "Backspace") {
      e.preventDefault();
      setNotas((n) => n.slice(0, -1));
    }
  }
  async function copiar() {
    const texto = notasParaAbc(notas, andamento);
    try {
      await navigator.clipboard.writeText(texto);
      setAviso("Notação ABC copiada. Você pode colá-la e editá-la no campo acima.");
    } catch {
      setAviso(texto);
    }
  }

  // Tempos acumulados até cada nota, para desenhar a barra de compasso a cada quatro tempos.
  const acumulados = notas.reduce<number[]>((a, n) => [...a, (a.at(-1) ?? 0) + n.duracao], []);
  const cursorX = 120 + notas.length * 52;
  const status =
    aviso ??
    (notas.length
      ? `${notas.length} nota${notas.length === 1 ? "" : "s"} na pauta. O próximo toque acrescenta a nota seguinte.`
      : "Pauta pronta. Escolha a figura e toque numa linha ou espaço para acrescentar uma nota.");

  return (
    <div className="lm-lab-card">
      <span className="lm-tag">Composição visual · por toque ou clique</span>
      <h3>Desenhe notas na pauta</h3>
      <p className="lm-small">
        Escolha uma figura e toque na altura desejada. Cada toque acrescenta a próxima nota; a posição vertical define a altura. Pelo teclado, use ↑ e ↓ para escolher a altura
        e Enter para acrescentar. Esta ferramenta didática começa em clave de Sol, compasso 4/4 e Dó maior. A edição ABC acima continua disponível e independente.
      </p>
      <div className="lm-click-toolbar">
        <label htmlFor={`${ids}-dur`}>
          Figura rítmica
          <select id={`${ids}-dur`} value={duracao} onChange={(e) => setDuracao(Number(e.target.value) as Duracao)}>
            {DURACOES.map((d) => (
              <option key={d.valor} value={d.valor}>
                {d.rotulo}
              </option>
            ))}
          </select>
        </label>
        <label htmlFor={`${ids}-acid`}>
          Alteração da nota
          <select id={`${ids}-acid`} value={acidente} onChange={(e) => setAcidente(e.target.value as Acidente)}>
            <option value="">Natural</option>
            <option value="^">Sustenido</option>
            <option value="_">Bemol</option>
          </select>
        </label>
        <button className="lm-btn alt" type="button" onClick={() => setNotas((n) => n.slice(0, -1))} disabled={!notas.length}>
          Desfazer última
        </button>
        <button className="lm-btn alt" type="button" onClick={() => setNotas([])} disabled={!notas.length}>
          Limpar pauta
        </button>
      </div>
      <div className="lm-click-staff-scroll">
        <svg
          className="lm-click-staff"
          viewBox={`0 0 ${largura} 230`}
          style={{ width: largura }}
          role="application"
          aria-roledescription="pauta clicável"
          aria-label={`Pauta de clave de Sol. Toque numa altura para acrescentar uma nota. Altura escolhida pelo teclado: ${alvoTeclado.letra}${alvoTeclado.oitava}.`}
          tabIndex={0}
          onClick={clique}
          onKeyDown={tecla}
        >
          <text x={25} y={143} fontSize={98} fontFamily="serif" className="lm-clave">
            𝄞
          </text>
          {[60, 80, 100, 120, 140].map((y) => (
            <line key={y} className="lm-staff-line" x1={84} x2={largura - 24} y1={y} y2={y} />
          ))}
          {notas.map((n, i) => {
            const x = 120 + i * 52;
            const y = 140 - n.passo * 10;
            const tempos = acumulados[i];
            const barra = Math.abs(tempos - Math.round(tempos / 4) * 4) < 0.001;
            const suplementar = y < 60 ? 60 - Math.ceil((60 - y) / 20) * 20 : y > 140 ? 140 + Math.ceil((y - 140) / 20) * 20 : null;
            return (
              <g key={i}>
                {suplementar !== null ? <line className="lm-staff-line" x1={x - 16} x2={x + 16} y1={suplementar} y2={suplementar} /> : null}
                {n.duracao <= 1 ? <line className="lm-note-stem" x1={x + 6} x2={x + 6} y1={y} y2={y - 38} /> : null}
                <ellipse
                  className={`lm-click-note${n.duracao >= 2 ? " lm-hollow" : ""}`}
                  cx={x}
                  cy={y}
                  rx={n.duracao >= 2 ? 8 : 7}
                  ry={n.duracao >= 2 ? 5 : 6}
                  transform={`rotate(-18 ${x} ${y})`}
                />
                {n.duracao < 1 ? <path className="lm-note-flag" d={`M ${x + 6} ${y - 38} q 18 10 1 21`} /> : null}
                {n.duracao === 0.25 ? <path className="lm-note-flag" d={`M ${x + 6} ${y - 30} q 18 10 1 21`} /> : null}
                <text className="lm-note-label" x={x} y={203}>
                  {(n.acidente === "^" ? "♯" : n.acidente === "_" ? "♭" : "") + n.letra + n.oitava}
                </text>
                {barra ? <line className="lm-bar-line" x1={x + 24} x2={x + 24} y1={60} y2={140} /> : null}
              </g>
            );
          })}
          <line className="lm-cursor" x1={cursorX} x2={cursorX} y1={48} y2={151} />
          <circle className="lm-cursor-ponto" cx={cursorX} cy={140 - passoTeclado * 10} r={5} />
        </svg>
      </div>
      <p className="lm-composer-status" role="status">
        {status}
      </p>
      {notas.length ? (
        <ol className="lm-note-chips" aria-label="Notas criadas">
          {notas.map((n, i) => (
            <li key={i} className="lm-note-chip">
              {i + 1}. {rotuloDaNota(n)}
            </li>
          ))}
        </ol>
      ) : null}
      <div className="lm-editor-actions">
        <button
          className="lm-btn"
          type="button"
          disabled={!pronto}
          onClick={() => (notas.length ? aoCarregar(notasParaAbc(notas, andamento)) : setAviso("Toque na pauta para colocar pelo menos uma nota."))}
        >
          Carregar no leitor e ouvir
        </button>
        <button className="lm-btn alt" type="button" onClick={copiar} disabled={!notas.length}>
          Copiar notação ABC
        </button>
      </div>
      <p className="lm-footnote">
        A leitura por clique não substitui a entrada ABC para fórmulas de compasso, armaduras, várias vozes e ritmos complexos. Confira a partitura desenhada antes de usar em
        ensaio.
      </p>
    </div>
  );
}

// ---------- transcritor externo ----------
const QUICKSTAVE = "https://www.quickstave.app/?action=scan";

export function Transcritor() {
  // O scanner é de terceiros: só é carregado quando o leitor pede, para não abrir conexões
  // com outro serviço a cada visita.
  const [carregado, setCarregado] = useState(false);
  return (
    <div className="lm-tool-body">
      {carregado ? (
        <div className="lm-iframe-wrap">
          <iframe src={QUICKSTAVE} title="QuickStave: scanner de partitura em PDF ou imagem" referrerPolicy="strict-origin-when-cross-origin" allow="clipboard-write; fullscreen" />
        </div>
      ) : (
        <div className="lm-iframe-capa">
          <p>O transcritor é um serviço externo (QuickStave). Ele só é carregado quando você pedir; a partir daí, valem a política de privacidade e os termos dele.</p>
          <button type="button" className="lm-btn" onClick={() => setCarregado(true)}>
            Carregar o transcritor aqui
          </button>
        </div>
      )}
      <p>
        <a className="lm-btn alt" href={QUICKSTAVE} target="_blank" rel="noopener noreferrer">
          Abrir o transcritor em nova aba ↗
        </a>
      </p>
      <p className="lm-external-note">
        <b>Como usar:</b> dentro da janela acima, escolha “Browse files” ou arraste um arquivo PDF, PNG ou JPG. O app mostra a notação reconhecida para correção e reprodução.
        Se o navegador bloquear a incorporação, use o botão acima; o scanner informa que processa o material no próprio dispositivo. Consulte a{" "}
        <a href="https://www.quickstave.com/privacy" target="_blank" rel="noopener noreferrer">
          política de privacidade
        </a>{" "}
        e os{" "}
        <a href="https://www.quickstave.com/terms" target="_blank" rel="noopener noreferrer">
          termos do QuickStave
        </a>{" "}
        antes de usar o serviço. O fornecedor descreve o reconhecimento como uma versão inicial; confira alturas, ritmos e símbolos no resultado.
      </p>
      <p className="lm-small">
        O Liturgia.br não recebe nem armazena o arquivo selecionado no app externo. Arquivos, resultado e eventuais opções de exportação são regidos pelo serviço QuickStave e
        podem mudar conforme suas condições.{" "}
        <a href="https://www.quickstave.com/optical-music-recognition" target="_blank" rel="noopener noreferrer">
          Sobre o transcritor ↗
        </a>
      </p>
    </div>
  );
}

// ---------- ilustrações (SVG do original, em JSX) ----------
export function PautaGregoriana() {
  const neumas = [
    [205, 102],
    [252, 87],
    [299, 72],
    [346, 87],
    [393, 102],
    [487, 117],
    [534, 102],
  ];
  const silabas: [number, string][] = [
    [195, "Do"],
    [249, "mi"],
    [296, "nus"],
    [355, "vo"],
    [397, "bis"],
    [488, "cum"],
  ];
  return (
    <div className="lm-svg-wrap" role="img" aria-label="Ilustração didática de pauta gregoriana com clave de Dó, notas quadradas, texto e custos">
      <svg viewBox="0 0 760 220" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <rect width="760" height="220" fill="#fff" />
        <path d="M40 45H720M40 75H720M40 105H720M40 135H720" stroke="#5d554a" strokeWidth="1.6" />
        <text x="54" y="136" fontFamily="Georgia,serif" fontSize="100" fill="#2e7d32">
          C
        </text>
        <g fill="#28231e">
          {neumas.map(([x, y]) => (
            <rect key={x} x={x} y={y} width="24" height="13" />
          ))}
        </g>
        <path d="M299 66v20M346 81v20M393 96v20M487 111v21M534 96v20" stroke="#28231e" strokeWidth="2" />
        <path d="M626 140l14 -13 14 13" fill="none" stroke="#8a6d1f" strokeWidth="3" />
        <g fontFamily="Georgia,serif" fontSize="24" fill="#1a1714">
          {silabas.map(([x, s]) => (
            <text key={x} x={x} y="184">
              {s}
            </text>
          ))}
        </g>
        <text x="598" y="45" fontFamily="Georgia,serif" fontSize="20" fill="#8a6d1f">
          custos
        </text>
      </svg>
    </div>
  );
}

export function MapaDasNotas() {
  const notas = ["Mi", "Fá", "Sol", "Lá", "Si", "Dó", "Ré", "Mi"];
  return (
    <div className="lm-svg-wrap" role="img" aria-label="Pauta em clave de Sol com nomes das notas nas linhas e espaços">
      <svg viewBox="0 0 650 235" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <rect width="650" height="235" fill="#fff" />
        <path d="M65 45H620M65 75H620M65 105H620M65 135H620M65 165H620" stroke="#aaa39a" strokeWidth="1.4" />
        <text x="18" y="166" fontSize="130" fontFamily="Georgia,serif" fill="#2e7d32">
          𝄞
        </text>
        <g fontFamily="Georgia,serif" fontSize="19" fill="#1a1714" textAnchor="middle">
          {notas.map((n, i) => (
            <text key={i} x={135 + i * 63} y={170 - i * 15}>
              {n}
            </text>
          ))}
        </g>
        <g fill="#8a6d1f">
          {notas.map((_, i) => (
            <circle key={i} cx={135 + i * 63} cy={165 - i * 15} r="7" />
          ))}
        </g>
        <text x="70" y="207" fontFamily="Arial,sans-serif" fontSize="14" fill="#6b6560">
          Linhas da clave de Sol, da mais grave à mais aguda: Mi – Sol – Si – Ré – Fá
        </text>
      </svg>
    </div>
  );
}
