import { revalidateTag } from "next/cache";
import { ADMINS, mesmaOrigem, resposta, sessaoAtual } from "@/lib/conta";
import {
  TAG_PUBLICACOES, excluirPublicacao, mudarEstado, postagensDoBlogger, publicacaoParaEditar, salvarPublicacao, slugLivre, todasAsPublicacoes, validarPublicacao,
} from "@/lib/publicacoes";

// Painel de publicações: só administradores (ADMIN_UIDS), conferido aqui no servidor pela sessão.

async function administrador() {
  const s = await sessaoAtual();
  return s && ADMINS.has(s.uid) ? s : null;
}

export async function GET(pedido: Request) {
  const s = await administrador();
  if (!s) return resposta({ erro: "Acesso restrito à administração." }, 403);
  const id = new URL(pedido.url).searchParams.get("id");
  try {
    if (id) {
      const p = await publicacaoParaEditar(id);
      return p ? resposta({ publicacao: p }) : resposta({ erro: "Publicação não encontrada." }, 404);
    }
    return resposta({ publicacoes: await todasAsPublicacoes() });
  } catch {
    return resposta({ erro: "Não foi possível ler o banco." }, 502);
  }
}

export async function POST(pedido: Request) {
  if (!mesmaOrigem(pedido)) return resposta({ erro: "Origem não permitida." }, 403);
  const s = await administrador();
  if (!s) return resposta({ erro: "Acesso restrito à administração." }, 403);
  let c: Record<string, unknown>;
  try {
    c = (await pedido.json()) as Record<string, unknown>;
  } catch {
    return resposta({ erro: "Pedido inválido." }, 400);
  }
  try {
    const todas = await todasAsPublicacoes();
    const existe = (id: string) => todas.some((p) => p.id === id);
    let retorno: Record<string, unknown> = { ok: true };
    switch (c.acao) {
      case "salvar": {
        const v = validarPublicacao((c.publicacao ?? {}) as Record<string, unknown>);
        if (!v.ok) return resposta({ erro: "Corrija antes de salvar:", erros: v.erros }, 422);
        const idPedido = String(c.id ?? "");
        if (idPedido && !existe(idPedido)) return resposta({ erro: "Publicação não encontrada." }, 404);
        const anterior = todas.find((p) => p.id === idPedido);
        const slug = slugLivre(v.p.slug, idPedido, todas);
        const id = await salvarPublicacao(idPedido || null, { ...v.p, slug }, s.nome || s.email, s.token, anterior?.blogger ? { blogger: anterior.blogger } : {});
        retorno = { ok: true, id, slug };
        break;
      }
      case "estado": {
        const id = String(c.id ?? "");
        if (!existe(id)) return resposta({ erro: "Publicação não encontrada." }, 404);
        await mudarEstado(id, c.estado === "publicado" ? "publicado" : "rascunho", s.token);
        break;
      }
      case "excluir": {
        const id = String(c.id ?? "");
        if (!existe(id)) return resposta({ erro: "Publicação não encontrada." }, 404);
        await excluirPublicacao(id, s.token);
        break;
      }
      case "importarBlogger": {
        // Traz as postagens do Blogger que ainda não foram importadas (pelo endereço antigo).
        const ja = new Set(todas.map((p) => p.blogger).filter(Boolean));
        const novas = (await postagensDoBlogger()).filter((x) => x.blogger && !ja.has(x.blogger));
        const lista = [...todas];
        for (const n of novas) {
          const slug = slugLivre(n.p.slug, "", lista);
          const id = await salvarPublicacao(null, { ...n.p, slug }, "Liturgia.br", s.token, { blogger: n.blogger });
          lista.push({ ...n.p, slug, id, autor: "Liturgia.br", atualizadoEm: Date.now(), blogger: n.blogger });
        }
        retorno = { ok: true, importadas: novas.length };
        break;
      }
      default:
        return resposta({ erro: "Ação desconhecida." }, 400);
    }
    revalidateTag(TAG_PUBLICACOES, { expire: 0 });
    return resposta(retorno);
  } catch (e) {
    const status = (e as { status?: number }).status;
    return resposta({ erro: status === 401 || status === 403 ? "O Firebase recusou a gravação (permissão)." : "Não foi possível salvar agora. Tente novamente." }, 502);
  }
}
