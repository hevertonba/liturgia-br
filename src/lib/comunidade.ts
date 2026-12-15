import "server-only";
import { ADMINS } from "@/lib/conta";
import { acrescentar, apagar, atualizar, gravar, ler, lerUltimos, temCredencialDoServidor } from "@/lib/firebase-rest";
import { semAcento } from "@/lib/texto";

// Comunidade do Liturgia.br, refeita. Tudo passa pelo servidor do site:
// - quem é a pessoa vem da sessão (Firebase Authentication), nunca do navegador;
// - papel (membro, moderador, administrador) e suspensões ficam em nós que só o servidor grava;
// - cada ação confere permissão aqui antes de tocar no banco.
// Os dados ficam num nó novo, `comunidade`, separado do antigo (lbr_*_v5), que guardava senhas.

const RAIZ = "comunidade";
export const LIMITE_TEXTO = 1000;
export const EMOJIS = ["🙏", "❤️", "🕊️", "📖", "🙌", "😭", "✝️", "🌟"];

export type Papel = "membro" | "moderador" | "admin";
export type Perfil = { uid: string; nome: string; bio: string; desde: number; papel: Papel; suspenso: boolean; foto: string | null; banner: string | null };
export type Permissao = "todos" | "moderacao" | "admins";
export type ConfigCanal = {
  nome: string;
  descricao: string;
  emoji: string;
  tipo: "texto" | "voz";
  /** Quem vê o canal: todos os membros ou só a equipe (moderação e administração). */
  quemVe: "todos" | "moderacao";
  /** Quem escreve (texto) ou fala (voz). */
  quemEscreve: Permissao;
  /** Anexar imagens nas mensagens. */
  imagens: boolean;
  /** Modo lento: segundos entre mensagens da mesma pessoa (0 = desligado). */
  intervalo: number;
  /** Voz: máximo de pessoas na sala. */
  limite: number;
  /** Voz: quem pode transmitir a tela. */
  quemTransmite: Permissao;
};
export type Canal = ConfigCanal & { id: string; fixo: boolean; ordem: number; soAdmins: boolean };
export type Mensagem = {
  id: string;
  uid: string;
  nome: string;
  texto: string;
  ts: number;
  editado: boolean;
  sistema: boolean;
  resposta: { id: string; nome: string; trecho: string; uid?: string } | null;
  reacoes: Record<string, string[]>;
  imagem: { id: string; w: number; h: number } | null;
  /** Pessoas mencionadas com @nome (uid → nome). */
  mencoes: Record<string, string> | null;
};
export type Aviso = { id: string; tipo: "resposta" | "privada" | "mencao"; local: string; msg: string; de: string; deNome: string; trecho: string; ts: number };
export type Denuncia = { id: string; tipo: "mensagem" | "usuario"; local: string; msg: string; alvo: string; alvoNome: string; trecho: string; por: string; porNome: string; motivo: string; ts: number };

export const CONFIG_PADRAO: ConfigCanal = { nome: "", descricao: "", emoji: "💬", tipo: "texto", quemVe: "todos", quemEscreve: "todos", imagens: true, intervalo: 0, limite: 6, quemTransmite: "todos" };
const fixo = (id: string, ordem: number, c: Partial<ConfigCanal>): Canal => {
  const cfg = { ...CONFIG_PADRAO, ...c };
  return { ...cfg, id, fixo: true, ordem, soAdmins: cfg.quemEscreve === "admins" };
};
export const CANAIS_FIXOS: Canal[] = [
  fixo("global", 0, { nome: "Praça Global", descricao: "O espaço central da comunidade", emoji: "🏛️" }),
  fixo("oracoes", 1, { nome: "Intenções e Orações", descricao: "Compartilhe intenções de oração", emoji: "🙏" }),
  fixo("liturgia", 2, { nome: "Liturgia do Dia", descricao: "Reflexões sobre as leituras diárias", emoji: "📖" }),
  fixo("avisos", 3, { nome: "Avisos", descricao: "Comunicados da equipe", emoji: "📢", quemEscreve: "admins" }),
  fixo("capela", 4, { nome: "Capela", descricao: "Sala de voz para rezar juntos", emoji: "🔊", tipo: "voz", imagens: false }),
];
export const pode = (papel: Papel, perm: Permissao) => perm === "todos" || (perm === "moderacao" ? papel !== "membro" : papel === "admin");
export const podeVer = (papel: Papel, c: Canal) => c.quemVe === "todos" || papel !== "membro";

