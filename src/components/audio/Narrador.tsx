"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { useArmazenado } from "@/lib/armazenamento";
import "./narrador.css";

// Narração com a voz do próprio aparelho (Web Speech API, em português). Não usa arquivos de áudio
// nem serviços externos: o texto não sai do navegador. Usado no Evangelho do dia, no Terço guiado e
// na Via-Sacra.

type Estado = "parado" | "falando" | "pausado";
const nada = () => () => {};
const temVoz = () => typeof window !== "undefined" && "speechSynthesis" in window && "SpeechSynthesisUtterance" in window;

/** Remove marcações (**negrito**, _itálico_, <tags>) e símbolos que a voz leria em voz alta. */
export const paraFala = (s: string) =>
  s
    .replace(/<[^>]+>/g, " ")
    .replace(/[*_~`#>|]/g, "")
    .replace(/℣\.?/g, "")
    .replace(/℟\.?/g, "")
    .replace(/\s+/g, " ")
    .trim();

/** Frases curtas: alguns navegadores cortam falas longas (mais de ~15 s). */
function emFrases(texto: string): string[] {
  const partes = paraFala(texto).split(/(?<=[.!?;:])\s+/);
  const saida: string[] = [];
  for (const p of partes) {
    if (!p) continue;
    if (p.length <= 220) saida.push(p);
    else {
      let resto = p;
      while (resto.length > 220) {
        const corte = Math.max(resto.lastIndexOf(", ", 220), resto.lastIndexOf(" ", 200));
        const i = corte > 60 ? corte + 1 : 220;
        saida.push(resto.slice(0, i).trim());
        resto = resto.slice(i);
      }
      if (resto.trim()) saida.push(resto.trim());
    }
  }
  return saida;
}

function escolherVoz(): SpeechSynthesisVoice | null {
  const vozes = speechSynthesis.getVoices().filter((v) => /^pt[-_]BR/i.test(v.lang));
  const todas = vozes.length ? vozes : speechSynthesis.getVoices().filter((v) => /^pt/i.test(v.lang));
  const preferida = todas.find((v) => /google|francisca|luciana|thalita|natural|online/i.test(v.name));
  return preferida ?? todas[0] ?? null;
}

export type Bloco = {
  texto: string;
  pausa?: number;
  aoComecar?: () => void;
  aoTerminar?: () => void;
  /** Em vez de falar, espera esta promessa (ex.: um trecho de música) antes de seguir. */
  esperar?: () => Promise<void>;
};

export function useNarrador() {
  const disponivel = useSyncExternalStore(nada, temVoz, () => false);
  const [estado, setEstado] = useState<Estado>("parado");
  const [velocidade, setVelocidade] = useArmazenado<number>("liturgia:voz:velocidade", 1);
  const geracao = useRef(0);
  const timers = useRef<number[]>([]);

  const limpar = useCallback(() => {
    geracao.current++;
    timers.current.forEach((t) => clearTimeout(t));
    timers.current = [];
    if (temVoz()) speechSynthesis.cancel();
  }, []);

  // Ao sair da página, para de falar.
  useEffect(() => limpar, [limpar]);
  useEffect(() => {
    if (!disponivel) return;
    speechSynthesis.getVoices(); // começa a carregar a lista de vozes
  }, [disponivel]);

  /** Fala os blocos em sequência; cada bloco pode ter uma pausa depois e avisos de início/fim. */
  const falar = useCallback(
    (blocos: Bloco[], aoFim?: () => void) => {
      if (!temVoz()) return;
      limpar();
      const minha = geracao.current;
      const voz = escolherVoz();
      setEstado("falando");
      let i = 0;
      const proximo = () => {
        if (minha !== geracao.current) return;
        if (i >= blocos.length) {
          setEstado("parado");
          aoFim?.();
          return;
        }
        const b = blocos[i++];
        b.aoComecar?.();
        if (b.esperar) {
          b.esperar()
            .catch(() => undefined)
            .then(() => {
              if (minha !== geracao.current) return;
              b.aoTerminar?.();
              timers.current.push(window.setTimeout(proximo, b.pausa ?? 350));
            });
          return;
        }
        const frases = emFrases(b.texto);
        let j = 0;
        const frase = () => {
          if (minha !== geracao.current) return;
          if (j >= frases.length) {
            b.aoTerminar?.();
            timers.current.push(window.setTimeout(proximo, b.pausa ?? 350));
            return;
          }
          const u = new SpeechSynthesisUtterance(frases[j++]);
          u.lang = voz?.lang ?? "pt-BR";
          if (voz) u.voice = voz;
          u.rate = velocidade;
          u.onend = frase;
          u.onerror = (e) => {
            if (e.error === "interrupted" || e.error === "canceled") return;
            frase();
          };
          speechSynthesis.speak(u);
        };
        frase();
      };
      proximo();
    },
    [limpar, velocidade],
  );

  const parar = useCallback(() => {
    limpar();
    setEstado("parado");
  }, [limpar]);
  const pausar = useCallback(() => {
    if (!temVoz()) return;
    speechSynthesis.pause();
    setEstado("pausado");
  }, []);
  const continuar = useCallback(() => {
    if (!temVoz()) return;
    speechSynthesis.resume();
    setEstado("falando");
  }, []);

  return { disponivel, estado, falar, parar, pausar, continuar, velocidade, setVelocidade };
}

export type Narrador = ReturnType<typeof useNarrador>;

const VELOCIDADES = [0.8, 0.9, 1, 1.15, 1.3];

/** Controles: ouvir/pausar/continuar, parar e velocidade. */
export function ControlesDeNarracao({
  narrador, aoOuvir, aoParar, rotulo = "Ouvir", className = "",
}: {
  narrador: Narrador;
  aoOuvir: () => void;
  /** Chamado junto com "Parar" (ex.: para calar também uma música que acompanha a narração). */
  aoParar?: () => void;
  rotulo?: string;
  className?: string;
}) {
  const { disponivel, estado, pausar, continuar, parar, velocidade, setVelocidade } = narrador;
  if (!disponivel) return null;
  return (
    <div className={`narrador ${className}`} role="group" aria-label="Narração em voz alta">
      {estado === "parado" ? (
        <button type="button" className="narrador__principal" onClick={aoOuvir}>
          <i className="fas fa-headphones" aria-hidden="true" /> {rotulo}
        </button>
      ) : (
        <>
          <button type="button" className="narrador__principal" onClick={estado === "falando" ? pausar : continuar} aria-pressed={estado === "falando"}>
            <i className={`fas ${estado === "falando" ? "fa-pause" : "fa-play"}`} aria-hidden="true" /> {estado === "falando" ? "Pausar" : "Continuar"}
          </button>
          <button type="button" className="narrador__icone" onClick={() => {
              parar();
              aoParar?.();
            }}
            aria-label="Parar a narração" title="Parar">
            <i className="fas fa-stop" aria-hidden="true" />
          </button>
        </>
      )}
      <label className="narrador__velocidade">
        <span className="sr-only">Velocidade da voz</span>
        <select value={velocidade} onChange={(e) => setVelocidade(Number(e.target.value))} title="Velocidade da voz">
          {VELOCIDADES.map((v) => (
            <option key={v} value={v}>
              {String(v).replace(".", ",")}×
            </option>
          ))}
        </select>
      </label>
    </div>
  );
}
