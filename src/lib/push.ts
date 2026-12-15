import "server-only";
import { createHash } from "node:crypto";
import webpush from "web-push";
import { apagar, atualizar, gravar, ler } from "@/lib/firebase-rest";
import { diaLiturgico } from "@/lib/calendario-liturgico";
import { evangelhoDoDia, hojeNoBrasil, semNumeros } from "@/lib/evangelho";

// Lembretes no celular (Web Push). Cada aparelho que ativa os lembretes guarda aqui a sua
// inscrição (endereço do serviço de push do navegador + chaves) e o que quer receber.
// Nenhum dado pessoal é pedido; o uid só existe para avisos da Comunidade de quem entrou na conta.

const RAIZ = "lembretes";
export const HORAS = {
  laudes: { hora: 6, nome: "Laudes", sub: "Oração da manhã" },
  tercia: { hora: 9, nome: "Tércia", sub: "Hora média" },
  sexta: { hora: 12, nome: "Sexta", sub: "Oração do meio-dia" },
  noa: { hora: 15, nome: "Noa", sub: "Hora nona" },
  vesperas: { hora: 18, nome: "Vésperas", sub: "Oração da tarde" },
  completas: { hora: 21, nome: "Completas", sub: "Oração da noite" },
} as const;
export type Hora = keyof typeof HORAS;
export const HORARIOS_EVANGELHO = [5, 6, 7, 8, 9];
export const HORARIOS_ANGELUS = [6, 12, 18];

export type Preferencias = { evangelho: number | null; angelus: number[]; horas: Hora[]; comunidade: boolean };
export type Inscricao = { endpoint: string; keys: { p256dh: string; auth: string }; prefs: Preferencias; uid?: string };
export type Mensagem = { titulo: string; corpo: string; url: string; tag: string };

export function pushConfigurado() {
  return !!(process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY && process.env.VAPID_PRIVATE_KEY);
}
let configurado = false;
function configurar() {
  if (configurado || !pushConfigurado()) return configurado;
  const assunto = process.env.VAPID_SUBJECT || "https://liturgiabr.vercel.app";
  webpush.setVapidDetails(assunto.startsWith("http") || assunto.startsWith("mailto:") ? assunto : `mailto:${assunto}`, process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY!, process.env.VAPID_PRIVATE_KEY!);
  configurado = true;
  return true;
}

export const idDaInscricao = (endpoint: string) => createHash("sha256").update(endpoint).digest("hex").slice(0, 32);

/* ---------- validação ---------- */
export function validarInscricao(c: Record<string, unknown>): { ok: true; i: Inscricao } | { ok: false; erro: string } {
  const sub = (c.inscricao ?? {}) as { endpoint?: unknown; keys?: { p256dh?: unknown; auth?: unknown } };
  const endpoint = String(sub.endpoint ?? "");
  // Só serviços de push conhecidos (evita usar o site para mandar pedidos a endereços quaisquer).
  let host = "";
  try {
    const u = new URL(endpoint);
    if (u.protocol !== "https:") throw new Error();
    host = u.hostname;
  } catch {
    return { ok: false, erro: "Inscrição inválida." };
  }
  const conhecidos = [/\.googleapis\.com$/, /\.mozilla\.com$/, /\.mozaws\.net$/, /\.push\.apple\.com$/, /\.notify\.windows\.com$/, /^wns2-.*\.windows\.com$/];
  if (!conhecidos.some((r) => r.test(host)) || endpoint.length > 1000) return { ok: false, erro: "Serviço de notificação não reconhecido." };
  const p256dh = String(sub.keys?.p256dh ?? ""), auth = String(sub.keys?.auth ?? "");
  if (!/^[\w-]{20,200}$/.test(p256dh) || !/^[\w-]{10,100}$/.test(auth)) return { ok: false, erro: "Inscrição inválida." };

  const p = (c.prefs ?? {}) as Record<string, unknown>;
  const evangelho = HORARIOS_EVANGELHO.includes(Number(p.evangelho)) ? Number(p.evangelho) : null;
  const angelus = Array.isArray(p.angelus) ? HORARIOS_ANGELUS.filter((h) => (p.angelus as unknown[]).map(Number).includes(h)) : [];
  const horas = Array.isArray(p.horas) ? (Object.keys(HORAS) as Hora[]).filter((h) => (p.horas as unknown[]).includes(h)) : [];
  return { ok: true, i: { endpoint, keys: { p256dh, auth }, prefs: { evangelho, angelus, horas, comunidade: p.comunidade === true } } };
}

