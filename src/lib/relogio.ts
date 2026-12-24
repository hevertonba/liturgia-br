"use client";

import { useSyncExternalStore } from "react";
import { chaveDe, HORA_DAS_VESPERAS } from "./liturgia-diaria";

// Relógio do aparelho para as páginas ligadas ao dia: atualiza sozinho à meia-noite e às 18h,
// mesmo com a página aberta. No servidor não há "hoje", então o valor começa vazio.
function assinar(avisar: () => void) {
  const t = setInterval(avisar, 30_000);
  document.addEventListener("visibilitychange", avisar);
  return () => {
    clearInterval(t);
    document.removeEventListener("visibilitychange", avisar);
  };
}
/** Data de hoje no aparelho (AAAA-MM-DD). */
export const useHoje = () => useSyncExternalStore<string | null>(assinar, () => chaveDe(new Date()), () => null);
/** Hora cheia no aparelho (0 a 23). */
export const useHora = () => useSyncExternalStore<number | null>(assinar, () => new Date().getHours(), () => null);
/** A partir das 18h o dia 24 de dezembro já é Natal. */
export const useDepoisDasVesperas = () => (useHora() ?? 0) >= HORA_DAS_VESPERAS;
