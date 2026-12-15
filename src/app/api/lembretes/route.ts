import { dentroDoLimite, mesmaOrigem, resposta, sessaoAtual } from "@/lib/conta";
import { enviarTeste, extrasDe, lerInscricao, pushConfigurado, removerInscricao, salvarExtras, salvarInscricao, validarInscricao } from "@/lib/push";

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
        return resposta({ prefs: i?.prefs ?? null, comConta: !!i?.uid, extras: extrasDe(i) });
      }
      case "extras": {
        const r = await salvarExtras(c);
        if (!r.ok) return resposta({ erro: r.erro }, 422);
        return resposta({ ok: true, extras: r.extras });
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
        if (!endpoint) return resposta({ erro: "Ative os lembretes primeiro." }, 404);
        const r = await enviarTeste(endpoint);
        if (r.ok) return resposta({ ok: true });
        const erros = {
          "nao-configurado": "Os lembretes ainda não foram configurados neste site.",
          "sem-inscricao": "Este aparelho não está inscrito. Toque em Ativar lembretes.",
          expirada: "A inscrição deste aparelho expirou. Toque em Ativar lembretes de novo.",
          recusada: "O serviço de notificações recusou o envio. Desative e ative os lembretes de novo.",
        } as const;
        return resposta({ erro: erros[r.motivo] }, r.motivo === "nao-configurado" ? 503 : 409);
      }
      default:
        return resposta({ erro: "Ação desconhecida." }, 400);
    }
  } catch (e) {
    console.error("[lembretes] falha em", c.acao, e);
    return resposta({ erro: "Não foi possível salvar agora. Tente novamente." }, 502);
  }
}
