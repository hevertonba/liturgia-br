import { apagarEvento, evento, eventos, salvarEvento, validarEvento } from "@/lib/agenda";
import { canais, papelDe, podeModerar, podeVer, type Papel } from "@/lib/comunidade";
import { mesmaOrigem, resposta, sessaoAtual } from "@/lib/conta";

// Agenda de encontros da Comunidade. Leitura aberta (aparece também na página inicial); só a
// equipe (moderação e administração) cria, edita e apaga.

async function visiveis(papel: Papel) {
  const [lista, cs] = await Promise.all([eventos(), canais()]);
  const porId = new Map(cs.map((c) => [c.id, c]));
  return lista
    .filter((e) => !e.canal || (porId.has(e.canal) && podeVer(papel, porId.get(e.canal)!)))
    .map((e) => {
      const c = e.canal ? porId.get(e.canal) : null;
      return { ...e, canalNome: c ? `${c.emoji} ${c.nome}` : null, canalVoz: c?.tipo === "voz" };
    });
}

export async function GET() {
  try {
    const s = await sessaoAtual().catch(() => null);
    const papel: Papel = s ? await papelDe(s.uid) : "membro";
    return resposta({ eventos: (await visiveis(papel)).slice(0, 30), equipe: podeModerar(papel), agora: Date.now() });
  } catch {
    return resposta({ erro: "Não foi possível carregar a agenda." }, 502);
  }
}

export async function POST(pedido: Request) {
  if (!mesmaOrigem(pedido)) return resposta({ erro: "Origem não permitida." }, 403);
  const s = await sessaoAtual();
  if (!s) return resposta({ erro: "Entre na sua conta." }, 401);
  if (!podeModerar(await papelDe(s.uid))) return resposta({ erro: "Só a equipe da Comunidade organiza a agenda." }, 403);
  let c: Record<string, unknown>;
  try {
    c = (await pedido.json()) as Record<string, unknown>;
  } catch {
    return resposta({ erro: "Pedido inválido." }, 400);
  }
  try {
    const id = c.id ? String(c.id) : null;
    if (id && !(await evento(id))) return resposta({ erro: "Encontro não encontrado." }, 404);
    if (c.acao === "apagar") {
      if (!id) return resposta({ erro: "Encontro não encontrado." }, 404);
      await apagarEvento(id, s.token);
      return resposta({ ok: true });
    }
    if (c.acao !== "salvar") return resposta({ erro: "Ação desconhecida." }, 400);
    const v = validarEvento(c);
    if (!v.ok) return resposta({ erro: v.erro }, 422);
    if (v.e.canal && !(await canais()).some((x) => x.id === v.e.canal)) return resposta({ erro: "Canal não encontrado." }, 422);
    const novo = await salvarEvento(id, v.e, s.uid, s.token);
    return resposta({ ok: true, id: novo }, id ? 200 : 201);
  } catch (e) {
    console.error("[agenda]", e);
    return resposta({ erro: "Não foi possível salvar o encontro." }, 502);
  }
}