/* ---------- inscrições ---------- */
export async function salvarInscricao(i: Inscricao, uid: string | null) {
  const id = idDaInscricao(i.endpoint);
  const anterior = await ler<{ uid?: string; criada?: number }>(`${RAIZ}/inscricoes/${id}`);
  const nada = !i.prefs.evangelho && !i.prefs.angelus.length && !i.prefs.horas.length && !i.prefs.comunidade;
  if (nada) return removerInscricao(i.endpoint);
  const dono = i.prefs.comunidade && uid ? uid : undefined;
  await gravar(`${RAIZ}/inscricoes/${id}`, { ...i, ...(dono ? { uid: dono } : {}), criada: anterior?.criada ?? Date.now(), atualizada: Date.now() });
  if (anterior?.uid && anterior.uid !== dono) await apagar(`${RAIZ}/porUsuario/${anterior.uid}/${id}`).catch(() => {});
  if (dono) await gravar(`${RAIZ}/porUsuario/${dono}/${id}`, true);
  return id;
}
export async function lerInscricao(endpoint: string) {
  return ler<Inscricao & { uid?: string }>(`${RAIZ}/inscricoes/${idDaInscricao(endpoint)}`);
}
export async function removerInscricao(endpoint: string) {
  const id = idDaInscricao(endpoint);
  const anterior = await ler<{ uid?: string }>(`${RAIZ}/inscricoes/${id}`);
  await apagar(`${RAIZ}/inscricoes/${id}`);
  if (anterior?.uid) await apagar(`${RAIZ}/porUsuario/${anterior.uid}/${id}`).catch(() => {});
  return null;
}

/* ---------- envio ---------- */
async function enviarPara(id: string, i: Inscricao, m: Mensagem) {
  if (!configurar()) return false;
  try {
    await webpush.sendNotification(
      { endpoint: i.endpoint, keys: i.keys },
      JSON.stringify({ title: m.titulo, body: m.corpo, url: m.url, tag: m.tag }),
      { TTL: 3 * 3600, urgency: "high" },
    );
    return true;
  } catch (e) {
    const status = (e as { statusCode?: number }).statusCode;
    // Inscrição expirada ou cancelada no aparelho: remove.
    if (status === 404 || status === 410) {
      await apagar(`${RAIZ}/inscricoes/${id}`).catch(() => {});
      if (i.uid) await apagar(`${RAIZ}/porUsuario/${i.uid}/${id}`).catch(() => {});
    }
    return false;
  }
}

/** Notificação de teste para a inscrição deste aparelho. Devolve o motivo, se o serviço de push recusar. */
export async function enviarTeste(endpoint: string): Promise<{ ok: true } | { ok: false; motivo: "nao-configurado" | "sem-inscricao" | "expirada" | "recusada" }> {
  if (!configurar()) return { ok: false, motivo: "nao-configurado" };
  const id = idDaInscricao(endpoint);
  const i = await ler<Inscricao>(`${RAIZ}/inscricoes/${id}`);
  if (!i) return { ok: false, motivo: "sem-inscricao" };
  try {
    await webpush.sendNotification(
      { endpoint: i.endpoint, keys: i.keys },
      JSON.stringify({ title: "Liturgia.br", body: "Pronto! Os lembretes estão funcionando neste aparelho. 🙏", url: "/lembretes", tag: `teste-${Date.now()}` }),
      { TTL: 600, urgency: "high" },
    );
    return { ok: true };
  } catch (e) {
    const status = (e as { statusCode?: number }).statusCode;
    console.error("[lembretes] teste recusado pelo serviço de push", status, String((e as { body?: unknown }).body ?? (e as Error).message).slice(0, 300));
    if (status === 404 || status === 410) {
      await removerInscricao(i.endpoint).catch(() => {});
      return { ok: false, motivo: "expirada" };
    }
    return { ok: false, motivo: "recusada" };
  }
}

/** Aviso imediato para uma pessoa (ex.: resposta na Comunidade), se ela ativou esse tipo de aviso. */
export async function notificar(uid: string, tipo: "comunidade", m: Mensagem) {
  if (!pushConfigurado()) return 0;
  const ids = Object.keys((await ler<Record<string, true>>(`${RAIZ}/porUsuario/${uid}`)) ?? {});
  let enviados = 0;
  for (const id of ids) {
    const i = await ler<Inscricao>(`${RAIZ}/inscricoes/${id}`);
    if (!i || i.uid !== uid || (tipo === "comunidade" && !i.prefs?.comunidade)) continue;
    if (await enviarPara(id, i, m)) enviados++;
  }
  return enviados;
}

