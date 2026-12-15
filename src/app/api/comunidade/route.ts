import { dentroDoLimite, mesmaOrigem, mudarNome, resposta, sessaoAtual } from "@/lib/conta";
import {
  EMOJIS, LIMITE_TEXTO, apagarMensagem, caminhoDoLocal, canais, conversas, criarCanal, denunciar, editar, enviar, fixada, fixar,
  garantirPerfil, mensagem, mensagens, perfil, podeModerar, privadasDisponiveis, reagir, registrarConversa, salvarPerfil,
} from "@/lib/comunidade";
import { ErroDoBanco } from "@/lib/firebase-rest";

// Comunidade: leitura (GET) e ações (POST). Toda permissão é decidida aqui, a partir da sessão.

const texto = (v: unknown, max: number) =>
  String(v ?? "")
    .replace(/\r\n/g, "\n")
    .replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, "")
    .replace(/\n{4,}/g, "\n\n\n")
    .trim()
    .slice(0, max);

async function contexto() {
  const s = await sessaoAtual();
  if (!s) return null;
  const eu = await garantirPerfil(s.uid, s.nome, s.email, s.token);
  return { s, eu };
}

export async function GET(pedido: Request) {
  const ctx = await contexto().catch(() => undefined);
  if (ctx === undefined) return resposta({ erro: "Comunidade indisponível no momento." }, 502);
  if (!ctx) return resposta({ erro: "Entre para participar da comunidade." }, 401);
  const { s, eu } = ctx;
  const q = new URL(pedido.url).searchParams;
  try {
    if (q.has("inicio"))
      return resposta({ eu: { ...eu, email: s.email }, canais: await canais(), conversas: privadasDisponiveis() ? await conversas(s.uid) : [], privadas: privadasDisponiveis(), emojis: EMOJIS });
    if (q.has("perfil")) {
      const p = await perfil(String(q.get("perfil")));
      return p ? resposta({ perfil: p }) : resposta({ erro: "Perfil não encontrado." }, 404);
    }
    const local = caminhoDoLocal(String(q.get("local") ?? ""), s.uid);
    if (!local) return resposta({ erro: "Local inválido." }, 400);
    if (local.tipo === "privada" && !privadasDisponiveis()) return resposta({ erro: "Mensagens privadas indisponíveis." }, 403);
    if (local.tipo === "canal" && !(await canais()).some((c) => c.id === local.id)) return resposta({ erro: "Canal não encontrado." }, 404);
    return resposta({ mensagens: await mensagens(local.caminho), fixada: local.tipo === "canal" ? await fixada(local.id) : null });
  } catch {
    return resposta({ erro: "Não foi possível carregar." }, 502);
  }
}

