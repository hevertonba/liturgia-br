import { mesmaOrigem, resposta, sessaoAtual } from "@/lib/conta";
import {
  CANAIS_FIXOS, apagarCanal, apagarMensagem, caminhoDoLocal, definirPapel, denuncias, membros, papelDe, podeModerar, reativar, resolverDenuncia, suspender,
  type Papel,
} from "@/lib/comunidade";

// Moderação da Comunidade. Moderadores tratam denúncias e suspendem membros; só administradores
// mudam papéis e apagam canais. Tudo conferido aqui, a partir da sessão.

async function moderador() {
  const s = await sessaoAtual();
  if (!s) return null;
  const papel = await papelDe(s.uid);
  return podeModerar(papel) ? { s, papel } : null;
}

export async function GET() {
  const m = await moderador();
  if (!m) return resposta({ erro: "Acesso restrito à moderação." }, 403);
  try {
    return resposta({ denuncias: await denuncias(), membros: await membros(), papel: m.papel });
  } catch {
    return resposta({ erro: "Não foi possível carregar." }, 502);
  }
}

export async function POST(pedido: Request) {
  if (!mesmaOrigem(pedido)) return resposta({ erro: "Origem não permitida." }, 403);
  const m = await moderador();
  if (!m) return resposta({ erro: "Acesso restrito à moderação." }, 403);
  const { s, papel } = m;
  let c: Record<string, unknown>;
  try {
    c = (await pedido.json()) as Record<string, unknown>;
  } catch {
    return resposta({ erro: "Pedido inválido." }, 400);
  }
  try {
    const uid = String(c.uid ?? "");
    switch (c.acao) {
      case "apagarDenunciada": {
        const d = (await denuncias()).find((x) => x.id === c.denuncia);
        if (!d) return resposta({ erro: "Denúncia não encontrada." }, 404);
        if (d.tipo === "mensagem") {
          // Só mensagens de canais: conversas privadas não são abertas pela moderação.
          const local = d.local.startsWith("c:") ? caminhoDoLocal(d.local, s.uid) : null;
          if (local) await apagarMensagem(local.caminho, d.msg, s.token);
        }
        await resolverDenuncia(d.id, s.token);
        return resposta({ ok: true });
      }
      case "ignorar":
        await resolverDenuncia(String(c.denuncia ?? ""), s.token);
        return resposta({ ok: true });
      case "suspender":
      case "reativar": {
        const alvo = await papelDe(uid);
        if (!uid || uid === s.uid) return resposta({ erro: "Ação inválida." }, 422);
        if (alvo !== "membro" && papel !== "admin") return resposta({ erro: "Só a administração suspende moderadores." }, 403);
        if (alvo === "admin") return resposta({ erro: "Administradores não podem ser suspensos." }, 403);
        await (c.acao === "suspender" ? suspender(uid, s.uid, s.token) : reativar(uid, s.token));
        return resposta({ ok: true });
      }
      case "papel": {
        if (papel !== "admin") return resposta({ erro: "Só a administração muda papéis." }, 403);
        const novo = String(c.papel) as Papel;
        if (!uid || uid === s.uid || !["membro", "moderador", "admin"].includes(novo)) return resposta({ erro: "Ação inválida." }, 422);
        await definirPapel(uid, novo, s.token);
        return resposta({ ok: true });
      }
      case "apagarCanal": {
        if (papel !== "admin") return resposta({ erro: "Só a administração apaga canais." }, 403);
        const id = String(c.canal ?? "");
        if (!/^[\w-]{1,64}$/.test(id) || CANAIS_FIXOS.some((x) => x.id === id)) return resposta({ erro: "Este canal não pode ser apagado." }, 422);
        await apagarCanal(id, s.token);
        return resposta({ ok: true });
      }
      default:
        return resposta({ erro: "Ação desconhecida." }, 400);
    }
  } catch {
    return resposta({ erro: "Não foi possível concluir." }, 502);
  }
}