const PERMISSOES: Permissao[] = ["todos", "moderacao", "admins"];
const INTERVALOS = [0, 5, 10, 30, 60, 300];
/** Normaliza a configuração vinda do navegador ou do banco. */
export function normalizarConfig(c: Record<string, unknown>, base: ConfigCanal = CONFIG_PADRAO): ConfigCanal {
  const perm = (v: unknown, padrao: Permissao) => (PERMISSOES.includes(v as Permissao) ? (v as Permissao) : padrao);
  const legadoSoAdmins = c.soAdmins === true && c.quemEscreve === undefined;
  return {
    nome: txt(c.nome ?? base.nome, 40),
    descricao: txt(c.descricao ?? base.descricao, 120),
    emoji: [...txt(c.emoji ?? base.emoji, 8)].slice(0, 2).join("") || "💬",
    tipo: c.tipo === "voz" ? "voz" : c.tipo === "texto" ? "texto" : base.tipo,
    quemVe: c.quemVe === "moderacao" ? "moderacao" : c.quemVe === "todos" ? "todos" : base.quemVe,
    quemEscreve: legadoSoAdmins ? "admins" : perm(c.quemEscreve, base.quemEscreve),
    imagens: typeof c.imagens === "boolean" ? c.imagens : base.imagens,
    intervalo: INTERVALOS.includes(Number(c.intervalo)) ? Number(c.intervalo) : base.intervalo,
    limite: Math.min(10, Math.max(2, Math.round(Number(c.limite ?? base.limite)) || base.limite)),
    quemTransmite: perm(c.quemTransmite, base.quemTransmite),
  };
}

type Bruto = Record<string, unknown>;
const txt = (v: unknown, max = 500) => (typeof v === "string" ? v : "").replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, "").trim().slice(0, max);

/* ---------- pessoas ---------- */
export async function papelDe(uid: string): Promise<Papel> {
  if (ADMINS.has(uid)) return "admin";
  const p = await ler<string>(`${RAIZ}/papeis/${uid}`);
  return p === "admin" || p === "moderador" ? p : "membro";
}
export const podeModerar = (p: Papel) => p === "admin" || p === "moderador";

export async function perfil(uid: string): Promise<Perfil | null> {
  const [p, papel, ban] = await Promise.all([ler<Bruto>(`${RAIZ}/perfis/${uid}`), papelDe(uid), ler<unknown>(`${RAIZ}/suspensos/${uid}`)]);
  if (!p) return null;
  return { uid, nome: txt(p.nome, 40) || "Membro", bio: txt(p.bio, 200), desde: Number(p.desde) || 0, papel, suspenso: !!ban, foto: idImg(p.foto), banner: idImg(p.banner) };
}
const idImg = (v: unknown) => (typeof v === "string" && /^[\w-]{10,40}$/.test(v) ? v : null);
export const definirImagemDoPerfil = (uid: string, campo: "foto" | "banner", id: string | null, token: string) => (id ? gravar(`${RAIZ}/perfis/${uid}/${campo}`, id, token) : apagar(`${RAIZ}/perfis/${uid}/${campo}`, token));
/** Foto de cada membro (uid → id da imagem), para os avatares. */
export async function fotos(): Promise<Record<string, string>> {
  const perfis = await ler<Record<string, Bruto>>(`${RAIZ}/perfis`);
  return Object.fromEntries(Object.entries(perfis ?? {}).flatMap(([uid, p]) => (idImg(p?.foto) ? [[uid, idImg(p.foto)!]] : [])));
}

