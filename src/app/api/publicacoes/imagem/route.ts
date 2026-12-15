import { ADMINS, mesmaOrigem, resposta, sessaoAtual } from "@/lib/conta";
import { salvarImagemDoArtigo, validarImagemDoArtigo } from "@/lib/publicacoes";

// Envio de imagens pelo editor de publicações (só administradores).
export async function POST(pedido: Request) {
  if (!mesmaOrigem(pedido)) return resposta({ erro: "Origem não permitida." }, 403);
  const s = await sessaoAtual();
  if (!s || !ADMINS.has(s.uid)) return resposta({ erro: "Acesso restrito à administração." }, 403);
  const c = (await pedido.json().catch(() => ({}))) as Record<string, unknown>;
  const v = validarImagemDoArtigo(c);
  if (!v.ok) return resposta({ erro: v.erro }, 422);
  try {
    const id = await salvarImagemDoArtigo(v, s.uid, s.token);
    return resposta({ id, url: `/api/publicacoes/imagem/${id}`, w: v.w, h: v.h });
  } catch {
    return resposta({ erro: "Não foi possível enviar a imagem." }, 502);
  }
}
