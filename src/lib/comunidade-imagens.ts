import "server-only";
import { apagar, gravar, ler, novaChave } from "@/lib/firebase-rest";

// Imagens da Comunidade (anexos de mensagens, fotos e banners de perfil).
// O navegador reduz e recomprime a imagem antes de enviar; aqui o servidor confere o tipo real
// pelos primeiros bytes (só JPEG, PNG e WebP: nada de SVG ou HTML disfarçado), o tamanho e o dono.
// Ficam no banco em base64 e são servidas por /api/comunidade/imagem/<id>, com cache longo.

const RAIZ = "comunidade/imagens";
export type Uso = "mensagem" | "foto" | "banner";
export const LIMITES: Record<Uso, { bytes: number; lado: number }> = {
  mensagem: { bytes: 450 * 1024, lado: 1600 },
  foto: { bytes: 80 * 1024, lado: 400 },
  banner: { bytes: 260 * 1024, lado: 1600 },
};
export type Imagem = { dono: string; uso: Uso; tipo: string; dados: string; w: number; h: number; ts: number };

export function tipoReal(b: Buffer): string | null {
  if (b.length > 3 && b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return "image/jpeg";
  if (b.length > 8 && b.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return "image/png";
  if (b.length > 12 && b.toString("latin1", 0, 4) === "RIFF" && b.toString("latin1", 8, 12) === "WEBP") return "image/webp";
  return null;
}

export function validarImagem(c: Record<string, unknown>): { ok: true; uso: Uso; tipo: string; dados: string; w: number; h: number } | { ok: false; erro: string } {
  const uso = c.uso === "foto" || c.uso === "banner" ? c.uso : c.uso === "mensagem" ? "mensagem" : null;
  if (!uso) return { ok: false, erro: "Uso da imagem inválido." };
  const dados = String(c.dados ?? "").replace(/^data:[^,]*,/, "");
  if (!/^[A-Za-z0-9+/]+={0,2}$/.test(dados)) return { ok: false, erro: "Imagem inválida." };
  const bytes = Buffer.from(dados, "base64");
  const tipo = tipoReal(bytes);
  if (!tipo) return { ok: false, erro: "Envie uma imagem JPG, PNG ou WebP." };
  if (bytes.length > LIMITES[uso].bytes) return { ok: false, erro: "A imagem ficou grande demais. Tente outra." };
  const w = Math.round(Number(c.w)), h = Math.round(Number(c.h));
  if (!(w > 0 && h > 0 && w <= LIMITES[uso].lado && h <= LIMITES[uso].lado)) return { ok: false, erro: "Dimensões da imagem inválidas." };
  return { ok: true, uso, tipo, dados: bytes.toString("base64"), w, h };
}

export async function salvarImagem(dono: string, v: { uso: Uso; tipo: string; dados: string; w: number; h: number }, token: string) {
  const id = novaChave();
  await gravar(`${RAIZ}/${id}`, { dono, ...v, ts: Date.now() }, token);
  return id;
}
export async function lerImagem(id: string): Promise<Imagem | null> {
  if (!/^[\w-]{10,40}$/.test(id)) return null;
  return ler<Imagem>(`${RAIZ}/${id}`);
}
/** Metadados sem os bytes (para conferir dono e uso). */
export async function infoImagem(id: string): Promise<Omit<Imagem, "dados"> | null> {
  if (!/^[\w-]{10,40}$/.test(id)) return null;
  const [dono, uso, w, h] = await Promise.all([ler<string>(`${RAIZ}/${id}/dono`), ler<Uso>(`${RAIZ}/${id}/uso`), ler<number>(`${RAIZ}/${id}/w`), ler<number>(`${RAIZ}/${id}/h`)]);
  return dono ? { dono, uso: uso ?? "mensagem", tipo: "", w: Number(w) || 0, h: Number(h) || 0, ts: 0 } : null;
}
export const apagarImagem = (id: string, token: string) => (/^[\w-]{10,40}$/.test(id) ? apagar(`${RAIZ}/${id}`, token) : Promise.resolve());
