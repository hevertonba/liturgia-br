"use client";

import { useCallback, useMemo, useSyncExternalStore } from "react";

// Valor guardado no localStorage do navegador, lido com useSyncExternalStore: no servidor (e na
// hidratação) vale o padrão; no navegador, o que estiver salvo. Abas abertas ficam sincronizadas.
const EVENTO = "liturgia:armazenamento";

function inscrever(avisar: () => void) {
  window.addEventListener("storage", avisar);
  window.addEventListener(EVENTO, avisar);
  return () => {
    window.removeEventListener("storage", avisar);
    window.removeEventListener(EVENTO, avisar);
  };
}

function ler(chave: string): string | null {
  try {
    return localStorage.getItem(chave);
  } catch {
    return null; // modo privado / armazenamento bloqueado
  }
}

export function useArmazenado<T>(chave: string, padrao: T): [T, (novo: T | ((atual: T) => T)) => void] {
  const bruto = useSyncExternalStore(
    inscrever,
    () => ler(chave),
    () => null,
  );
  // O padrão costuma ser um literal recriado a cada render; só o texto salvo decide o valor.
  const valor = useMemo<T>(() => {
    if (bruto === null) return padrao;
    try {
      return JSON.parse(bruto) as T;
    } catch {
      return padrao;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [bruto]);
  const gravar = useCallback(
    (novo: T | ((atual: T) => T)) => {
      const anterior = ler(chave);
      let atual = padrao;
      try {
        if (anterior !== null) atual = JSON.parse(anterior) as T;
      } catch {}
      const proximo = typeof novo === "function" ? (novo as (a: T) => T)(atual) : novo;
      try {
        localStorage.setItem(chave, JSON.stringify(proximo));
      } catch {}
      window.dispatchEvent(new Event(EVENTO));
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [chave],
  );
  return [valor, gravar];
}
