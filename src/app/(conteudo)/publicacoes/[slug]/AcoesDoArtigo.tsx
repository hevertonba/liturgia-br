"use client";

import { useState } from "react";
import { useConta } from "@/components/conta/Conta";

// Compartilhar o artigo e, só para administradores conectados, o atalho discreto "Editar".
export function AcoesDoArtigo({ titulo, id }: { titulo: string; id: string }) {
  const { usuario } = useConta();
  const [copiado, setCopiado] = useState(false);
  const url = () => location.href.split("#")[0];
  async function compartilhar() {
    if (navigator.share) {
      try {
        await navigator.share({ title: titulo, url: url() });
        return;
      } catch {
        return;
      }
    }
    await navigator.clipboard?.writeText(url());
    setCopiado(true);
    setTimeout(() => setCopiado(false), 2000);
  }
  return (
    <div className="pb-acoes">
      <a className="pb-botao" href={`https://wa.me/?text=${encodeURIComponent(titulo)}%0A`} onClick={(e) => (e.currentTarget.href = `https://wa.me/?text=${encodeURIComponent(`${titulo}\n${url()}`)}`)} target="_blank" rel="noopener noreferrer">
        WhatsApp
      </a>
      <button type="button" className="pb-botao" onClick={compartilhar}>
        {copiado ? "Link copiado ✓" : "Compartilhar"}
      </button>
      {usuario?.admin ? (
        <a className="pb-editar" href={`/painel/publicacoes?editar=${encodeURIComponent(id)}`}>
          Editar
        </a>
      ) : null}
    </div>
  );
}
