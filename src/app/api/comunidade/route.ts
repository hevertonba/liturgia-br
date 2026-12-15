import { dentroDoLimite, mesmaOrigem, mudarNome, resposta, sessaoAtual } from "@/lib/conta";
import {
  EMOJIS, LIMITE_TEXTO, apagarMensagem, caminhoDoLocal, canais, conversas, criarCanal, denunciar, editar, enviar, fixada, fixar,
  garantirPerfil, mensagem, mensagens, perfil, podeModerar, privadasDisponiveis, reagir, registrarConversa, salvarPerfil,
  atividade, avisos, marcarAvisosLidos, registrarAviso, idDaConversa, pode, podeVer, normalizarConfig, editarCanal, moverCanal,
  fotos, definirImagemDoPerfil, pessoas, buscarMensagens, type Canal,
} from "@/lib/comunidade";
import { apagarImagem, infoImagem } from "@/lib/comunidade-imagens";
import { gravar, ler } from "@/lib/firebase-rest";
import { ErroDoBanco, acrescentar } from "@/lib/firebase-rest";
import { validarVela } from "@/lib/velas";
import { notificar } from "@/lib/push";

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
    if (q.has("inicio")) {
      const [todos, conv, ativ, av, fts] = await Promise.all([
        canais(),
        privadasDisponiveis() ? conversas(s.uid) : Promise.resolve([]),
        atividade().catch(() => ({})),
        avisos(s.uid).catch(() => ({ avisos: [], lidos: 0 })),
        fotos().catch(() => ({})),
      ]);
      const lista = todos.filter((c) => podeVer(eu.papel, c));
      // Atividade por local, no formato que a página usa ("c:canal" e "p:outroUid").
      const porLocal: Record<string, number> = {};
      for (const [k, ts] of Object.entries(ativ as Record<string, number>)) {
        if (!k.startsWith("p_")) porLocal[`c:${k}`] = ts;
        else {
          const [x, y] = k.slice(2).split("__");
          if (x === s.uid || y === s.uid) porLocal[`p:${x === s.uid ? y : x}`] = ts;
        }
      }
      return resposta({ eu: { ...eu, email: s.email }, canais: lista, conversas: conv, privadas: privadasDisponiveis(), emojis: EMOJIS, atividade: porLocal, fotos: fts, ...av });
    }
    if (q.has("pessoas")) return resposta({ pessoas: await pessoas(String(q.get("pessoas") ?? "").slice(0, 40)) });
    if (q.has("buscar")) {
      if (!dentroDoLimite(`busca:${s.uid}`, 20, 60_000)) return resposta({ erro: "Muitas buscas seguidas. Aguarde um pouco." }, 429);
      const termo = String(q.get("buscar") ?? "").slice(0, 60);
      const onde = String(q.get("local") ?? "todos");
      const visiveis = (await canais()).filter((c) => c.tipo === "texto" && podeVer(eu.papel, c));
      let locais: { local: string; caminho: string }[];
      if (onde === "todos") locais = visiveis.map((c) => ({ local: `c:${c.id}`, caminho: caminhoDoLocal(`c:${c.id}`, s.uid)!.caminho }));
      else {
        const l = caminhoDoLocal(onde, s.uid);
        if (!l || (l.tipo === "canal" && !visiveis.some((c) => c.id === l.id))) return resposta({ erro: "Local inválido." }, 400);
        locais = [{ local: onde, caminho: l.caminho }];
      }
      return resposta({ resultados: await buscarMensagens(locais, termo) });
    }
    if (q.has("perfil")) {
      const p = await perfil(String(q.get("perfil")));
      return p ? resposta({ perfil: p }) : resposta({ erro: "Perfil não encontrado." }, 404);
    }
    const local = caminhoDoLocal(String(q.get("local") ?? ""), s.uid);
    if (!local) return resposta({ erro: "Local inválido." }, 400);
    if (local.tipo === "privada" && !privadasDisponiveis()) return resposta({ erro: "Mensagens privadas indisponíveis." }, 403);
    if (local.tipo === "canal") {
      const cn = (await canais()).find((c) => c.id === local.id);
      if (!cn || !podeVer(eu.papel, cn)) return resposta({ erro: "Canal não encontrado." }, 404);
      if (cn.tipo === "voz") return resposta({ mensagens: [], fixada: null });
    }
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
    if (c.acao === "lerAvisos") {
      await marcarAvisosLidos(s.uid, s.token);
      return resposta({ ok: true });
    }
    if (c.acao === "perfil") {
      const nome = texto(c.nome, 40).replace(/\s+/g, " ");
      if (nome.length < 2) return resposta({ erro: "O nome precisa ter pelo menos 2 letras." }, 422);
      await salvarPerfil(s.uid, nome, texto(c.bio, 200), s.token);
      await mudarNome(s.token, nome).catch(() => {});
      return resposta({ ok: true });
    }
    if (c.acao === "imagemDoPerfil") {
      const campo = c.campo === "banner" ? "banner" : c.campo === "foto" ? "foto" : null;
      if (!campo) return resposta({ erro: "Campo inválido." }, 400);
      const novo = c.imagem === null ? null : String(c.imagem ?? "");
      if (novo) {
        const info = await infoImagem(novo);
        if (!info || info.dono !== s.uid || info.uso !== campo) return resposta({ erro: "Imagem inválida." }, 422);
      }
      const anterior = campo === "foto" ? eu.foto : eu.banner;
      await definirImagemDoPerfil(s.uid, campo, novo, s.token);
      if (anterior && anterior !== novo) await apagarImagem(anterior, s.token).catch(() => {});
      return resposta({ ok: true });
    }
    if (c.acao === "criarCanal" || c.acao === "editarCanal" || c.acao === "moverCanal") {
      if (eu.papel !== "admin") return resposta({ erro: "Só a administração configura canais." }, 403);
      if (c.acao === "moverCanal") {
        await moverCanal(String(c.canal ?? ""), c.direcao === -1 ? -1 : 1, s.token);
        return resposta({ ok: true });
      }
      if (c.acao === "editarCanal") {
        const atual = (await canais()).find((x) => x.id === String(c.canal ?? ""));
        if (!atual) return resposta({ erro: "Canal não encontrado." }, 404);
        const cfg = normalizarConfig(c, atual);
        if (cfg.nome.length < 2) return resposta({ erro: "Dê um nome ao canal." }, 422);
        await editarCanal(atual, cfg, s.token);
        return resposta({ ok: true });
      }
      const cfg = normalizarConfig(c);
      if (cfg.nome.length < 2) return resposta({ erro: "Dê um nome ao canal." }, 422);
      const id = await criarCanal(cfg, s.uid, s.token);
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
    const canal: Canal | null | undefined = local.tipo === "canal" ? (await canais()).find((x) => x.id === local.id) : null;
    if (local.tipo === "canal" && (!canal || !podeVer(eu.papel, canal))) return resposta({ erro: "Canal não encontrado." }, 404);
    if (canal?.tipo === "voz") return resposta({ erro: "Este é um canal de voz." }, 422);
    const id = String(c.id ?? "");
    const alvo = id ? await mensagem(local.caminho, id) : null;
    if (id && !alvo) return resposta({ erro: "Mensagem não encontrada." }, 404);

    switch (c.acao) {
      case "enviar": {
        if (canal && !pode(eu.papel, canal.quemEscreve))
          return resposta({ erro: canal.quemEscreve === "admins" ? "Só a administração publica neste canal." : "Só a equipe de moderação publica neste canal." }, 403);
        const t = texto(c.texto, LIMITE_TEXTO);
        let imagem: { id: string; w: number; h: number } | null = null;
        if (c.imagem) {
          if (canal && !canal.imagens) return resposta({ erro: "Este canal não aceita imagens." }, 422);
          const info = await infoImagem(String(c.imagem));
          if (!info || info.dono !== s.uid || info.uso !== "mensagem") return resposta({ erro: "Imagem inválida. Envie de novo." }, 422);
          imagem = { id: String(c.imagem), w: info.w, h: info.h };
        }
        if (!t && !imagem) return resposta({ erro: "Escreva uma mensagem." }, 422);
        if (!dentroDoLimite(`msg:${s.uid}`, 8, 30_000)) return resposta({ erro: "Calma: muitas mensagens seguidas. Aguarde alguns segundos." }, 429);
        // Modo lento (a equipe não tem espera).
        if (canal && canal.intervalo > 0 && eu.papel === "membro") {
          const ultimo = Number(await ler<number>(`comunidade/ultimoEnvio/${canal.id}/${s.uid}`)) || 0;
          const falta = Math.ceil((ultimo + canal.intervalo * 1000 - Date.now()) / 1000);
          if (falta > 0) return resposta({ erro: `Modo lento: aguarde ${falta} s para enviar outra mensagem neste canal.` }, 429);
        }
        // Intenção que também vira vela no Velário (só no canal de intenções).
        let vela: Record<string, string | number> | null = null;
        if (c.vela === true) {
          if (local.id !== "oracoes" || local.tipo !== "canal") return resposta({ erro: "Velas só a partir do canal Intenções e Orações." }, 422);
          const v = validarVela({ nome: eu.nome, cidade: c.cidade, uf: c.uf, intencao: t });
          if (!v.ok) return resposta({ erro: v.erro }, 422);
          vela = v.registro;
        }
        let resp: { id: string; nome: string; trecho: string; uid?: string } | null = null;
        let autorOriginal: string | null = null;
        if (c.resposta) {
          const original = await mensagem(local.caminho, String(c.resposta));
          if (original) {
            resp = { id: original.id, nome: original.nome, trecho: (original.texto || (original.imagem ? "📷 Imagem" : "")).slice(0, 120), uid: original.uid };
            if (!original.sistema && original.uid !== s.uid) autorOriginal = original.uid;
          }
        }
        let destinatario: string | null = null;
        if (local.tipo === "privada") {
          const outro = await perfil(local.id);
          if (!outro) return resposta({ erro: "Perfil não encontrado." }, 404);
          await registrarConversa({ uid: s.uid, nome: eu.nome }, { uid: outro.uid, nome: outro.nome }, s.token);
          destinatario = outro.uid;
        }
        const chave = local.tipo === "canal" ? local.id : `p_${idDaConversa(s.uid, local.id)}`;
        // Menções (@nome): só em canais, até 10 pessoas que existem, veem o canal e estão no texto.
        const mencoes: Record<string, string> = {};
        if (canal && Array.isArray(c.mencoes) && t) {
          const ids = [...new Set((c.mencoes as unknown[]).map(String))].filter((u) => /^[\w-]{1,128}$/.test(u) && u !== s.uid).slice(0, 10);
          const perfis = await Promise.all(ids.map((u) => perfil(u).catch(() => null)));
          for (const p of perfis)
            if (p && !p.suspenso && podeVer(p.papel, canal) && t.toLowerCase().includes(`@${p.nome.toLowerCase()}`)) mencoes[p.uid] = p.nome;
        }
        const novo = await enviar(local.caminho, { uid: s.uid, nome: eu.nome, texto: t, resposta: resp, imagem, mencoes }, s.token, chave);
        if (canal && canal.intervalo > 0) await gravar(`comunidade/ultimoEnvio/${canal.id}/${s.uid}`, Date.now(), s.token).catch(() => {});

        // Avisos: quem foi respondido e quem recebeu mensagem privada (no site e, se ativou, no celular).
        const trecho = (t || "📷 Imagem").slice(0, 140);
        const alvos: { uid: string; tipo: "resposta" | "privada" | "mencao"; localDoAlvo: string }[] = [];
        if (destinatario) alvos.push({ uid: destinatario, tipo: "privada", localDoAlvo: `p:${s.uid}` });
        if (autorOriginal && autorOriginal !== destinatario) alvos.push({ uid: autorOriginal, tipo: "resposta", localDoAlvo: String(c.local) });
        for (const uid of Object.keys(mencoes)) if (!alvos.some((a) => a.uid === uid)) alvos.push({ uid, tipo: "mencao", localDoAlvo: String(c.local) });
        await Promise.all(
          alvos.map(async (a) => {
            await registrarAviso(a.uid, { tipo: a.tipo, local: a.localDoAlvo, msg: novo, de: s.uid, deNome: eu.nome, trecho }, s.token).catch(() => {});
            await notificar(a.uid, "comunidade", {
              titulo: a.tipo === "privada" ? `Mensagem de ${eu.nome}` : a.tipo === "mencao" ? `${eu.nome} mencionou você` : `${eu.nome} respondeu você`,
              corpo: trecho,
              url: `/comunidade?local=${encodeURIComponent(a.localDoAlvo)}&msg=${novo}`,
              tag: `comunidade-${a.localDoAlvo}`,
            }).catch(() => {});
          }),
        );

        let velaAcesa = false;
        if (vela) velaAcesa = await acrescentar("velas_v4_final", vela).then(() => true).catch(() => false);
        return resposta({ ok: true, id: novo, vela: velaAcesa }, 201);
      }
      case "editar": {
        if (!alvo || alvo.uid !== s.uid) return resposta({ erro: "Só quem escreveu pode editar." }, 403);
        const t = texto(c.texto, LIMITE_TEXTO);
        if (!t && !alvo.imagem) return resposta({ erro: "A mensagem não pode ficar vazia." }, 422);
        await editar(local.caminho, alvo.id, t, s.token);
        return resposta({ ok: true });
      }
      case "apagar": {
        if (!alvo || (alvo.uid !== s.uid && !(moderador && local.tipo === "canal"))) return resposta({ erro: "Sem permissão para apagar." }, 403);
        await apagarMensagem(local.caminho, alvo.id, s.token);
        if (alvo.imagem) await apagarImagem(alvo.imagem.id, s.token).catch(() => {});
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