/** Hora atual em Brasília (0–23) e minutos. */
function agoraNoBrasil(agora: Date) {
  const p = new Intl.DateTimeFormat("en-GB", { timeZone: "America/Sao_Paulo", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(agora);
  return { hora: Number(p.find((x) => x.type === "hour")?.value), minuto: Number(p.find((x) => x.type === "minute")?.value) };
}

/**
 * Envia os lembretes dos horários que já chegaram e ainda não foram enviados hoje (até 90 min de
 * atraso, para o caso de o agendador atrasar). Chamado pelo agendador a cada 15 minutos.
 */
export async function enviarLembretes(agora = new Date()) {
  if (!configurar()) return { erro: "Web Push não configurado (VAPID)." };
  const data = hojeNoBrasil(agora);
  const { hora, minuto } = agoraNoBrasil(agora);
  const enviados = (await ler<Record<string, true>>(`${RAIZ}/enviados/${data}`)) ?? {};
  const horas = new Set<number>([...HORARIOS_EVANGELHO, ...HORARIOS_ANGELUS, ...Object.values(HORAS).map((h) => h.hora)]);
  const devidas = [...horas].filter((h) => !enviados[h] && hora * 60 + minuto >= h * 60 && hora * 60 + minuto - h * 60 <= 90);
  if (!devidas.length) return { data, hora, enviados: 0, horarios: [] };

  // Marca antes de enviar, para duas chamadas seguidas não mandarem em dobro.
  await atualizar(`${RAIZ}/enviados/${data}`, Object.fromEntries(devidas.map((h) => [h, true])));
  const inscricoes = (await ler<Record<string, Inscricao>>(`${RAIZ}/inscricoes`)) ?? {};
  const [a, m, d] = data.split("-").map(Number);
  const pascal = diaLiturgico(new Date(a, m - 1, d)).tempo === "pascal";
  const precisaEvangelho = devidas.some((h) => HORARIOS_EVANGELHO.includes(h));
  const ev = precisaEvangelho ? await evangelhoDoDia(data) : null;

  let total = 0;
  for (const h of devidas) {
    const mensagens: { quer: (p: Preferencias) => boolean; m: Mensagem }[] = [];
    if (HORARIOS_EVANGELHO.includes(h))
      mensagens.push({
        quer: (p) => p.evangelho === h,
        m: ev
          ? { titulo: `Evangelho de hoje · ${ev.referencia}`, corpo: `${semNumeros(ev.texto).slice(0, 140)}…`, url: "/liturgia", tag: `evangelho-${data}` }
          : { titulo: "Evangelho de hoje", corpo: "A Palavra de Deus para hoje está na Liturgia Diária.", url: "/liturgia", tag: `evangelho-${data}` },
      });
    if (HORARIOS_ANGELUS.includes(h))
      mensagens.push({
        quer: (p) => p.angelus.includes(h),
        m: pascal
          ? { titulo: "Rainha do Céu (Regina Caeli)", corpo: "Rainha do Céu, alegrai-vos, aleluia! No Tempo Pascal, rezamos o Regina Caeli.", url: "/oracoes#regina-caeli", tag: `angelus-${data}-${h}` }
          : { titulo: "Ângelus", corpo: "O Anjo do Senhor anunciou a Maria, e ela concebeu do Espírito Santo. Reze o Ângelus.", url: "/oracoes#angelus", tag: `angelus-${data}-${h}` },
      });
    for (const [chave, info] of Object.entries(HORAS) as [Hora, (typeof HORAS)[Hora]][])
      if (info.hora === h)
        mensagens.push({
          quer: (p) => p.horas.includes(chave),
          m: { titulo: `${info.nome} · Liturgia das Horas`, corpo: `${info.sub}. Reserve alguns minutos para rezar com a Igreja.`, url: "/liturgia-das-horas", tag: `horas-${data}-${chave}` },
        });
    for (const [id, i] of Object.entries(inscricoes)) {
      if (!i?.prefs) continue;
      // O banco não guarda listas vazias: completa o que faltar.
      const prefs = { ...i.prefs, angelus: i.prefs.angelus ?? [], horas: i.prefs.horas ?? [], evangelho: i.prefs.evangelho ?? null } as Preferencias;
      for (const { quer, m: msg } of mensagens) if (quer(prefs) && (await enviarPara(id, i, msg))) total++;
    }
  }
  return { data, hora, enviados: total, horarios: devidas };
}
