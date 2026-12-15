import { dentroDoLimite, mesmaOrigem, resposta, sessaoAtual } from "@/lib/conta";
import { perfil } from "@/lib/comunidade";
import { salvarImagem, validarImagem } from "@/lib/comunidade-imagens";

// Envio de imagem da Comunidade (já reduzida pelo navegador). Devolve o id para usar na mensagem ou no perfil.
export async function POST(pedido: Request) {
  if (!mesmaOrigem(pedido)) return resposta({ erro: "Origem não permitida." }, 403);
  const s = await sessaoAtual();
  if (!s) return resposta({ erro: "Sua sessão terminou. Entre novamente." }, 401);
  if (!dentroDoLimite(`imagem:${s.uid}`, 30, 10 * 60_000)) return resposta({ erro: "Muitas imagens em pouco tempo. Aguarde alguns minutos." }, 429);
  let c: Record<string, unknown>;
  try {
    c = (await pedido.json()) as Record<string, unknown>;
  } catch {
    return resposta({ erro: "Imagem grande demais ou inválida." }, 400);
  }
  try {
    const eu = await perfil(s.uid);
    if (!eu) return resposta({ erro: "Entre na comunidade primeiro." }, 403);
    if (eu.suspenso) return resposta({ erro: "Sua conta está suspensa pela moderação." }, 403);
    const v = validarImagem(c);
    if (!v.ok) return resposta({ erro: v.erro }, 422);
    const id = await salvarImagem(s.uid, v, s.token);
    return resposta({ ok: true, id, w: v.w, h: v.h }, 201);
  } catch {
    return resposta({ erro: "Não foi possível enviar a imagem. Tente novamente." }, 502);
  }
}