export async function POST(pedido: Request) {
  if (!mesmaOrigem(pedido)) return resposta({ erro: "Origem não permitida." }, 403);
  let c: Record<string, unknown>;
  try {
    c = (await pedido.json()) as Record<string, unknown>;
  } catch {
    return resposta({ erro: "Pedido inválido." }, 400);
  }
  const ctx = await contexto().catch(() => undefined);
  if (ctx === undefined) return resposta({ erro: "Comunidade indisponível no momento." }, 502);
  if (!ctx) return resposta({ erro: "Sua sessão terminou. Entre novamente." }, 401);
  const { s, eu } = ctx;
  if (eu.suspenso && c.acao !== "perfil") return resposta({ erro: "Sua conta está suspensa pela moderação." }, 403);
  const moderador = podeModerar(eu.papel);

  try {
    if (c.acao === "perfil") {
      const nome = texto(c.nome, 40).replace(/\s+/g, " ");
      if (nome.length < 2) return resposta({ erro: "O nome precisa ter pelo menos 2 letras." }, 422);
      await salvarPerfil(s.uid, nome, texto(c.bio, 200), s.token);
      await mudarNome(s.token, nome).catch(() => {});
      return resposta({ ok: true });
    }
    if (c.acao === "criarCanal") {
      if (eu.papel !== "admin") return resposta({ erro: "Só a administração cria canais." }, 403);
      const nome = texto(c.nome, 40);
      if (nome.length < 2) return resposta({ erro: "Dê um nome ao canal." }, 422);
      const emoji = [...texto(c.emoji, 8)].slice(0, 2).join("") || "💬";
      const id = await criarCanal({ nome, descricao: texto(c.descricao, 120), emoji, soAdmins: c.soAdmins === true }, s.uid, s.token);
      return resposta({ ok: true, id }, 201);
    }
    if (c.acao === "denunciarUsuario") {
      const alvo = await perfil(String(c.uid ?? ""));
      if (!alvo || alvo.uid === s.uid) return resposta({ erro: "Perfil não encontrado." }, 404);
      if (!dentroDoLimite(`denuncia:${s.uid}`, 10, 60 * 60_000)) return resposta({ erro: "Muitas denúncias em pouco tempo." }, 429);
      await denunciar({ tipo: "usuario", local: "", msg: "", alvo: alvo.uid, alvoNome: alvo.nome, trecho: alvo.bio, por: s.uid, porNome: eu.nome, motivo: texto(c.motivo, 300) }, s.token);
      return resposta({ ok: true });
    }

    // Ações sobre mensagens de um canal ou de uma conversa privada.
    const local = caminhoDoLocal(String(c.local ?? ""), s.uid);
    if (!local) return resposta({ erro: "Local inválido." }, 400);
    if (local.tipo === "privada" && !privadasDisponiveis()) return resposta({ erro: "Mensagens privadas indisponíveis." }, 403);
    const canal = local.tipo === "canal" ? (await canais()).find((x) => x.id === local.id) : null;
    if (local.tipo === "canal" && !canal) return resposta({ erro: "Canal não encontrado." }, 404);
    const id = String(c.id ?? "");
    const alvo = id ? await mensagem(local.caminho, id) : null;
    if (id && !alvo) return resposta({ erro: "Mensagem não encontrada." }, 404);

    switch (c.acao) {
      case "enviar": {
        if (canal?.soAdmins && eu.papel !== "admin") return resposta({ erro: "Só a administração publica neste canal." }, 403);
        const t = texto(c.texto, LIMITE_TEXTO);
        if (!t) return resposta({ erro: "Escreva uma mensagem." }, 422);
        if (!dentroDoLimite(`msg:${s.uid}`, 8, 30_000)) return resposta({ erro: "Calma: muitas mensagens seguidas. Aguarde alguns segundos." }, 429);
        let resp = null;
        if (c.resposta) {
          const original = await mensagem(local.caminho, String(c.resposta));
          if (original) resp = { id: original.id, nome: original.nome, trecho: original.texto.slice(0, 120) };
        }
        if (local.tipo === "privada") {
          const outro = await perfil(local.id);
          if (!outro) return resposta({ erro: "Perfil não encontrado." }, 404);
          await registrarConversa({ uid: s.uid, nome: eu.nome }, { uid: outro.uid, nome: outro.nome }, s.token);
        }
        const novo = await enviar(local.caminho, { uid: s.uid, nome: eu.nome, texto: t, resposta: resp }, s.token);
        return resposta({ ok: true, id: novo }, 201);
      }
      case "editar": {
        if (!alvo || alvo.uid !== s.uid) return resposta({ erro: "Só quem escreveu pode editar." }, 403);
        const t = texto(c.texto, LIMITE_TEXTO);
        if (!t) return resposta({ erro: "A mensagem não pode ficar vazia." }, 422);
        await editar(local.caminho, alvo.id, t, s.token);
        return resposta({ ok: true });
      }
      case "apagar": {
        if (!alvo || (alvo.uid !== s.uid && !(moderador && local.tipo === "canal"))) return resposta({ erro: "Sem permissão para apagar." }, 403);
        await apagarMensagem(local.caminho, alvo.id, s.token);
        return resposta({ ok: true });
      }
      case "reagir": {
        const emoji = String(c.emoji ?? "");
        if (!alvo || !EMOJIS.includes(emoji)) return resposta({ erro: "Reação inválida." }, 422);
        if (!dentroDoLimite(`reacao:${s.uid}`, 30, 60_000)) return resposta({ erro: "Muitas reações seguidas." }, 429);
        await reagir(local.caminho, alvo.id, emoji, s.uid, s.token);
        return resposta({ ok: true });
      }
      case "denunciar": {
        if (!alvo || alvo.uid === s.uid || alvo.sistema) return resposta({ erro: "Não é possível denunciar esta mensagem." }, 422);
        if (!dentroDoLimite(`denuncia:${s.uid}`, 10, 60 * 60_000)) return resposta({ erro: "Muitas denúncias em pouco tempo." }, 429);
        await denunciar(
          { tipo: "mensagem", local: String(c.local), msg: alvo.id, alvo: alvo.uid, alvoNome: alvo.nome, trecho: alvo.texto.slice(0, 300), por: s.uid, porNome: eu.nome, motivo: texto(c.motivo, 300) },
          s.token,
        );
        return resposta({ ok: true });
      }
      case "fixar": {
        if (!moderador || local.tipo !== "canal") return resposta({ erro: "Só a moderação fixa mensagens." }, 403);
        await fixar(local.id, alvo, s.token);
        return resposta({ ok: true });
      }
      default:
        return resposta({ erro: "Ação desconhecida." }, 400);
    }
  } catch (e) {
    if (e instanceof ErroDoBanco && (e.status === 401 || e.status === 403)) return resposta({ erro: "O banco recusou a operação." }, 403);
    return resposta({ erro: "Não foi possível concluir. Tente novamente." }, 502);
  }
}
