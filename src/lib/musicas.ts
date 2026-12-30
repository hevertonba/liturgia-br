import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { apagar, atualizar, gravar, lerUltimos, novaChave } from "@/lib/firebase-rest";
import {
  CHAVE_DA_AGENDA, LIMITES_MUSICA, ORDEM_PADRAO, PARTES, PARTES_DA_AGENDA, SITUACOES, TEMPOS, chaveDaParte, idDoYoutube,
  type Agenda, type AgendaCompleta, type GrupoDaAgenda, type Musica, type MusicaCompleta, type ResumoDaImportacao, type Situacao,
} from "@/app/(conteudo)/musicas-para-missa/dados";

// Catálogo de Músicas para Missa e agenda de celebrações, no mesmo banco e com os mesmos campos do
// Blogger (musicasParaMissa e agendaMissa). O público recebe só as músicas publicadas e os campos
// públicos; o painel (só administradores, conferido no servidor) recebe e grava tudo.

const MUSICAS = "musicasParaMissa";
const AGENDA = "agendaMissa";
export const TAG = "musicas-para-missa";

type Bruto = Record<string, unknown>;
const txt = (v: unknown) => (typeof v === "string" ? v.trim() : "");
const lista = (v: unknown): string[] =>
  (Array.isArray(v) ? v : v == null || v === "" ? [] : typeof v === "object" ? Object.values(v as object) : [v]).filter(
    (x): x is string => typeof x === "string" && x !== "",
  );

