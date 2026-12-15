import "server-only";
import { cacheLife } from "next/cache";
import { lerUltimos } from "@/lib/firebase-rest";
import { PARTES_DA_AGENDA, chaveDaParte, type Agenda, type GrupoDaAgenda, type Musica } from "@/app/(conteudo)/musicas-para-missa/dados";

// Catálogo de Músicas para Missa e agenda de celebrações, lidos do mesmo banco do Blogger
// (musicasParaMissa e agendaMissa). O servidor só repassa ao navegador as músicas publicadas e os
// campos públicos (sem ids de usuários nem e-mails de quem editou).

type Bruto = Record<string, unknown>;
const txt = (v: unknown) => (typeof v === "string" ? v.trim() : "");
const lista = (v: unknown): string[] =>
  (Array.isArray(v) ? v : v == null || v === "" ? [] : typeof v === "object" ? Object.values(v as object) : [v]).filter(
    (x): x is string => typeof x === "string" && x !== "",
  );

function lerMusica(id: string, m: Bruto): Musica {
  const mostrarCifra = m.showChords === true;
  return {
    id,
    titulo: txt(m.title) || "Sem título",
    autor: txt(m.author),
    subautor: txt(m.subauthor),
    parte: txt(m.part),
    tempo: txt(m.season),
    descricao: txt(m.description),
    letra: typeof m.lyrics === "string" ? m.lyrics : "",
    cifra: mostrarCifra && typeof m.chords === "string" ? m.chords : "",
    cifraMelodica: mostrarCifra && typeof m.melodicChords === "string" ? m.melodicChords : "",
    youtube: txt(m.youtube),
    parteFixa: m.fixed === true,
    solenidade: m.solemnity === true,
    memoria: m.memory === true,
    antifona: m.antiphon === true,
  };
}

function lerAgenda(data: string, s: Bruto, publicas: Set<string>): Agenda {
  const cantos = (s.songs ?? {}) as Bruto;
  const grupos: GrupoDaAgenda[] = [];
  for (const parte of PARTES_DA_AGENDA) {
    const ids = lista(cantos[chaveDaParte(parte)] ?? cantos[parte]).filter((id) => publicas.has(id));
    if (ids.length) grupos.push({ chave: chaveDaParte(parte), nome: parte, ids });
  }
  const especial = s.specialCategory as Bruto | undefined;
  if (especial && txt(especial.name)) {
    const ids = lista(especial.songs).filter((id) => publicas.has(id));
    if (ids.length) grupos.push({ chave: "_especial", nome: txt(especial.name), ids, especial: true });
  }
  const ordem = lista(s.order);
  if (ordem.length) {
    const pos = (k: string) => (ordem.indexOf(k) < 0 ? 99 : ordem.indexOf(k));
    grupos.sort((a, b) => pos(a.chave) - pos(b.chave));
  }
  return { data, titulo: txt(s.title), tempo: txt(s.season), ciclo: txt(s.cycle), descricao: txt(s.description), leituras: txt(s.readings), grupos };
}

export type Acervo = { musicas: Musica[]; agenda: Agenda[] };

export async function carregarAcervo(): Promise<Acervo> {
  "use cache";
  cacheLife("minutes");
  const [brutoMusicas, brutoAgenda] = await Promise.all([lerUltimos<Bruto>("musicasParaMissa", 2000), lerUltimos<Bruto>("agendaMissa", 1000)]);
  const musicas = Object.entries(brutoMusicas)
    .filter(([, m]) => m && typeof m === "object" && (!m.status || m.status === "active"))
    .map(([id, m]) => lerMusica(id, m))
    .sort((a, b) => a.titulo.localeCompare(b.titulo, "pt-BR"));
  const publicas = new Set(musicas.map((m) => m.id));
  const agenda = Object.entries(brutoAgenda)
    .filter(([data, s]) => /^\d{4}-\d{2}-\d{2}$/.test(data) && s && typeof s === "object")
    .map(([data, s]) => lerAgenda(data, s, publicas))
    .sort((a, b) => a.data.localeCompare(b.data));
  return { musicas, agenda };
}
