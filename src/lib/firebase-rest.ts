import "server-only";

// Acesso ao Realtime Database do Firebase pela API REST, só no servidor. Substitui o SDK que o
// Blogger carregava no navegador: o visitante fala com as rotas do site, que validam os dados
// antes de gravar.
//
// FIREBASE_DATABASE_URL — endereço do banco (padrão: o mesmo do Blogger).
// FIREBASE_DATABASE_AUTH — opcional: segredo do banco ou token de acesso. Com ele configurado, as
//   regras do Firebase podem passar a negar escrita pública, e só o servidor grava.

const BASE = (process.env.FIREBASE_DATABASE_URL ?? "https://decide-brasil-default-rtdb.firebaseio.com").replace(/\/$/, "");

function endereco(caminho: string, consulta: Record<string, string> = {}) {
  const q = new URLSearchParams(consulta);
  if (process.env.FIREBASE_DATABASE_AUTH) q.set("auth", process.env.FIREBASE_DATABASE_AUTH);
  const s = q.toString();
  return `${BASE}/${caminho}.json${s ? `?${s}` : ""}`;
}

export async function lerUltimos<T>(caminho: string, quantos: number): Promise<Record<string, T>> {
  const r = await fetch(endereco(caminho, { orderBy: '"$key"', limitToLast: String(quantos) }), { cache: "no-store" });
  if (!r.ok) throw new Error(`Firebase respondeu ${r.status}`);
  return ((await r.json()) as Record<string, T> | null) ?? {};
}

export async function acrescentar(caminho: string, valor: unknown): Promise<string> {
  const r = await fetch(endereco(caminho), { method: "POST", body: JSON.stringify(valor), headers: { "Content-Type": "application/json" } });
  if (!r.ok) throw new Error(`Firebase respondeu ${r.status}`);
  return ((await r.json()) as { name: string }).name;
}