/** Perfil da pessoa conectada; cria na primeira visita (e avisa na Praça Global). */
export async function garantirPerfil(uid: string, nome: string, email: string, token: string): Promise<Perfil> {
  const existente = await perfil(uid);
  if (existente) return existente;
  const nomeInicial = txt(nome, 40) || email.split("@")[0].slice(0, 40) || "Membro";
  await gravar(`${RAIZ}/perfis/${uid}`, { nome: nomeInicial, bio: "", desde: Date.now() }, token);
  await acrescentar(`${RAIZ}/mensagens/global`, { uid: "sistema", nome: "Comunidade", texto: `🎉 ${nomeInicial} entrou na comunidade!`, ts: Date.now() }, token);
  return { uid, nome: nomeInicial, bio: "", desde: Date.now(), papel: await papelDe(uid), suspenso: false, foto: null, banner: null };
}

export async function salvarPerfil(uid: string, nome: string, bio: string, token: string) {
  await atualizar(`${RAIZ}/perfis/${uid}`, { nome, bio }, token);
}

export async function membros(): Promise<Perfil[]> {
  const [perfis, papeis, suspensos] = await Promise.all([
    ler<Record<string, Bruto>>(`${RAIZ}/perfis`),
    ler<Record<string, string>>(`${RAIZ}/papeis`),
    ler<Record<string, unknown>>(`${RAIZ}/suspensos`),
  ]);
  return Object.entries(perfis ?? {})
    .map(([uid, p]) => ({
      uid,
      nome: txt(p?.nome, 40) || "Membro",
      bio: txt(p?.bio, 200),
      desde: Number(p?.desde) || 0,
      papel: (ADMINS.has(uid) ? "admin" : papeis?.[uid] === "admin" || papeis?.[uid] === "moderador" ? papeis[uid] : "membro") as Papel,
      suspenso: !!suspensos?.[uid],
      foto: idImg(p?.foto),
      banner: idImg(p?.banner),
    }))
    .sort((a, b) => a.nome.localeCompare(b.nome, "pt-BR"));
}

export const definirPapel = (uid: string, papel: Papel, token: string) =>
  papel === "membro" ? apagar(`${RAIZ}/papeis/${uid}`, token) : gravar(`${RAIZ}/papeis/${uid}`, papel, token);
export const suspender = (uid: string, por: string, token: string) => gravar(`${RAIZ}/suspensos/${uid}`, { por, ts: Date.now() }, token);
export const reativar = (uid: string, token: string) => apagar(`${RAIZ}/suspensos/${uid}`, token);

/* ---------- canais e conversas ---------- */
export async function canais(): Promise<Canal[]> {
  const salvos = (await ler<Record<string, Bruto>>(`${RAIZ}/canais`)) ?? {};
  const lista: (Canal & { ts: number })[] = CANAIS_FIXOS.map((f) => {
    const o = salvos[f.id];
    if (!o) return { ...f, ts: 0 };
    // Nos canais fixos, a administração ajusta tudo menos o tipo.
    const cfg = { ...normalizarConfig(o, f), tipo: f.tipo };
    return { ...cfg, id: f.id, fixo: true, ordem: Number.isFinite(Number(o.ordem)) ? Number(o.ordem) : f.ordem, soAdmins: cfg.quemEscreve === "admins", ts: 0 };
  });
  for (const [id, o] of Object.entries(salvos)) {
    if (CANAIS_FIXOS.some((f) => f.id === id) || !o || typeof o !== "object") continue;
    const cfg = normalizarConfig(o);
    if (!cfg.nome) continue;
    const ts = Number(o.ts) || 0;
    lista.push({ ...cfg, id, fixo: false, ordem: Number.isFinite(Number(o.ordem)) ? Number(o.ordem) : 100 + ts / 1e13, soAdmins: cfg.quemEscreve === "admins", ts });
  }
  return lista.sort((a, b) => a.ordem - b.ordem || a.ts - b.ts).map((c) => { const { ts, ...resto } = c; void ts; return resto; });
}
export async function criarCanal(cfg: ConfigCanal, uid: string, token: string) {
  const id = cfg.nome.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 32) || "canal";
  const todos = await canais();
  const existentes = new Set(todos.map((x) => x.id));
  let final = id;
  for (let i = 2; existentes.has(final); i++) final = `${id}-${i}`;
  await gravar(`${RAIZ}/canais/${final}`, { ...cfg, ordem: Math.max(0, ...todos.map((c) => c.ordem)) + 1, criadoPor: uid, ts: Date.now() }, token);
  return final;
}
export async function editarCanal(atual: Canal, cfg: ConfigCanal, token: string) {
  await atualizar(`${RAIZ}/canais/${atual.id}`, { ...cfg, tipo: atual.tipo, ordem: atual.ordem }, token);
}
/** Troca a posição de um canal com o vizinho de cima ou de baixo. */
export async function moverCanal(id: string, direcao: -1 | 1, token: string) {
  const lista = await canais();
  const i = lista.findIndex((c) => c.id === id);
  const j = i + direcao;
  if (i < 0 || j < 0 || j >= lista.length) return;
  [lista[i], lista[j]] = [lista[j], lista[i]];
  await atualizar(`${RAIZ}/canais`, Object.fromEntries(lista.map((c, k) => [`${c.id}/ordem`, k])), token);
}
export async function apagarCanal(id: string, token: string) {
  await apagar(`${RAIZ}/canais/${id}`, token);
  await apagar(`${RAIZ}/mensagens/${id}`, token);
  await apagar(`${RAIZ}/fixadas/${id}`, token);
  await apagar(`${RAIZ}/voz/${id}`, token).catch(() => {});
}

