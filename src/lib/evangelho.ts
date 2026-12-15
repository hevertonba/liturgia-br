import { cacheLife } from "next/cache";

// Evangelho do dia, da mesma API de liturgia que a página inicial usa. Serve ao canal
// "Liturgia do Dia" da Comunidade e aos lembretes da manhã.

const API = "https://liturgia.up.railway.app/v2/";
export type EvangelhoDoDia = { data: string; dia: string; cor: string; referencia: string; titulo: string; texto: string };

const limpar = (s: unknown) =>
  String(s ?? "")
    .replace(/<br\s*\/?>/gi, " ")
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&quot;/g, '"')
    .replace(/&amp;/g, "&")
    .replace(/\s+/g, " ")
    .trim();
/** Tira os números de versículo grudados no texto ("28“Que…" → "“Que…"). */
export const semNumeros = (s: string) => s.replace(/(^|[\s.,;:!?”’"'])\d{1,3}(?=[“"‘'(A-Za-zÀ-ú])/g, "$1");

/** Data de hoje no Brasil (AAAA-MM-DD), independente do fuso do servidor. */
export function hojeNoBrasil(agora = new Date()) {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "America/Sao_Paulo", year: "numeric", month: "2-digit", day: "2-digit" }).format(agora);
}

export async function evangelhoDoDia(data: string): Promise<EvangelhoDoDia | null> {
  "use cache";
  cacheLife("hours");
  const [ano, mes, dia] = data.split("-").map(Number);
  try {
    const r = await fetch(`${API}?dia=${dia}&mes=${mes}&ano=${ano}`, { signal: AbortSignal.timeout(12_000) });
    if (!r.ok) return null;
    const j = (await r.json()) as { liturgia?: string; cor?: string; leituras?: Record<string, unknown> };
    const bruto = j.leituras?.evangelho;
    const ev = (Array.isArray(bruto) ? bruto[0] : bruto) as Record<string, unknown> | undefined;
    if (!ev || !limpar(ev.texto)) return null;
    return { data, dia: limpar(j.liturgia), cor: limpar(j.cor), referencia: limpar(ev.referencia), titulo: limpar(ev.titulo), texto: limpar(ev.texto) };
  } catch {
    return null;
  }
}
