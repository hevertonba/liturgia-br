"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { CANTO, trechoDoCanto } from "./canto";

type Estado = { etapa: number | null; tocando: boolean; progresso: number };

/**
 * Toca só o trecho do canto de uma etapa: começa na estrofe daquela estação e pausa sozinho
 * no início da estrofe seguinte. `tocar` devolve uma promessa que se cumpre quando o trecho
 * termina ou é interrompido (a narração contínua espera por ela antes de seguir).
 */
export function useCanto() {
  const audio = useRef<HTMLAudioElement | null>(null);
  const fimDoTrecho = useRef<(() => void) | null>(null);
  const trecho = useRef<[number, number] | null>(null);
  const [estado, setEstado] = useState<Estado>({ etapa: null, tocando: false, progresso: 0 });

  const encerrar = useCallback(() => {
    const avisar = fimDoTrecho.current;
    fimDoTrecho.current = null;
    avisar?.();
  }, []);

  const elemento = useCallback(() => {
    if (audio.current) return audio.current;
    const a = new Audio(CANTO.arquivo);
    a.preload = "metadata";
    a.addEventListener("timeupdate", () => {
      const t = trecho.current;
      if (!t) return;
      if (a.currentTime >= t[1] - 0.15) {
        a.pause();
        trecho.current = null;
        setEstado((e) => ({ ...e, tocando: false, progresso: 1 }));
        encerrar();
        return;
      }
      setEstado((e) => ({ ...e, progresso: Math.max(0, (a.currentTime - t[0]) / (t[1] - t[0])) }));
    });
    a.addEventListener("pause", () => setEstado((e) => ({ ...e, tocando: false })));
    a.addEventListener("play", () => setEstado((e) => ({ ...e, tocando: true })));
    a.addEventListener("ended", () => {
      trecho.current = null;
      setEstado((e) => ({ ...e, tocando: false, progresso: 1 }));
      encerrar();
    });
    audio.current = a;
    return a;
  }, [encerrar]);

  /** Toca o trecho da etapa i do começo; cumpre a promessa ao terminar (ou ao ser parado). */
  const tocar = useCallback(
    (i: number) => {
      const t = trechoDoCanto(i);
      encerrar();
      if (!t) return Promise.resolve();
      const a = elemento();
      trecho.current = t;
      setEstado({ etapa: i, tocando: true, progresso: 0 });
      return new Promise<void>((resolver) => {
        fimDoTrecho.current = resolver;
        const comecar = () => {
          a.currentTime = t[0];
          a.play().catch(() => {
            // O navegador bloqueou o som (sem toque do leitor): não trava a narração.
            trecho.current = null;
            setEstado((e) => ({ ...e, tocando: false }));
            encerrar();
          });
        };
        if (a.readyState >= 1) comecar();
        else a.addEventListener("loadedmetadata", comecar, { once: true });
      });
    },
    [elemento, encerrar],
  );

  const parar = useCallback(() => {
    audio.current?.pause();
    trecho.current = null;
    setEstado({ etapa: null, tocando: false, progresso: 0 });
    encerrar();
  }, [encerrar]);

  /** Pausa sem perder o lugar (e sem dar o trecho por terminado). */
  const pausar = useCallback(() => audio.current?.pause(), []);
  const continuar = useCallback(() => {
    if (trecho.current) audio.current?.play().catch(() => undefined);
  }, []);

  useEffect(
    () => () => {
      audio.current?.pause();
      audio.current = null;
    },
    [],
  );

  return { ...estado, tocar, parar, pausar, continuar };
}
export type Canto = ReturnType<typeof useCanto>;