/** Mensagens privadas só existem quando o servidor tem credencial própria (banco fechado ao público). */
export const privadasDisponiveis = temCredencialDoServidor;
export const idDaConversa = (a: string, b: string) => [a, b].sort().join("__");

/** Onde ficam as mensagens de um local: "c:<canal>" ou "p:<outroUid>". */
export function caminhoDoLocal(local: string, uid: string): { caminho: string; tipo: "canal" | "privada"; id: string } | null {
  const [tipo, id] = [local.slice(0, 2), local.slice(2)];
  if (!/^[\w-]{1,64}$/.test(id)) return null;
  if (tipo === "c:") return { caminho: `${RAIZ}/mensagens/${id}`, tipo: "canal", id };
  if (tipo === "p:" && id !== uid) return { caminho: `${RAIZ}/privadas/${idDaConversa(uid, id)}`, tipo: "privada", id };
  return null;
}

export async function conversas(uid: string) {
  const c = await ler<Record<string, Bruto>>(`${RAIZ}/conversas/${uid}`);
  return Object.entries(c ?? {})
    .map(([outro, v]) => ({ uid: outro, nome: txt(v.nome, 40) || "Membro", ts: Number(v.ts) || 0 }))
    .sort((a, b) => b.ts - a.ts);
}
export async function registrarConversa(de: { uid: string; nome: string }, para: { uid: string; nome: string }, token: string) {
  const ts = Date.now();
  await atualizar(`${RAIZ}/conversas`, { [`${de.uid}/${para.uid}`]: { nome: para.nome, ts }, [`${para.uid}/${de.uid}`]: { nome: de.nome, ts } }, token);
}

/* ---------- mensagens ---------- */
function lerMensagem(id: string, m: Bruto): Mensagem {
  const reacoes: Record<string, string[]> = {};
  for (const [emoji, quem] of Object.entries((m.reacoes ?? {}) as Bruto)) {
    if (!EMOJIS.includes(emoji)) continue;
    const lista = Object.keys((quem ?? {}) as Bruto);
    if (lista.length) reacoes[emoji] = lista;
  }
  const r = m.resposta as Bruto | undefined;
  return {
    id,
    uid: txt(m.uid, 128),
    nome: txt(m.nome, 40) || "Membro",
    texto: txt(m.texto, LIMITE_TEXTO),
    ts: Number(m.ts) || 0,
    editado: m.editado === true,
    sistema: m.uid === "sistema",
    resposta: r && typeof r.id === "string" ? { id: txt(r.id, 40), nome: txt(r.nome, 40), trecho: txt(r.trecho, 120), uid: txt(r.uid, 128) || undefined } : null,
    reacoes,
    mencoes: lerMencoes(m.mencoes),
    imagem: m.imagem && typeof m.imagem === "object" && idImg((m.imagem as Bruto).id) ? { id: idImg((m.imagem as Bruto).id)!, w: Number((m.imagem as Bruto).w) || 0, h: Number((m.imagem as Bruto).h) || 0 } : null,
  };
}

