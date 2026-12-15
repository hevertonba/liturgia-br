"use client";

import { useState } from "react";

/** Compartilha o endereço da página (Web Share no celular; senão copia o link). */
export function Compartilhar({ titulo, texto, className = "ed-botao ed-botao--secundario", url }: { titulo: string; texto?: string; className?: string; url?: string }) {
  const [aviso, setAviso] = useState<string | null>(null);
  async function compartilhar() {
    const endereco = url ?? location.href;
    if (navigator.share) {
      try {
        await navigator.share({ title: titulo, text: texto, url: endereco });
      } catch {
        /* cancelado pelo usuário */
      }
      return;
    }
    try {
      await navigator.clipboard.writeText(endereco);
      setAviso("Link copiado");
    } catch {
      setAviso("Não foi possível copiar o link");
    }
    setTimeout(() => setAviso(null), 2000);
  }
  return (
    <button type="button" className={className} onClick={compartilhar}>
      <span aria-live="polite">{aviso ?? "Compartilhar"}</span>
    </button>
  );
}
