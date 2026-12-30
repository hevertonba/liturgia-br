import { revalidateTag } from "next/cache";
import { ADMINS, mesmaOrigem, resposta, sessaoAtual } from "@/lib/conta";
import { ErroDoBanco, novaChave } from "@/lib/firebase-rest";
import { CHAVE_DA_AGENDA } from "@/app/(conteudo)/musicas-para-missa/dados";
import {
  LIMITE_DA_IMPORTACAO, TAG, carregarParaPainel, chaveLivre, excluirAgenda, excluirMusica, gravarImportacao, prepararImportacao, restaurar, salvarAgenda, salvarMusica, validarAgenda, validarMusica,
} from "@/lib/musicas";
import { TAG_PLAYER, lerPlayerParaPainel, salvarPlayer, validarPlayer } from "@/lib/player";

// Painel administrativo de Músicas para Missa. Só administradores (lista ADMIN_UIDS, conferida aqui
// no servidor a partir da sessão). As gravações usam o token da própria pessoa, então as regras do
// Firebase continuam valendo como no Blogger.

async function administrador() {
  const s = await sessaoAtual();
  return s && ADMINS.has(s.uid) ? s : null;
}

export async function GET() {
  const s = await administrador();
  if (!s) return resposta({ erro: "Acesso restrito à administração." }, 403);
  try {
    const [{ musicas, agenda, brutos }, player] = await Promise.all([carregarParaPainel(s.token), lerPlayerParaPainel(s.token)]);
    return resposta({ musicas, agenda, player, backup: { version: 3, exportedAt: new Date().toISOString(), ...brutos } });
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
    if (c.acao === "salvarPlayer") {
      const v = validarPlayer((c.player ?? {}) as Record<string, unknown>);
      if (!v.ok) return resposta({ erro: "Corrija o player:", erros: v.erros }, 422);
      await salvarPlayer(v.p, s.uid, s.token);
      revalidateTag(TAG_PLAYER, { expire: 0 });
      return resposta({ ok: true, player: v.p });
    }
    const { musicas, agenda, brutos } = await carregarParaPainel(s.token);
    const idsExistentes = new Set(musicas.map((m) => m.id));
    let retorno: Record<string, unknown> = { ok: true };
    switch (c.acao) {
      case "salvarMusica": {
        const v = validarMusica((c.musica ?? {}) as Record<string, unknown>);
        if (!v.ok) return resposta({ erro: "Preencha ou corrija:", erros: v.erros }, 422);
        const idPedido = String(c.id ?? "");
        if (idPedido && !idsExistentes.has(idPedido)) return resposta({ erro: "Música não encontrada." }, 404);
        const id = idPedido || novaChave();
        await salvarMusica(id, v.m, brutos.musicasParaMissa[id] as Record<string, unknown> | undefined, s.uid, s.token);
        retorno = { ok: true, id };
        break;
      }
      case "excluirMusica": {
        const id = String(c.id ?? "");
        if (!idsExistentes.has(id)) return resposta({ erro: "Música não encontrada." }, 404);
        await excluirMusica(id, agenda, brutos.agendaMissa as Record<string, Record<string, unknown>>, s.token);
        break;
      }
      case "salvarAgenda": {
        const v = validarAgenda((c.agenda ?? {}) as Record<string, unknown>, idsExistentes);
        if (!v.ok) return resposta({ erro: "Preencha ou corrija:", erros: v.erros }, 422);
        const anterior = agenda.find((a) => a.id === c.anterior)?.id ?? null;
        if (c.anterior && !anterior) return resposta({ erro: "Esta agenda não existe mais. Recarregue o painel." }, 404);
        const id = anterior?.startsWith(v.a.data) ? anterior : chaveLivre(v.a.data, new Set(agenda.map((a) => a.id)));
        if (!id) return resposta({ erro: "Este dia já tem o máximo de celebrações." }, 422);
        const bruto = (anterior ? brutos.agendaMissa[anterior] : undefined) as Record<string, unknown> | undefined;
        await salvarAgenda(id, v.a, anterior, bruto, s.uid, s.email, s.token);
        break;
      }
      case "excluirAgenda": {
        const id = String(c.id ?? "");
        if (!agenda.some((a) => a.id === id)) return resposta({ erro: "Agenda não encontrada." }, 404);
        await excluirAgenda(id, s.token);
        break;
      }
      case "importar": {
        const b = (c.arquivo ?? {}) as Record<string, unknown>;
        const ms = b.musicas ?? [], as = b.agendas ?? [];
        if (!Array.isArray(ms) || !Array.isArray(as) || !(ms.length + as.length))
          return resposta({ erro: "Este arquivo não é de importação de músicas." }, 422);
        if (ms.length > LIMITE_DA_IMPORTACAO.musicas || as.length > LIMITE_DA_IMPORTACAO.agendas)
          return resposta({ erro: `Importe no máximo ${LIMITE_DA_IMPORTACAO.musicas} músicas por vez.` }, 422);
        const { resumo, mudancas } = prepararImportacao(
          { musicas: ms, agendas: as }, { musicas, agenda }, { rascunho: c.rascunho === true, uid: s.uid, email: s.email },
        );
        if (c.confirmar !== true) return resposta({ ok: true, resumo });
        if (Object.keys(mudancas).length) await gravarImportacao(mudancas, s.token);
        retorno = { ok: true, resumo };
        break;
      }
      case "restaurar": {
        const b = (c.backup ?? {}) as Record<string, unknown>;
        const m = b.musicasParaMissa, a = b.agendaMissa;
        const objeto = (x: unknown) => !!x && typeof x === "object" && !Array.isArray(x);
        if (!objeto(m) || !objeto(a)) return resposta({ erro: "Arquivo de backup em formato inválido." }, 422);
        const chaveValida = (k: string) => /^[\w-]{1,64}$/.test(k);
        if (!Object.keys(m as object).every(chaveValida) || !Object.keys(a as object).every((k) => CHAVE_DA_AGENDA.test(k)))
          return resposta({ erro: "Arquivo de backup com chaves inválidas." }, 422);
        await restaurar(m as Record<string, unknown>, a as Record<string, unknown>, s.token);
        break;
      }
      default:
        return resposta({ erro: "Ação desconhecida." }, 400);
    }
    revalidateTag(TAG, { expire: 0 });
    return resposta(retorno);
  } catch (e) {
    if (e instanceof ErroDoBanco && (e.status === 401 || e.status === 403))
      return resposta({ erro: "O Firebase recusou a gravação. Confira as regras do banco para esta conta." }, 403);
    return resposta({ erro: "Não foi possível salvar. Tente novamente." }, 502);
  }
}
