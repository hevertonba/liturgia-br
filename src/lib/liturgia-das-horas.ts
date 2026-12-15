import { cacheLife } from "next/cache";

// Texto do Ofício Divino (tradução oficial da CNBB), lido da API do liturgiadashoras.online pelo servidor
// e reduzido a um formato simples para a página /liturgia-das-horas.

const ORIGEM = "https://liturgiadashoras.online/api/v1/office";

export const HORAS_DO_OFICIO = {
  oficio: "office_of_readings",
  laudes: "lauds",
  terca: "terce",
  sexta: "sext",
  noa: "ninth_hour",
  vesperas: "vespers",
  completas: "compline",
} as const;
export type HoraDoOficio = keyof typeof HORAS_DO_OFICIO;

/** Salmos do Invitatório (quando o Ofício das Leituras ou as Laudes são a primeira Hora do dia). */
export const SALMOS_DO_INVITATORIO = ["94", "23", "66", "99"] as const;
export type SalmoDoInvitatorio = (typeof SALMOS_DO_INVITATORIO)[number];
export const comInvitatorio = (h: HoraDoOficio) => h === "oficio" || h === "laudes";

export type SecaoDoOficio = {
  parte: string;
  titulo: string;
  referencia: string;
  subtitulo: string;
  antifona: string;
  antifonaFinal: string;
  texto: string;
  /** Fórmulas à escolha (Ato Penitencial das Completas). */
  opcoes?: { nome: string; texto: string }[];
};
export type OficioDoDia =
  | { ok: true; data: string; hora: HoraDoOficio; dia: DiaLiturgico; secoes: SecaoDoOficio[] }
  | { ok: false; data: string; hora: HoraDoOficio; motivo: string };
export type DiaLiturgico = { celebracao: string; tempo: string; semana: string; salterio: string; ciclo: string };

// Nome de cada parte quando o original não traz título.
const NOMES: Record<string, string> = {
  opening: "Abertura",
  invitatory: "Invitatório",
  penitential_act: "Ato Penitencial",
  hymn: "Hino",
  psalmody_1: "Salmodia",
  psalmody_2: "",
  psalmody_3: "",
  verse: "Versículo",
  first_long_reading: "Primeira leitura",
  second_long_reading: "Segunda leitura",
  long_responsory: "Responsório",
  reading: "Leitura breve",
  short_reading: "Leitura breve",
  responsory: "Responsório breve",
  short_responsory: "Responsório breve",
  gospel_canticle: "Cântico evangélico",
  intercessions: "Preces",
  lords_prayer: "Pai-Nosso",
  prayer: "Oração",
  collect: "Oração",
  conclusion: "Conclusão",
  blessing: "Bênção",
  marian_antiphon: "Antífona a Nossa Senhora",
};
const TEMPOS: Record<string, string> = {
  ADVENT: "Tempo do Advento",
  CHRISTMAS: "Tempo do Natal",
  LENT: "Tempo da Quaresma",
  EASTER_TRIDUUM: "Tríduo Pascal",
  EASTER: "Tempo Pascal",
  ORDINARY_TIME: "Tempo Comum",
};

const txt = (v: unknown) => (typeof v === "string" ? v.trim() : "");
const capitalizar = (s: string) => (s === s.toUpperCase() && s.length > 3 ? s.charAt(0) + s.slice(1).toLowerCase() : s);

type Bruto = Record<string, unknown>;

function secao(slot: string, c: Bruto): SecaoDoOficio {
  const titulo = capitalizar(txt(c.title)) || NOMES[slot] || "";
  let texto = txt(c.text);
  // Muitas partes repetem o próprio nome na primeira linha ("Preces", "Oração", "Hino").
  const linhas = texto.split("\n");
  const primeira = (linhas[0] ?? "").trim().toLowerCase();
  if ([titulo.toLowerCase(), (NOMES[slot] ?? "").toLowerCase(), "pai-nosso"].includes(primeira) && primeira) {
    texto = linhas.slice(1).join("\n").replace(/^\s*\n/, "");
  }
  const opcoes = Array.isArray(c.options)
    ? (c.options as Bruto[]).map((o) => ({
        nome: txt(o.label),
        texto: ((o.lines as Bruto[] | undefined) ?? []).map((l) => `${txt(l.marker)} ${txt(l.text)}`.trim()).join("\n"),
      }))
    : undefined;
  return {
    parte: slot,
    titulo,
    referencia: txt(c.reference),
    subtitulo: txt(c.subtitle),
    antifona: txt(c.antiphon),
    antifonaFinal: txt(c.finalAntiphon),
    texto,
    ...(opcoes?.length ? { opcoes } : {}),
  };
}