/** Só endereços https comuns: o link aparece para os leitores. */
function fonteValida(v: unknown) {
  const s = txt(v).slice(0, 300);
  return /^https:\/\/[\w.-]+\.[a-z]{2,}(\/[^\s"<>]*)?$/i.test(s) ? s : "";
}

/* ---------- leitura: formato do banco → formato do site ---------- */
function completa(id: string, m: Bruto): MusicaCompleta {
  return {
    id,
    titulo: txt(m.title) || "Sem título",
    autor: txt(m.author),
    subautor: txt(m.subauthor),
    parte: txt(m.part),
    tempo: txt(m.season),
    descricao: txt(m.description),
    letra: typeof m.lyrics === "string" ? m.lyrics : "",
    cifra: typeof m.chords === "string" ? m.chords : "",
    cifraMelodica: typeof m.melodicChords === "string" ? m.melodicChords : "",
    mostrarCifra: m.showChords === true,
    youtube: txt(m.youtube),
    fonte: fonteValida(m.source),
    parteFixa: m.fixed === true,
    solenidade: m.solemnity === true,
    memoria: m.memory === true,
    antifona: m.antiphon === true,
    situacao: (txt(m.status) in SITUACOES ? txt(m.status) : "active") as Situacao,
    atualizada: Number(m.updatedAt) || 0,
  };
}
function publica(m: MusicaCompleta): Musica {
  return {
    id: m.id, titulo: m.titulo, autor: m.autor, subautor: m.subautor, parte: m.parte, tempo: m.tempo, descricao: m.descricao, letra: m.letra,
    cifra: m.mostrarCifra ? m.cifra : "", cifraMelodica: m.mostrarCifra ? m.cifraMelodica : "", youtube: m.youtube, fonte: m.fonte,
    parteFixa: m.parteFixa, solenidade: m.solenidade, memoria: m.memoria, antifona: m.antifona,
  };
}
const dataValida = (v: unknown) => (/^\d{4}-\d{2}-\d{2}$/.test(txt(v)) ? txt(v) : "");
function agendaCompleta(id: string, s: Bruto): AgendaCompleta {
  const brutos = (s.songs ?? {}) as Bruto;
  const cantos: Record<string, string[]> = {};
  for (const parte of PARTES_DA_AGENDA) {
    const ids = lista(brutos[chaveDaParte(parte)] ?? brutos[parte]);
    if (ids.length) cantos[chaveDaParte(parte)] = ids;
  }
  const esp = s.specialCategory as Bruto | undefined;
  return {
    id,
    data: id.slice(0, 10),
    momento: txt(s.moment),
    liturgiaDe: dataValida(s.liturgyDate),
    titulo: txt(s.title),
    tempo: txt(s.season),
    ciclo: txt(s.cycle),
    descricao: txt(s.description),
    leituras: txt(s.readings),
    cantos,
    especial: esp && txt(esp.name) ? { nome: txt(esp.name), cantos: lista(esp.songs) } : null,
    ordem: lista(s.order),
  };
}
function agendaPublica(a: AgendaCompleta, publicas: Set<string>): Agenda {
  const grupos: GrupoDaAgenda[] = [];
  for (const parte of PARTES_DA_AGENDA) {
    const ids = (a.cantos[chaveDaParte(parte)] ?? []).filter((id) => publicas.has(id));
    if (ids.length) grupos.push({ chave: chaveDaParte(parte), nome: parte, ids });
  }
  if (a.especial) {
    const ids = a.especial.cantos.filter((id) => publicas.has(id));
    if (ids.length) grupos.push({ chave: "_especial", nome: a.especial.nome, ids, especial: true });
  }
  if (a.ordem.length) {
    const pos = (k: string) => (a.ordem.indexOf(k) < 0 ? 99 : a.ordem.indexOf(k));
    grupos.sort((x, y) => pos(x.chave) - pos(y.chave));
  }
  return { id: a.id, data: a.data, momento: a.momento, liturgiaDe: a.liturgiaDe, titulo: a.titulo, tempo: a.tempo, ciclo: a.ciclo, descricao: a.descricao, leituras: a.leituras, grupos };
}

async function lerTudo(token?: string) {
  const [m, a] = await Promise.all([lerUltimos<Bruto>(MUSICAS, 5000, token), lerUltimos<Bruto>(AGENDA, 5000, token)]);
  const musicas = Object.entries(m)
    .filter(([, v]) => v && typeof v === "object")
    .map(([id, v]) => completa(id, v))
    .sort((x, y) => x.titulo.localeCompare(y.titulo, "pt-BR"));
  const agenda = Object.entries(a)
    .filter(([id, v]) => CHAVE_DA_AGENDA.test(id) && v && typeof v === "object")
    .map(([id, v]) => agendaCompleta(id, v))
    .sort((x, y) => x.id.localeCompare(y.id));
  return { musicas, agenda, brutos: { musicasParaMissa: m, agendaMissa: a } };
}

export type Acervo = { musicas: Musica[]; agenda: Agenda[] };

/** Para a página pública (em cache; o painel invalida a tag ao salvar). */
export async function carregarAcervo(): Promise<Acervo> {
  "use cache";
  cacheLife("minutes");
  cacheTag(TAG);
  const { musicas, agenda } = await lerTudo();
  const publicadas = musicas.filter((m) => m.situacao === "active");
  const ids = new Set(publicadas.map((m) => m.id));
  return { musicas: publicadas.map(publica), agenda: agenda.map((a) => agendaPublica(a, ids)) };
}

/** Para o painel: tudo, inclusive rascunhos, e o formato bruto para o backup. */
export const carregarParaPainel = (token: string) => lerTudo(token);

/* ---------- validação e gravação ---------- */
const campo = (v: unknown, max: number) => String(v ?? "").replace(/\r\n/g, "\n").trim().slice(0, max);
const marca = (v: unknown) => v === true;

export function validarMusica(c: Bruto): { ok: true; m: Omit<MusicaCompleta, "id" | "atualizada"> } | { ok: false; erros: string[] } {
  const m = {
    titulo: campo(c.titulo, LIMITES_MUSICA.titulo),
    autor: campo(c.autor, LIMITES_MUSICA.autor),
    subautor: campo(c.subautor, LIMITES_MUSICA.subautor),
    parte: campo(c.parte, 60),
    tempo: campo(c.tempo, 60),
    descricao: campo(c.descricao, LIMITES_MUSICA.descricao),
    letra: campo(c.letra, LIMITES_MUSICA.letra),
    cifra: campo(c.cifra, LIMITES_MUSICA.cifra),
    cifraMelodica: campo(c.cifraMelodica, LIMITES_MUSICA.cifra),
    mostrarCifra: marca(c.mostrarCifra),
    youtube: campo(c.youtube, 300),
    fonte: fonteValida(c.fonte),
    parteFixa: marca(c.parteFixa),
    solenidade: marca(c.solenidade),
    memoria: marca(c.memoria),
    antifona: marca(c.antifona),
    situacao: (String(c.situacao) in SITUACOES ? String(c.situacao) : "active") as Situacao,
  };
  const erros: string[] = [];
  if (!m.titulo) erros.push("Nome da música");
  if (!PARTES.includes(m.parte)) erros.push("Parte da Missa");
  if (!m.autor) erros.push("Autor");
  if (!m.letra && !m.youtube) erros.push("Letra ou link do YouTube");
  if (m.tempo && !TEMPOS.includes(m.tempo)) erros.push("Tempo litúrgico");
  if (m.youtube && !idDoYoutube(m.youtube)) erros.push("Link válido do YouTube");
  if (m.mostrarCifra && !m.cifra && !m.cifraMelodica) erros.push("Cifra ou cifra melódica para exibição");
  return erros.length ? { ok: false, erros } : { ok: true, m };
}

function musicaParaOBanco(m: Omit<MusicaCompleta, "id" | "atualizada">, anterior: Bruto | undefined, uid: string) {
  const agora = Date.now();
  return {
    title: m.titulo, part: m.parte, author: m.autor, subauthor: m.subautor, season: m.tempo, youtube: m.youtube, source: m.fonte, status: m.situacao,
    fixed: m.parteFixa, solemnity: m.solenidade, memory: m.memoria, antiphon: m.antifona, description: m.descricao,
    chords: m.cifra, melodicChords: m.cifraMelodica, showChords: m.mostrarCifra, lyrics: m.letra,
    createdAt: Number(anterior?.createdAt) || agora, updatedAt: agora, createdBy: txt(anterior?.createdBy) || uid, updatedBy: uid,
  };
}
export const salvarMusica = (id: string, m: Omit<MusicaCompleta, "id" | "atualizada">, anterior: Bruto | undefined, uid: string, token: string) =>
  gravar(`${MUSICAS}/${id}`, musicaParaOBanco(m, anterior, uid), token);

/** Exclui a música e a tira de todas as agendas (como o original). */
export async function excluirMusica(id: string, agenda: AgendaCompleta[], brutos: Record<string, Bruto>, token: string) {
  const mudancas: Record<string, unknown> = {};
  for (const a of agenda) {
    const bruta = brutos[a.id] ?? {};
    const cantos = { ...((bruta.songs ?? {}) as Bruto) };
    let mudou = false;
    for (const k of Object.keys(cantos)) {
      const v = lista(cantos[k]);
      if (v.includes(id)) {
        cantos[k] = v.filter((x) => x !== id);
        mudou = true;
      }
    }
    if (mudou) mudancas[`${AGENDA}/${a.id}/songs`] = cantos;
    if (a.especial?.cantos.includes(id)) mudancas[`${AGENDA}/${a.id}/specialCategory/songs`] = a.especial.cantos.filter((x) => x !== id);
  }
  if (Object.keys(mudancas).length) await atualizar("", mudancas, token);
  await apagar(`${MUSICAS}/${id}`, token);
}

export function validarAgenda(c: Bruto, existentes: Set<string>): { ok: true; a: AgendaCompleta } | { ok: false; erros: string[] } {
  const data = campo(c.data, 10);
  const erros: string[] = [];
  if (!/^\d{4}-\d{2}-\d{2}$/.test(data) || Number.isNaN(new Date(`${data}T12:00:00`).getTime())) erros.push("Data da celebração");
  const validas = new Set(PARTES_DA_AGENDA.map(chaveDaParte));
  const cantos: Record<string, string[]> = {};
  for (const [k, v] of Object.entries((c.cantos ?? {}) as Bruto)) {
    if (!validas.has(k)) continue;
    const ids = lista(v).filter((id) => existentes.has(id));
    if (ids.length) cantos[k] = [...new Set(ids)];
  }
  const e = c.especial as Bruto | null | undefined;
  const nomeEsp = campo(e?.nome, 80);
  const cantosEsp = lista(e?.cantos).filter((id) => existentes.has(id));
  const ordem = lista(c.ordem).filter((k) => ORDEM_PADRAO.includes(k));
  const a: AgendaCompleta = {
    id: "",
    data,
    momento: campo(c.momento, 40),
    liturgiaDe: dataValida(c.liturgiaDe) === data ? "" : dataValida(c.liturgiaDe),
    titulo: campo(c.titulo, 200),
    tempo: TEMPOS.includes(campo(c.tempo, 60)) ? campo(c.tempo, 60) : "",
    ciclo: campo(c.ciclo, 60),
    descricao: campo(c.descricao, 2000),
    leituras: campo(c.leituras, 500),
    cantos,
    especial: nomeEsp && cantosEsp.length ? { nome: nomeEsp, cantos: [...new Set(cantosEsp)] } : null,
    ordem: [...new Set(ordem)],
  };
  if (!a.titulo) erros.push("Título da celebração");
  return erros.length ? { ok: false, erros } : { ok: true, a };
}

function agendaParaOBanco(a: AgendaCompleta, anterior: Bruto | undefined, uid: string, email: string) {
  const agora = Date.now();
  return {
    title: a.titulo, moment: a.momento, liturgyDate: a.liturgiaDe, season: a.tempo, cycle: a.ciclo, description: a.descricao, readings: a.leituras,
    songs: Object.keys(a.cantos).length ? a.cantos : { _vazio: "" },
    order: a.ordem,
    specialCategory: a.especial ? { name: a.especial.nome, songs: a.especial.cantos } : null,
    createdAt: Number(anterior?.createdAt) || agora, updatedAt: agora,
    createdBy: txt(anterior?.createdBy) || uid, updatedBy: uid,
    createdByEmail: txt(anterior?.createdByEmail) || email, updatedByEmail: email,
  };
}
/** Primeira chave livre do dia: uma celebração nova nunca apaga a que já está lá. */
export function chaveLivre(data: string, usadas: Set<string>) {
  return [data, ...Array.from({ length: 8 }, (_, i) => `${data}_${i + 2}`)].find((k) => !usadas.has(k)) ?? null;
}
export async function salvarAgenda(id: string, a: AgendaCompleta, anterior: string | null, brutoAnterior: Bruto | undefined, uid: string, email: string, token: string) {
  // Mudou de dia: grava no novo e tira do antigo na mesma operação.
  await atualizar(AGENDA, { [id]: agendaParaOBanco(a, brutoAnterior, uid, email), ...(anterior && anterior !== id ? { [anterior]: null } : {}) }, token);
}

/* ---------- importação (só acrescenta) ---------- */
export const LIMITE_DA_IMPORTACAO = { musicas: 1000, agendas: 400 } as const;
const comparavel = (v: string) => chaveDaParte(v);

/**
 * Prepara a importação de um arquivo { musicas: [{ ref, titulo… }], agendas: [{ data, cantos: { parte: [ref] } }] }.
 * Nunca altera o que já existe: música repetida é reaproveitada na agenda, e data já preenchida fica como está.
 */
export function prepararImportacao(
  arquivo: { musicas: unknown[]; agendas: unknown[] },
  atuais: { musicas: MusicaCompleta[]; agenda: AgendaCompleta[] },
  { rascunho, uid, email }: { rascunho: boolean; uid: string; email: string },
): { resumo: ResumoDaImportacao; mudancas: Record<string, unknown> } {
  const resumo: ResumoDaImportacao = { novas: 0, existentes: [], problemas: [], agendasNovas: [], agendasMantidas: [] };
  const mudancas: Record<string, unknown> = {};
  type Conhecida = Pick<MusicaCompleta, "id" | "titulo" | "autor" | "parte" | "youtube" | "fonte">;
  const conhecidas: Conhecida[] = [...atuais.musicas];
  const igual = (m: Omit<Conhecida, "id">) =>
    conhecidas.find((x) => {
      if (m.fonte && x.fonte === m.fonte) return true;
      const a = idDoYoutube(m.youtube), b = idDoYoutube(x.youtube);
      if (a && b) return a === b;
      return [x.titulo, x.autor, x.parte].map(comparavel).join("|") === [m.titulo, m.autor, m.parte].map(comparavel).join("|");
    });

  const idDaRef = new Map<string, string>();
  arquivo.musicas.forEach((bruta, i) => {
    const c = (bruta && typeof bruta === "object" ? bruta : {}) as Bruto;
    const v = validarMusica({ ...c, autor: txt(c.autor) || "Autor não informado", situacao: rascunho ? "draft" : "active" });
    if (!v.ok) {
      resumo.problemas.push(`${txt(c.titulo) || `Música ${i + 1}`}: ${v.erros.join(", ")}`);
      return;
    }
    const repetida = igual(v.m);
    const id = repetida?.id ?? novaChave();
    if (txt(c.ref)) idDaRef.set(txt(c.ref), id);
    if (repetida) {
      resumo.existentes.push(v.m.titulo);
      return;
    }
    conhecidas.push({ ...v.m, id });
    mudancas[`${MUSICAS}/${id}`] = musicaParaOBanco(v.m, undefined, uid);
    resumo.novas++;
  });

  const existentes = new Set(conhecidas.map((m) => m.id));
  const datas = new Set(atuais.agenda.map((a) => a.data));
  const usadas = new Set(atuais.agenda.map((a) => a.id));
  const trocar = (v: unknown) => lista(v).map((ref) => idDaRef.get(ref) ?? ref);
  arquivo.agendas.forEach((bruta, i) => {
    const c = (bruta && typeof bruta === "object" ? bruta : {}) as Bruto;
    const e = c.especial as Bruto | null | undefined;
    const cantos = Object.fromEntries(Object.entries((c.cantos ?? {}) as Bruto).map(([k, v]) => [k, trocar(v)]));
    const v = validarAgenda({ ...c, cantos, especial: e ? { nome: e.nome, cantos: trocar(e.cantos) } : null }, existentes);
    if (!v.ok) {
      resumo.problemas.push(`Agenda ${txt(c.data) || i + 1}: ${v.erros.join(", ")}`);
      return;
    }
    if (datas.has(v.a.data)) {
      resumo.agendasMantidas.push(v.a.data);
      return;
    }
    // O arquivo pode trazer mais de uma celebração para o mesmo dia.
    const id = chaveLivre(v.a.data, usadas);
    if (!id) {
      resumo.problemas.push(`Agenda ${v.a.data}: celebrações demais no mesmo dia`);
      return;
    }
    usadas.add(id);
    mudancas[`${AGENDA}/${id}`] = agendaParaOBanco(v.a, undefined, uid, email);
    resumo.agendasNovas.push(v.a.data);
  });
  return { resumo, mudancas };
}

/** Grava tudo numa única operação: ou entra a importação inteira, ou nada. */
export const gravarImportacao = (mudancas: Record<string, unknown>, token: string) => atualizar("", mudancas, token);

export const excluirAgenda = (id: string, token: string) => apagar(`${AGENDA}/${id}`, token);

/** Restaura um backup exportado pelo painel (do site novo ou do Blogger): mesmo formato bruto. */
export async function restaurar(musicas: Bruto, agenda: Bruto, token: string) {
  // Numa única operação: ou troca tudo, ou nada muda.
  await atualizar("", { [MUSICAS]: musicas, [AGENDA]: agenda }, token);
}
