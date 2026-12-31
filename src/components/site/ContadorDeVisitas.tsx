"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import type { Origem } from "@/lib/visitas-tipos";

// Soma uma visita a cada página aberta. O navegador guarda só a data da última visita
// (localStorage "liturgia:visita"), para não contar a mesma pessoa duas vezes no dia ou no mês.
const CHAVE = "liturgia:visita";
let ultima = { pagina: "", quando: 0 };
// Um envio por vez: o seguinte já encontra a data gravada pelo anterior.
let fila: Promise<unknown> = Promise.resolve();

const SITES: [RegExp, Origem][] = [
  [/(^|\.)google\./, "google"],
  [/(^|\.)instagram\.com$/, "instagram"],
  [/(^|\.)(facebook\.com|fb\.com|fb\.me)$/, "facebook"],
  [/(^|\.)(whatsapp\.com|wa\.me)$/, "whatsapp"],
  [/(^|\.)(youtube\.com|youtu\.be)$/, "youtube"],
  [/(^|\.)tiktok\.com$/, "tiktok"],
];
function origem(): Origem {
  try {
    const host = new URL(document.referrer).hostname;
    if (host === location.hostname) return "direto";
    return SITES.find(([r]) => r.test(host))?.[1] ?? "outros";
  } catch {
    return "direto"; // sem referência: digitou, favorito ou aplicativo
  }
}

async function contar(pagina: string) {
  const hoje = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Sao_Paulo", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
  let anterior: string | null;
  try {
    anterior = localStorage.getItem(CHAVE);
  } catch {
    anterior = hoje; // sem armazenamento: soma a página, mas não um visitante novo a cada clique
  }
  const r = await fetch("/api/visitas", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      pagina,
      novoNoDia: anterior !== hoje,
      novoNoMes: anterior?.slice(0, 7) !== hoje.slice(0, 7),
      celular: matchMedia("(pointer: coarse) and (max-width: 820px)").matches,
      origem: origem(),
    }),
    keepalive: true,
  });
  if (r.ok && ((await r.json()) as { ok?: boolean }).ok) localStorage.setItem(CHAVE, hoje);
}

export function ContadorDeVisitas() {
  const pagina = usePathname();
  useEffect(() => {
    const agora = Date.now();
    if (ultima.pagina === pagina && agora - ultima.quando < 2000) return;
    ultima = { pagina, quando: agora };
    fila = fila.then(() => contar(pagina)).catch(() => {}); // a contagem nunca atrapalha a página
  }, [pagina]);
  return null;
}
