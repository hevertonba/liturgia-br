import { mesmaOrigem, resposta, sessaoAtual } from "@/lib/conta";
import { canais, perfil, pode, podeModerar, podeVer } from "@/lib/comunidade";
import { COROAS_DO_TERCO, encerrarTerco, gravarTerco, presentes, sair, sinalizar, sincronizar, terco } from "@/lib/comunidade-voz";

// Salas de voz: presença e troca de sinais WebRTC. Permissões conferidas a cada pedido.

/** Servidores para atravessar a rede (STUN públicos; TURN opcional, configurado na Vercel). */
function servidoresIce() {
  const lista: { urls: string | string[]; username?: string; credential?: string }[] = [{ urls: ["stun:stun.l.google.com:19302", "stun:stun1.l.google.com:19302"] }];
  if (process.env.TURN_URLS) lista.push({ urls: process.env.TURN_URLS.split(",").map((u) => u.trim()), username: process.env.TURN_USUARIO, credential: process.env.TURN_SENHA });
  return lista;
}

export async function POST(pedido: Request) {
  if (!mesmaOrigem(pedido)) return resposta({ erro: "Origem não permitida." }, 403);
  const s = await sessaoAtual();
  if (!s) return resposta({ erro: "Sua sessão terminou. Entre novamente." }, 401);
  let c: Record<string, unknown>;
  try {
    c = (await pedido.json()) as Record<string, unknown>;
  } catch {
    return resposta({ erro: "Pedido inválido." }, 400);
  }
  try {
    const [eu, lista] = await Promise.all([perfil(s.uid), canais()]);
    if (!eu) return resposta({ erro: "Entre na comunidade primeiro." }, 403);
    if (eu.suspenso) return resposta({ erro: "Sua conta está suspensa pela moderação." }, 403);
    const canal = lista.find((x) => x.id === String(c.canal ?? ""));
    if (!canal || canal.tipo !== "voz" || !podeVer(eu.papel, canal)) return resposta({ erro: "Sala de voz não encontrada." }, 404);
    const podeFalar = pode(eu.papel, canal.quemEscreve);
    const podeTela = podeFalar && pode(eu.papel, canal.quemTransmite);

    switch (c.acao) {
      case "entrar": {
        const agora = await presentes(canal.id);
        if (!agora.some((p) => p.uid === s.uid) && agora.length >= canal.limite) return resposta({ erro: `A sala está cheia (máximo de ${canal.limite} pessoas).` }, 409);
        const r = await sincronizar(canal.id, { uid: s.uid, nome: eu.nome, mudo: !podeFalar, tela: false }, s.token);
        return resposta({ ...r, ice: servidoresIce(), podeFalar, podeTela, moderador: podeModerar(eu.papel) });
      }
      case "sync": {
        const r = await sincronizar(canal.id, { uid: s.uid, nome: eu.nome, mudo: !podeFalar || c.mudo === true, tela: podeTela && c.tela === true }, s.token);
        return resposta(r);
      }
      case "sinal": {
        const tipo = c.tipo === "answer" ? "answer" : c.tipo === "offer" ? "offer" : null;
        const sdp = String(c.sdp ?? "");
        const para = String(c.para ?? "");
        if (!tipo || !sdp || sdp.length > 30_000 || !/^[\w-]{1,128}$/.test(para)) return resposta({ erro: "Sinal inválido." }, 422);
        if (!(await presentes(canal.id)).some((p) => p.uid === para)) return resposta({ erro: "Essa pessoa saiu da sala." }, 404);
        await sinalizar(canal.id, para, { de: s.uid, tipo, sdp }, s.token);
        return resposta({ ok: true });
      }
      case "expulsar": {
        if (!podeModerar(eu.papel)) return resposta({ erro: "Só a moderação remove pessoas da sala." }, 403);
        const alvo = String(c.uid ?? "");
        if (!/^[\w-]{1,128}$/.test(alvo) || alvo === s.uid) return resposta({ erro: "Pessoa inválida." }, 422);
        await sinalizar(canal.id, alvo, { de: s.uid, tipo: "expulso", sdp: "" }, s.token);
        await sair(canal.id, alvo, s.token);
        return resposta({ ok: true });
      }
      case "sair": {
        await sair(canal.id, s.uid, s.token);
        // Sala vazia: encerra o Terço em grupo que estivesse aberto.
        if (!(await presentes(canal.id)).length) await encerrarTerco(canal.id, s.token).catch(() => {});
        return resposta({ ok: true });
      }
      case "terco": {
        const naSala = await presentes(canal.id);
        if (!naSala.some((p) => p.uid === s.uid)) return resposta({ erro: "Entre na sala primeiro." }, 409);
        const atual = await terco(canal.id);
        const condutorPresente = !!atual && naSala.some((p) => p.uid === atual.condutor);
        const souCondutor = atual?.condutor === s.uid;
        const moderador = podeModerar(eu.papel);
        switch (c.op) {
          case "iniciar": {
            if (!podeFalar) return resposta({ erro: "Só quem pode falar nesta sala conduz o Terço." }, 403);
            if (atual && condutorPresente && !souCondutor && !moderador) return resposta({ erro: `${atual.nome} já está conduzindo um Terço.` }, 409);
            const coroa = COROAS_DO_TERCO.find((x) => x === c.coroa);
            if (!coroa) return resposta({ erro: "Escolha os mistérios." }, 422);
            await gravarTerco(canal.id, { condutor: s.uid, nome: eu.nome, coroa, fatima: c.fatima === true, passo: 0, conta: 0 }, s.token);
            break;
          }
          case "mover": {
            if (!atual) return resposta({ erro: "Não há Terço em andamento." }, 404);
            if (!souCondutor && !moderador) return resposta({ erro: "Só quem conduz avança as partes." }, 403);
            const passo = Math.trunc(Number(c.passo));
            const conta = Math.trunc(Number(c.conta));
            if (!(passo >= 0 && passo <= 300) || !(conta >= 0 && conta <= 10)) return resposta({ erro: "Parte inválida." }, 422);
            await gravarTerco(canal.id, { ...atual, passo, conta }, s.token);
            break;
          }
          case "assumir": {
            if (!atual) return resposta({ erro: "Não há Terço em andamento." }, 404);
            if (!podeFalar || (condutorPresente && !moderador)) return resposta({ erro: `${atual.nome} continua conduzindo.` }, 409);
            await gravarTerco(canal.id, { ...atual, condutor: s.uid, nome: eu.nome }, s.token);
            break;
          }
          case "encerrar": {
            if (atual && !souCondutor && !moderador && condutorPresente) return resposta({ erro: "Só quem conduz encerra o Terço." }, 403);
            await encerrarTerco(canal.id, s.token);
            break;
          }
          default:
            return resposta({ erro: "Ação desconhecida." }, 400);
        }
        return resposta({ ok: true, terco: await terco(canal.id) });
      }
      default:
        return resposta({ erro: "Ação desconhecida." }, 400);
    }
  } catch {
    return resposta({ erro: "Não foi possível falar com a sala. Tente novamente." }, 502);
  }
}

/** Quem está em cada sala de voz (para mostrar na lista de canais). */
export async function GET() {
  const s = await sessaoAtual();
  if (!s) return resposta({ erro: "Entre para participar da comunidade." }, 401);
  try {
    const [eu, lista] = await Promise.all([perfil(s.uid), canais()]);
    if (!eu) return resposta({ salas: {} });
    const salas = Object.fromEntries(
      await Promise.all(lista.filter((c) => c.tipo === "voz" && podeVer(eu.papel, c)).map(async (c) => [c.id, (await presentes(c.id)).map((p) => ({ uid: p.uid, nome: p.nome }))] as const)),
    );
    return resposta({ salas });
  } catch {
    return resposta({ salas: {} });
  }
}
