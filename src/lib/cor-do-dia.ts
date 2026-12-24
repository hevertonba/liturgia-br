"use client";

import { useEffect } from "react";
import { corLiturgica } from "./liturgia-diaria";

/**
 * Como na página inicial: a cor litúrgica do dia vale para a página toda, inclusive cabeçalho e
 * rodapé. Ao sair da página, volta o verde do site.
 */
export function useCorDoDia(nome: string | null | undefined) {
  useEffect(() => {
    if (!nome) return;
    const { hex, rgb } = corLiturgica(nome);
    const estilo = document.documentElement.style;
    estilo.setProperty("--liturgica", hex);
    estilo.setProperty("--liturgica-rgb", rgb);
    return () => {
      estilo.removeProperty("--liturgica");
      estilo.removeProperty("--liturgica-rgb");
    };
  }, [nome]);
}