/** O Invitatório vem à parte: abertura (V./R.) e salmo com antífona e Glória. */
function invitatorio(intro: Bruto | undefined): SecaoDoOficio[] {
  const partes = Object.fromEntries(((intro?.sections as Bruto[] | undefined) ?? []).map((s) => [txt(s.slot), (s.content as Bruto) ?? {}]));
  const abertura = partes.invitatory_opening;
  const salmo = partes.invitatory_psalm;
  if (!abertura || !salmo) return [];
  const vazio = { referencia: "", subtitulo: "", antifona: "", antifonaFinal: "" };
  return [
    { ...vazio, parte: "invitatory_opening", titulo: "Invitatório", texto: `V. ${txt(abertura.verse)}\nR. ${txt(abertura.response)}` },
    {
      parte: "invitatory_psalm",
      titulo: "",
      referencia: txt(salmo.reference).replace(/^Sl\s*/, "Salmo ") || txt(salmo.title),
      subtitulo: "",
      antifona: txt(partes.invitatory_antiphon?.text) || txt((intro?.antiphon as Bruto | undefined)?.text),
      antifonaFinal: txt(partes.invitatory_final_antiphon?.text),
      texto: [txt(salmo.text), txt(partes.invitatory_doxology?.text)].filter(Boolean).join("\n\n"),
    },
  ];
}

function diaLiturgico(d: Bruto | null | undefined): DiaLiturgico {
  const cel = (d?.primary_celebration as Bruto | null) ?? null;
  const semana = typeof d?.temporal_week === "number" ? `${d.temporal_week}ª semana` : "";
  return {
    celebracao: txt(cel?.display_title),
    tempo: TEMPOS[txt(d?.season)] ?? "",
    semana,
    salterio: typeof d?.psalter_week === "number" ? `${d.psalter_week}ª semana do Saltério` : "",
    ciclo: txt(d?.liturgical_cycle),
  };
}

export async function oficioDoDia(data: string, hora: HoraDoOficio, salmoInvitatorio: SalmoDoInvitatorio | null = null): Promise<OficioDoDia> {
  "use cache";
  cacheLife("hours");
  const q = new URLSearchParams({ date: data, calendar: "brazil_general", hour: HORAS_DO_OFICIO[hora] });
  if (hora === "oficio") {
    q.set("variant", "standard");
    q.set("time_mode", "diurnal");
  }
  if (salmoInvitatorio && comInvitatorio(hora)) {
    q.set("introduction", "invitatory");
    q.set("invitatoryPsalm", salmoInvitatorio);
  }
  // Falha de rede lança erro (e não entra no cache); "ainda não disponível" é uma resposta válida.
  const r = await fetch(`${ORIGEM}?${q}`, { headers: { accept: "application/json" }, signal: AbortSignal.timeout(15_000) });
  const j = (await r.json().catch(() => null)) as Bruto | null;
  if (!j) throw new Error(`Resposta inválida (${r.status})`);
  const office = (j.result as Bruto | undefined)?.office as Bruto | undefined;
  const secoes = [...invitatorio(office?.introduction as Bruto | undefined), ...((office?.sections as Bruto[] | undefined) ?? [])
    .map((s) => secao(txt(s.slot), (s.content as Bruto) ?? {}))
    .filter((s) => s.texto || s.antifona || s.opcoes)];
  if (!String(j.status).startsWith("RESOLVED") || !secoes.length) {
    if (r.status >= 500) throw new Error(`Erro ${r.status}`);
    return { ok: false, data, hora, motivo: "O texto desta Hora ainda não está disponível para este dia. Escolha outra Hora ou uma data mais próxima." };
  }
  return { ok: true, data, hora, dia: diaLiturgico((j.result as Bruto).liturgical_day as Bruto), secoes };
}
