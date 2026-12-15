import "server-only";
import { acrescentar, apagar, atualizar, gravar, ler } from "@/lib/firebase-rest";

// Salas de voz da Comunidade. O áudio e a tela vão direto de um aparelho a outro (WebRTC);
// o servidor só guarda quem está na sala e repassa as mensagens de apresentação (ofertas e
// respostas SDP) entre os participantes. Cada pessoa sincroniza a cada ~1,5 s enquanto está na sala.

const RAIZ = "comunidade/voz";
const EXPIRA = 20_000; // sem sinal por 20 s = saiu da sala

export type Presente = { uid: string; nome: string; mudo: boolean; tela: boolean; desde: number; ts: number };
export type Sinal = { id: string; de: string; tipo: "offer" | "answer" | "expulso"; sdp: string; ts: number };

type Bruto = Record<string, unknown>;
const lerPresentes = (b: Record<string, Bruto> | null): Presente[] =>
  Object.entries(b ?? {}).map(([uid, p]) => ({
    uid,
    nome: String(p?.nome ?? "Membro").slice(0, 40),
    mudo: p?.mudo === true,
    tela: p?.tela === true,
    desde: Number(p?.desde) || 0,
    ts: Number(p?.ts) || 0,
  }));

export async function presentes(canal: string): Promise<Presente[]> {
  return lerPresentes(await ler<Record<string, Bruto>>(`${RAIZ}/${canal}/presentes`)).filter((p) => Date.now() - p.ts < EXPIRA);
}

/** Atualiza a presença de quem está na sala, entrega os sinais pendentes e limpa quem sumiu. */
export async function sincronizar(canal: string, eu: { uid: string; nome: string; mudo: boolean; tela: boolean }, token: string) {
  const base = `${RAIZ}/${canal}`;
  const [brutos, sinaisBrutos] = await Promise.all([ler<Record<string, Bruto>>(`${base}/presentes`), ler<Record<string, Bruto>>(`${base}/sinais/${eu.uid}`)]);
  const todos = lerPresentes(brutos);
  const anterior = todos.find((p) => p.uid === eu.uid);
  const agora = Date.now();
  await gravar(`${base}/presentes/${eu.uid}`, { nome: eu.nome, mudo: eu.mudo, tela: eu.tela, desde: anterior?.desde ?? agora, ts: agora }, token);
  const sumiram = todos.filter((p) => p.uid !== eu.uid && agora - p.ts >= EXPIRA);
  if (sumiram.length) await atualizar(`${base}/presentes`, Object.fromEntries(sumiram.map((p) => [p.uid, null])), token).catch(() => {});
  const sinais: Sinal[] = Object.entries(sinaisBrutos ?? {})
    .map(([id, x]) => ({ id, de: String(x?.de ?? ""), tipo: (["offer", "answer", "expulso"].includes(String(x?.tipo)) ? x.tipo : "offer") as Sinal["tipo"], sdp: String(x?.sdp ?? ""), ts: Number(x?.ts) || 0 }))
    .filter((x) => agora - x.ts < 60_000)
    .sort((a, b) => a.ts - b.ts);
  if (sinaisBrutos) await atualizar(`${base}/sinais/${eu.uid}`, Object.fromEntries(Object.keys(sinaisBrutos).map((k) => [k, null])), token).catch(() => {});
  const lista = todos.filter((p) => p.uid === eu.uid || agora - p.ts < EXPIRA).map((p) => (p.uid === eu.uid ? { ...p, ...eu, ts: agora, desde: anterior?.desde ?? agora } : p));
  if (!anterior) lista.push({ ...eu, desde: agora, ts: agora });
  return { presentes: lista.sort((a, b) => a.desde - b.desde), sinais };
}

export const sinalizar = (canal: string, para: string, s: Omit<Sinal, "id" | "ts">, token: string) => acrescentar(`${RAIZ}/${canal}/sinais/${para}`, { ...s, ts: Date.now() }, token);
export const sair = (canal: string, uid: string, token: string) => apagar(`${RAIZ}/${canal}/presentes/${uid}`, token);