function lerMencoes(v: unknown): Record<string, string> | null {
  if (!v || typeof v !== "object") return null;
  const r = Object.fromEntries(
    Object.entries(v as Bruto)
      .slice(0, 10)
      .filter(([uid]) => /^[\w-]{1,128}$/.test(uid))
      .map(([uid, nome]) => [uid, txt(nome, 40)]),
  );
  return Object.keys(r).length ? r : null;
}

export async function mensagens(caminho: string, quantas = 100): Promise<Mensagem[]> {
  const brutas = await lerUltimos<Bruto>(caminho, quantas);
  return Object.entries(brutas)
    .filter(([, m]) => m && typeof m === "object")
    .map(([id, m]) => lerMensagem(id, m));
}
export async function mensagem(caminho: string, id: string): Promise<Mensagem | null> {
  const m = await ler<Bruto>(`${caminho}/${id}`);
  return m ? lerMensagem(id, m) : null;
}
export async function enviar(caminho: string, m: { uid: string; nome: string; texto: string; resposta: Mensagem["resposta"]; imagem?: Mensagem["imagem"]; mencoes?: Record<string, string> | null }, token: string, chaveDeAtividade?: string) {
  const ts = Date.now();
  const id = await acrescentar(
    caminho,
    { uid: m.uid, nome: m.nome, texto: m.texto, ts, ...(m.resposta ? { resposta: m.resposta } : {}), ...(m.imagem ? { imagem: m.imagem } : {}), ...(m.mencoes && Object.keys(m.mencoes).length ? { mencoes: m.mencoes } : {}) },
    token,
  );
  if (chaveDeAtividade) await gravar(`${RAIZ}/atividade/${chaveDeAtividade}`, ts, token).catch(() => {});
  return id;
}

/* ---------- atividade e avisos ---------- */
/** Horário da última mensagem de cada canal (para marcar o que ainda não foi visto). */
export async function atividade(): Promise<Record<string, number>> {
  const a = await ler<Record<string, unknown>>(`${RAIZ}/atividade`);
  return Object.fromEntries(Object.entries(a ?? {}).map(([k, v]) => [k, Number(v) || 0]));
}
const MAX_AVISOS = 40;
export async function registrarAviso(para: string, a: Omit<Aviso, "id" | "ts">, token: string) {
  await acrescentar(`${RAIZ}/avisos/${para}`, { ...a, ts: Date.now() }, token);
  // Mantém só os mais recentes.
  const todos = await ler<Record<string, unknown>>(`${RAIZ}/avisos/${para}`, { shallow: "true" }, token).catch(() => null);
  const chaves = Object.keys(todos ?? {}).sort();
  if (chaves.length > MAX_AVISOS)
    await atualizar(`${RAIZ}/avisos/${para}`, Object.fromEntries(chaves.slice(0, chaves.length - MAX_AVISOS).map((k) => [k, null])), token).catch(() => {});
}
export async function avisos(uid: string): Promise<{ avisos: Aviso[]; lidos: number }> {
  const [brutos, lidos] = await Promise.all([lerUltimos<Bruto>(`${RAIZ}/avisos/${uid}`, 30), ler<number>(`${RAIZ}/avisosLidos/${uid}`)]);
  const lista = Object.entries(brutos)
    .map(([id, a]) => ({
      id,
      tipo: a.tipo === "privada" ? ("privada" as const) : a.tipo === "mencao" ? ("mencao" as const) : ("resposta" as const),
      local: txt(a.local, 80),
      msg: txt(a.msg, 40),
      de: txt(a.de, 128),
      deNome: txt(a.deNome, 40) || "Membro",
      trecho: txt(a.trecho, 140),
      ts: Number(a.ts) || 0,
    }))
    .sort((a, b) => b.ts - a.ts);
  return { avisos: lista, lidos: Number(lidos) || 0 };
}
export const marcarAvisosLidos = (uid: string, token: string) => gravar(`${RAIZ}/avisosLidos/${uid}`, Date.now(), token);
export const editar = (caminho: string, id: string, texto: string, token: string) => atualizar(`${caminho}/${id}`, { texto, editado: true }, token);
export const apagarMensagem = (caminho: string, id: string, token: string) => apagar(`${caminho}/${id}`, token);
export async function reagir(caminho: string, id: string, emoji: string, uid: string, token: string) {
  const alvo = `${caminho}/${id}/reacoes/${encodeURIComponent(emoji)}/${uid}`;
  if (await ler<boolean>(alvo)) await apagar(alvo, token);
  else await gravar(alvo, true, token);
}

