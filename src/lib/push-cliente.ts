"use client";

// Lembretes no celular a partir de outras páginas (novenas, agenda da Comunidade): usa a mesma
// inscrição de notificações do aparelho que a página /lembretes.

const CHAVE_PUBLICA = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY ?? "";

export type Extras = { novena: { id: string; inicio: string; hora: number } | null; agenda: string[] };

export function pushDisponivel(): "ok" | "ios-instalar" | "sem-suporte" | "sem-chave" {
  if (!CHAVE_PUBLICA) return "sem-chave";
  const ios = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  const instalado = matchMedia("(display-mode: standalone)").matches || (navigator as { standalone?: boolean }).standalone === true;
  if (ios && !instalado) return "ios-instalar";
  if (!("serviceWorker" in navigator) || !("PushManager" in window) || !("Notification" in window)) return "sem-suporte";
  return "ok";
}
export const AVISO_SEM_PUSH = {
  "ios-instalar": "No iPhone, instale o site na Tela de Início (Compartilhar → Adicionar à Tela de Início) e abra por lá para receber lembretes.",
  "sem-suporte": "Este navegador não permite notificações. Tente o Chrome, o Edge ou o Firefox.",
  "sem-chave": "Os lembretes ainda não foram configurados neste site.",
} as const;

function chaveEmBytes(base64: string) {
  const pad = "=".repeat((4 - (base64.length % 4)) % 4);
  const bruto = atob((base64 + pad).replace(/-/g, "+").replace(/_/g, "/"));
  return Uint8Array.from(bruto, (c) => c.charCodeAt(0));
}
async function registro() {
  return (await navigator.serviceWorker.getRegistration("/")) ?? (await navigator.serviceWorker.register("/sw.js", { scope: "/", updateViaCache: "none" }));
}
async function pedir<T>(corpo: Record<string, unknown>): Promise<T> {
  const r = await fetch("/api/lembretes", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(corpo) });
  const j = (await r.json().catch(() => ({}))) as T & { erro?: string };
  if (!r.ok) throw new Error(j.erro ?? "Não foi possível salvar o lembrete.");
  return j;
}

/** Inscrição atual do aparelho, sem pedir permissão (null se não houver). */
export async function inscricaoAtual() {
  if (pushDisponivel() !== "ok" || Notification.permission !== "granted") return null;
  const reg = await navigator.serviceWorker.getRegistration("/");
  return (await reg?.pushManager.getSubscription()) ?? null;
}

/** Lembretes extras deste aparelho (novena e encontros), sem pedir permissão. */
export async function lerExtras(): Promise<Extras> {
  const sub = await inscricaoAtual().catch(() => null);
  if (!sub) return { novena: null, agenda: [] };
  const j = await pedir<{ extras?: Extras }>({ acao: "ler", endpoint: sub.endpoint }).catch(() => ({ extras: undefined }));
  return j.extras ?? { novena: null, agenda: [] };
}

/** Pede permissão se preciso e grava a mudança (novena e/ou um encontro da agenda). */
export async function salvarExtras(mudanca: { novena?: Extras["novena"]; agenda?: { id: string; ativo: boolean } }): Promise<Extras> {
  const suporte = pushDisponivel();
  if (suporte !== "ok") throw new Error(AVISO_SEM_PUSH[suporte]);
  if (Notification.permission === "denied") throw new Error("As notificações estão bloqueadas para este site. Libere nas configurações do navegador.");
  if ((await Notification.requestPermission()) !== "granted") throw new Error("Sem permissão para notificações, o lembrete não pode ser enviado.");
  const reg = await registro();
  await navigator.serviceWorker.ready;
  const sub = (await reg.pushManager.getSubscription()) ?? (await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: chaveEmBytes(CHAVE_PUBLICA) }));
  const j = await pedir<{ extras: Extras }>({ acao: "extras", inscricao: sub.toJSON(), ...mudanca });
  return j.extras;
}
