import { cacheLife, cacheTag } from "next/cache";
import { gravar, ler } from "@/lib/firebase-rest";

// Player de música sacra da página inicial. A administração escolhe uma playlist do YouTube
// ou monta a própria lista de faixas; a página inicial lê a configuração por /api/player.

export const TAG_PLAYER = "player-inicial";
const NO = "playerInicial";

export type Faixa = { video: string; titulo: string };
export type ConfigPlayer = {
  modo: "playlist" | "faixas";
  playlist: string;
  faixas: Faixa[];
  aleatorio: boolean;
  rotulo: string;
};

// O que a página inicial tocava antes de existir a configuração.
export const PLAYER_PADRAO: ConfigPlayer = {
  modo: "playlist",
  playlist: "PLjn8M2LjejNSNzb4-9wHXJnvDLikiTT_z",
  faixas: [{ video: "j0DWl2D4fOc", titulo: "Canto Gregoriano" }],
  aleatorio: false,
  rotulo: "Canto Gregoriano",
};

export const MAX_FAIXAS = 100;
const ID_VIDEO = /^[\w-]{11}$/;
const ID_PLAYLIST = /^[\w-]{10,64}$/;

/** Aceita o link do vídeo (watch, youtu.be, shorts, embed, music) ou o próprio ID. */
export function idDoVideo(s: string) {
  const t = s.trim();
  if (ID_VIDEO.test(t)) return t;
  return /(?:youtube\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/|live\/)|music\.youtube\.com\/watch\?(?:.*&)?v=|youtu\.be\/)([\w-]{11})/.exec(t)?.[1] ?? "";
}
/** Aceita o link da playlist (…?list=…) ou o próprio ID. */
export function idDaPlaylist(s: string) {
  const t = s.trim();
  const daUrl = /[?&]list=([\w-]+)/.exec(t)?.[1];
  const id = daUrl ?? t;
  return ID_PLAYLIST.test(id) ? id : "";
}

const txt = (v: unknown, max: number) =>
  (typeof v === "string" ? v : "").replace(/[\u0000-\u001f\u007f]/g, " ").replace(/\s+/g, " ").trim().slice(0, max);

function ler_(b: Record<string, unknown> | null): ConfigPlayer {
  if (!b) return PLAYER_PADRAO;
  const faixas = (Array.isArray(b.faixas) ? b.faixas : Object.values((b.faixas ?? {}) as object))
    .map((f) => f as Record<string, unknown>)
    .map((f) => ({ video: idDoVideo(String(f?.video ?? "")), titulo: txt(f?.titulo, 120) }))
    .filter((f) => f.video);
  const playlist = idDaPlaylist(String(b.playlist ?? ""));
  const modo = b.modo === "faixas" && faixas.length ? "faixas" : playlist ? "playlist" : faixas.length ? "faixas" : PLAYER_PADRAO.modo;
  return {
    modo,
    playlist: playlist || (modo === "playlist" ? PLAYER_PADRAO.playlist : ""),
    faixas,
    aleatorio: b.aleatorio === true,
    rotulo: txt(b.rotulo, 60) || PLAYER_PADRAO.rotulo,
  };
}

export async function carregarPlayer(): Promise<ConfigPlayer> {
  "use cache";
  cacheLife("minutes");
  cacheTag(TAG_PLAYER);
  try {
    return ler_(await ler<Record<string, unknown>>(NO));
  } catch {
    return PLAYER_PADRAO;
  }
}

export async function lerPlayerParaPainel(token: string) {
  return ler_(await ler<Record<string, unknown>>(NO, undefined, token));
}

export function validarPlayer(c: Record<string, unknown>): { ok: true; p: ConfigPlayer } | { ok: false; erros: string[] } {
  const erros: string[] = [];
  const modo = c.modo === "faixas" ? "faixas" : "playlist";
  const playlistBruta = txt(c.playlist, 300);
  const playlist = playlistBruta ? idDaPlaylist(playlistBruta) : "";
  if (playlistBruta && !playlist) erros.push("Link da playlist do YouTube inválido (precisa ter “list=”).");
  const brutas = Array.isArray(c.faixas) ? (c.faixas as Record<string, unknown>[]) : [];
  if (brutas.length > MAX_FAIXAS) erros.push(`No máximo ${MAX_FAIXAS} faixas.`);
  const faixas: Faixa[] = [];
  brutas.slice(0, MAX_FAIXAS).forEach((f, i) => {
    const video = idDoVideo(String(f?.video ?? ""));
    if (!video) erros.push(`Faixa ${i + 1}: link do YouTube inválido.`);
    else faixas.push({ video, titulo: txt(f?.titulo, 120) });
  });
  if (modo === "playlist" && !playlist) erros.push("Informe o link da playlist do YouTube.");
  if (modo === "faixas" && !faixas.length) erros.push("Adicione pelo menos uma faixa.");
  if (erros.length) return { ok: false, erros };
  return { ok: true, p: { modo, playlist, faixas, aleatorio: c.aleatorio === true, rotulo: txt(c.rotulo, 60) || PLAYER_PADRAO.rotulo } };
}

export async function salvarPlayer(p: ConfigPlayer, uid: string, token: string) {
  await gravar(NO, { ...p, atualizadoEm: Date.now(), atualizadoPor: uid }, token);
}