export async function fixada(canal: string) {
  const f = await ler<Bruto>(`${RAIZ}/fixadas/${canal}`);
  return f ? { id: txt(f.id, 40), nome: txt(f.nome, 40), texto: txt(f.texto, 300) } : null;
}
export const fixar = (canal: string, m: Mensagem | null, token: string) =>
  m ? gravar(`${RAIZ}/fixadas/${canal}`, { id: m.id, nome: m.nome, texto: m.texto.slice(0, 300), ts: Date.now() }, token) : apagar(`${RAIZ}/fixadas/${canal}`, token);

/* ---------- denúncias ---------- */
export const denunciar = (d: Omit<Denuncia, "id" | "ts">, token: string) => acrescentar(`${RAIZ}/denuncias`, { ...d, ts: Date.now() }, token);
export async function denuncias(): Promise<Denuncia[]> {
  const d = await ler<Record<string, Bruto>>(`${RAIZ}/denuncias`);
  return Object.entries(d ?? {})
    .map(([id, x]) => ({
      id,
      tipo: x.tipo === "usuario" ? ("usuario" as const) : ("mensagem" as const),
      local: txt(x.local, 80),
      msg: txt(x.msg, 40),
      alvo: txt(x.alvo, 128),
      alvoNome: txt(x.alvoNome, 40),
      trecho: txt(x.trecho, 300),
      por: txt(x.por, 128),
      porNome: txt(x.porNome, 40),
      motivo: txt(x.motivo, 300),
      ts: Number(x.ts) || 0,
    }))
    .sort((a, b) => b.ts - a.ts);
}
export const resolverDenuncia = (id: string, token: string) => apagar(`${RAIZ}/denuncias/${id}`, token);

/* ---------- menções e busca ---------- */
/** Membros cujo nome começa (ou tem uma palavra que começa) com o termo, para o @nome. */
export async function pessoas(termo: string, limite = 8) {
  const t = semAcento(termo.trim()).toLowerCase();
  const todos = (await ler<Record<string, Bruto>>(`${RAIZ}/perfis`)) ?? {};
  return Object.entries(todos)
    .map(([uid, p]) => ({ uid, nome: txt(p?.nome, 40) || "Membro" }))
    .filter((p) => {
      if (!t) return true;
      const n = semAcento(p.nome).toLowerCase();
      return n.startsWith(t) || n.split(/\s+/).some((w) => w.startsWith(t));
    })
    .sort((a, b) => a.nome.localeCompare(b.nome, "pt-BR"))
    .slice(0, limite);
}

/** Procura um termo (sem acento, sem diferenciar maiúsculas) nas últimas mensagens dos locais dados. */
export async function buscarMensagens(locais: { local: string; caminho: string }[], termo: string, porLocal = 300, limite = 60) {
  const t = semAcento(termo.trim()).toLowerCase();
  if (t.length < 2) return [];
  const listas = await Promise.all(locais.map(async (l) => ({ l, msgs: await mensagens(l.caminho, porLocal).catch(() => []) })));
  return listas
    .flatMap(({ l, msgs }) =>
      msgs.filter((m) => !m.sistema && (semAcento(m.texto).toLowerCase().includes(t) || semAcento(m.nome).toLowerCase().includes(t))).map((m) => ({ local: l.local, id: m.id, uid: m.uid, nome: m.nome, texto: m.texto.slice(0, 240), ts: m.ts, imagem: !!m.imagem })),
    )
    .sort((a, b) => b.ts - a.ts)
    .slice(0, limite);
}
