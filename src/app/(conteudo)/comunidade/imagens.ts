// Prepara imagens no navegador antes de enviar: reduz, recorta (foto quadrada, banner 3:1) e
// recomprime em WebP (ou JPEG, se o navegador não gerar WebP) até caber no limite do servidor.

export type Uso = "mensagem" | "foto" | "banner" | "artigo";
const ALVO: Record<Uso, { w: number; h: number; recorte: boolean; bytes: number }> = {
  mensagem: { w: 1600, h: 1600, recorte: false, bytes: 440 * 1024 },
  foto: { w: 400, h: 400, recorte: true, bytes: 78 * 1024 },
  banner: { w: 1500, h: 500, recorte: true, bytes: 250 * 1024 },
  artigo: { w: 1800, h: 1800, recorte: false, bytes: 680 * 1024 },
};
export const urlDaImagem = (id: string) => `/api/comunidade/imagem/${encodeURIComponent(id)}`;

async function carregar(arquivo: Blob): Promise<ImageBitmap | HTMLImageElement> {
  if ("createImageBitmap" in window) {
    try {
      return await createImageBitmap(arquivo, { imageOrientation: "from-image" });
    } catch {
      /* cai no <img> abaixo */
    }
  }
  const url = URL.createObjectURL(arquivo);
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    return img;
  } finally {
    URL.revokeObjectURL(url);
  }
}
const paraBlob = (c: HTMLCanvasElement, tipo: string, q: number) => new Promise<Blob | null>((ok) => c.toBlob(ok, tipo, q));
const paraBase64 = (b: Blob) =>
  new Promise<string>((ok, erro) => {
    const r = new FileReader();
    r.onload = () => ok(String(r.result).replace(/^data:[^,]*,/, ""));
    r.onerror = () => erro(new Error("Não foi possível ler a imagem."));
    r.readAsDataURL(b);
  });

export async function prepararImagem(arquivo: File | Blob, uso: Uso): Promise<{ dados: string; w: number; h: number; previa: string }> {
  if (!/^image\//.test(arquivo.type)) throw new Error("Escolha um arquivo de imagem.");
  if (arquivo.size > 25 * 1024 * 1024) throw new Error("Imagem grande demais (máximo de 25 MB).");
  const img = await carregar(arquivo).catch(() => {
    throw new Error("Não foi possível abrir esta imagem.");
  });
  const ow = "naturalWidth" in img ? img.naturalWidth : img.width;
  const oh = "naturalHeight" in img ? img.naturalHeight : img.height;
  const alvo = ALVO[uso];
  // Área de origem: recorte central na proporção desejada (foto e banner) ou a imagem inteira.
  let sx = 0, sy = 0, sw = ow, sh = oh;
  if (alvo.recorte) {
    const prop = alvo.w / alvo.h;
    if (ow / oh > prop) {
      sw = Math.round(oh * prop);
      sx = Math.round((ow - sw) / 2);
    } else {
      sh = Math.round(ow / prop);
      sy = Math.round((oh - sh) / 2);
    }
  }
  let escala = Math.min(1, alvo.w / sw, alvo.h / sh);
  const canvas = document.createElement("canvas");
  for (let tentativa = 0; tentativa < 6; tentativa++) {
    canvas.width = Math.max(1, Math.round(sw * escala));
    canvas.height = Math.max(1, Math.round(sh * escala));
    const ctx = canvas.getContext("2d")!;
    ctx.fillStyle = "#fff"; // fundo branco para PNG transparente virar JPEG sem preto
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, sx, sy, sw, sh, 0, 0, canvas.width, canvas.height);
    for (const q of [0.85, 0.75, 0.62, 0.5]) {
      let blob = await paraBlob(canvas, "image/webp", q);
      if (!blob || blob.type !== "image/webp") blob = await paraBlob(canvas, "image/jpeg", q);
      if (blob && blob.size <= alvo.bytes) return { dados: await paraBase64(blob), w: canvas.width, h: canvas.height, previa: URL.createObjectURL(blob) };
    }
    escala *= 0.75;
  }
  throw new Error("Não foi possível reduzir esta imagem o suficiente.");
}

export async function enviarImagem(preparada: { dados: string; w: number; h: number }, uso: Uso): Promise<{ id: string; w: number; h: number }> {
  const r = await fetch("/api/comunidade/imagem", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ uso, dados: preparada.dados, w: preparada.w, h: preparada.h }) });
  const j = (await r.json().catch(() => ({}))) as { id?: string; w?: number; h?: number; erro?: string };
  if (!r.ok || !j.id) throw new Error(j.erro ?? "Não foi possível enviar a imagem.");
  return { id: j.id, w: j.w ?? preparada.w, h: j.h ?? preparada.h };
}
