import "server-only";
import { apagar, gravar, ler, novaChave } from "@/lib/firebase-rest";

// Agenda de encontros da Comunidade (ex.: "Terço na Capela, quinta às 20h"). Criada pela equipe;
// quem quiser recebe um lembrete no celular pouco antes de começar.

const RAIZ = "comunidade/agenda";
const SEMANA = 7 * 86_400_000;

export type Evento = {
  id: string;
  titulo: string;
  descricao: string;
  canal: string | null;
  /** Primeiro início (ms desde 1970). */
  inicio: number;
  duracao: number;
  repetir: "nao" | "semanal";
  criadoPor: string;
};
export type EventoComData = Evento & { proximo: number; agora: boolean };

const txt = (v: unknown, max: number) => String(v ?? "").replace(/\s+/g, " ").trim().slice(0, max);

export function validarEvento(c: Record<string, unknown>): { ok: true; e: Omit<Evento, "id" | "criadoPor"> } | { ok: false; erro: string } {
  const titulo = txt(c.titulo, 80);
  if (titulo.length < 3) return { ok: false, erro: "Dê um título ao encontro." };
  const inicio = Number(c.inicio);
  if (!Number.isFinite(inicio) || inicio < Date.now() - 400 * 86_400_000 || inicio > Date.now() + 400 * 86_400_000) return { ok: false, erro: "Data inválida." };
  const duracao = [15, 30, 45, 60, 90, 120].includes(Number(c.duracao)) ? Number(c.duracao) : 60;
  const canal = c.canal ? txt(c.canal, 40) : null;
  if (canal && !/^[\w-]+$/.test(canal)) return { ok: false, erro: "Canal inválido." };
  return { ok: true, e: { titulo, descricao: txt(c.descricao, 300), canal, inicio, duracao, repetir: c.repetir === "semanal" ? "semanal" : "nao" } };
}

function normalizar(id: string, b: Record<string, unknown>): Evento {
  return {
    id,
    titulo: txt(b.titulo, 80),
    descricao: txt(b.descricao, 300),
    canal: b.canal ? txt(b.canal, 40) : null,
    inicio: Number(b.inicio) || 0,
    duracao: Number(b.duracao) || 60,
    repetir: b.repetir === "semanal" ? "semanal" : "nao",
    criadoPor: txt(b.criadoPor, 128),
  };
}

/** Início da ocorrência atual ou da próxima (null se o encontro único já terminou). */
export function proximaOcorrencia(e: Evento, agora = Date.now()) {
  let inicio = e.inicio;
  const fim = (i: number) => i + e.duracao * 60_000;
  if (e.repetir === "semanal" && fim(inicio) < agora) inicio += Math.ceil((agora - fim(inicio)) / SEMANA) * SEMANA;
  return fim(inicio) < agora ? null : inicio;
}

export async function eventos(agora = Date.now()): Promise<EventoComData[]> {
  const brutos = (await ler<Record<string, Record<string, unknown>>>(RAIZ)) ?? {};
  return Object.entries(brutos)
    .map(([id, b]) => normalizar(id, b))
    .map((e) => ({ e, proximo: proximaOcorrencia(e, agora) }))
    .filter((x): x is { e: Evento; proximo: number } => x.proximo !== null)
    .map(({ e, proximo }) => ({ ...e, proximo, agora: proximo <= agora }))
    .sort((a, b) => a.proximo - b.proximo);
}

export async function evento(id: string) {
  if (!/^[\w-]{6,40}$/.test(id)) return null;
  const b = await ler<Record<string, unknown>>(`${RAIZ}/${id}`);
  return b ? normalizar(id, b) : null;
}

export async function salvarEvento(id: string | null, e: Omit<Evento, "id" | "criadoPor">, criadoPor: string, token: string) {
  const chave = id ?? novaChave();
  await gravar(`${RAIZ}/${chave}`, { ...e, criadoPor, ts: Date.now() }, token);
  return chave;
}
export const apagarEvento = (id: string, token: string) => apagar(`${RAIZ}/${id}`, token);

/** Lista de encontros removidos ou encerrados de vez (para limpar lembretes antigos). */
export async function idsDeEventos() {
  return new Set(Object.keys((await ler<Record<string, unknown>>(RAIZ, { shallow: "true" })) ?? {}));
}
