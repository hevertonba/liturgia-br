import { dentroDoLimite, mesmaOrigem, resposta, sessaoAtual } from "@/lib/conta";
import { idDaInscricao, lerInscricao, pushConfigurado, removerInscricao, salvarInscricao, validarInscricao } from "@/lib/push";
import webpush from "web-push";

// Lembretes no celular: o aparelho envia a própria inscrição de push e as preferências.
// Sem cadastro; a conta só é usada (se houver) para os avisos da Comunidade.

export async function POST(pedido: Request) {
  if (!mesmaOrigem(pedido)) return resposta({ erro: "Origem não permitida." }, 403);
  if (!pushConfigurado()) return resposta({ erro: "Os lembretes ainda não foram configurados neste site." }, 503);
  const ip = pedido.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  if (!dentroDoLimite(`lembretes:${ip}`, 30, 10 * 60_000)) return resposta({ erro: "Muitas tentativas. Aguarde alguns minutos." }, 429);
  let c: Record<string, unknown>;
  try {
    c = (await pedido.json()) as Record<string, unknown>;
  } catch {
    return resposta({ erro: "Pedido inválido." }, 400);
  }
  try {
    const endpoint = String(c.endpoint ?? (c.inscricao as { endpoint?: string } | undefined)?.endpoint ?? "");
    switch (c.acao) {
      case "ler": {
        const i = endpoint ? await lerInscricao(endpoint) : null;
        return resposta({ prefs: i?.prefs ?? null, comConta: !!i?.uid });
      }
      case "salvar": {
        const v = validarInscricao(c);
        if (!v.ok) return resposta({ erro: v.erro }, 422);
        const sessao = v.i.prefs.comunidade ? await sessaoAtual() : null;
        if (v.i.prefs.comunidade && !sessao) return resposta({ erro: "Entre na sua conta da Comunidade para receber os avisos de lá." }, 401);
        await salvarInscricao(v.i, sessao?.uid ?? null);
        return resposta({ ok: true });
      }
      case "remover": {
        if (endpoint) await removerInscricao(endpoint);
        return resposta({ ok: true });
      }
      case "testar": {
        if (!dentroDoLimite(`lembretes-teste:${ip}`, 3, 10 * 60_000)) return resposta({ erro: "Você já fez 3 testes nos últimos 10 minutos. Aguarde alguns minutos para testar de novo." }, 429);
        const i = endpoint ? await lerInscricao(endpoint) : null;
        if (!i) return resposta({ erro: "Ative os lembretes primeiro." }, 404);
        await webpush.sendNotification(
          { endpoint: i.endpoint, keys: i.keys },
          JSON.stringify({ title: "Liturgia.br", body: "Pronto! Os lembretes estão funcionando neste aparelho. 🙏", url: "/lembretes", tag: `teste-${idDaInscricao(endpoint)}` }),
          { TTL: 600, urgency: "high" },
        );
        return resposta({ ok: true });
      }
      default:
        return resposta({ erro: "Ação desconhecida." }, 400);
    }
  } catch {
    return resposta({ erro: "Não foi possível salvar agora. Tente novamente." }, 502);
  }
}
