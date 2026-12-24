import { anoLiturgico, batismoDoSenhor, datasMoveis, dia as novaData, diaLiturgico, diasEntre, inicioDoDia, somarDias, type Tempo } from "./calendario-liturgico";

// Liturgia do dia no navegador: busca na API pública, celebrações múltiplas, regra do dia 24 de
// dezembro, cores e dados do calendário. Usado na Liturgia Diária e em Músicas para Missa.

const API = "https://liturgia.up.railway.app";

export type Opcao = { referencia?: string; titulo?: string; refrao?: string; texto: string };
export type Leitura = { ordem: number; tipo: string; rotulo: string; opcoes: Opcao[] };
export type Celebracao = {
  id: string;
  liturgia: string;
  cor: string;
  principal: boolean;
  oracoes: { coleta?: string; oferendas?: string; comunhao?: string; extras?: { titulo: string; texto: string }[] };
  antifonas: { entrada?: string; comunhao?: string };
  leituras: Leitura[];
};

/* ---------- datas como texto AAAA-MM-DD ---------- */
export const chaveDe = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
export const dataDe = (k: string) => {
  const [a, m, d] = k.split("-").map(Number);
  return new Date(a, m - 1, d);
};
export const somarNaChave = (k: string, n: number) => chaveDe(somarDias(dataDe(k), n));
export const chaveValida = (k: string | null) => (k && /^\d{4}-\d{2}-\d{2}$/.test(k) && chaveDe(dataDe(k)) === k ? k : null);

const normalizar = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

/* ---------- cores (as mesmas da página inicial) ---------- */
const CORES: [RegExp, string, string, string][] = [
  [/vermelho/, "Vermelho", "#a52a2a", "165,42,42"],
  [/roxo|violeta/, "Roxo", "#70439a", "112,67,154"],
  [/rosa/, "Rosa", "#b96d83", "185,109,131"],
  [/branco|dourado/, "Branco", "#b8860b", "184,134,11"],
  [/preto/, "Preto", "#343434", "52,52,52"],
];
export function corLiturgica(nome: string) {
  const achada = CORES.find(([re]) => re.test(nome.toLowerCase()));
  return achada ? { nome: achada[1], hex: achada[2], rgb: achada[3] } : { nome: "Verde", hex: "#2e7d32", rgb: "46,125,50" };
}

/* ---------- 24 e 25 de dezembro ---------- */
export const MISSA_DA_MANHA_24 = "missa-da-manha-natal-do-senhor";
/** Hora das Vésperas: a partir dela, o dia 24 passa do Advento para o Natal. */
export const HORA_DAS_VESPERAS = 18;

/**
 * Celebração que a página mostra quando a pessoa não escolheu nenhuma. No dia 24 de dezembro é a
 * Missa da manhã (Advento, roxo); só na noite do próprio dia 24 passa à Missa da Noite do Natal.
 */
export function celebracaoPadrao(lista: Celebracao[], data: string, hoje: string, depoisDas18: boolean) {
  const principal = lista.find((c) => c.principal) ?? lista[0];
  if (!data.endsWith("-12-24") || (data === hoje && depoisDas18)) return principal;
  return lista.find((c) => c.id === MISSA_DA_MANHA_24) ?? principal;
}

// Aclamações próprias, para quando a API não as traz.
const ACLAMACOES_DO_NATAL: Record<string, Opcao> = {
  [MISSA_DA_MANHA_24]: { refrao: "Aleluia, Aleluia, Aleluia.", texto: "Ó Sol da manhã, ó Sol de justiça, da eterna luz esplendor: vinde brilhar para o povo sentado na sombra da morte." },
  "missa-da-noite-natal-do-senhor": { referencia: "Lc 2,10-11", refrao: "Aleluia, Aleluia, Aleluia.", texto: "Eu vos trago a boa nova de uma grande alegria: é que hoje vos nasceu o Salvador, Cristo, o Senhor." },
  "natal-de-nosso-senhor-jesus-cristo-solenidade": { refrao: "Aleluia, Aleluia, Aleluia.", texto: "Despontou o santo dia para nós: ó nações, vinde adorar o Senhor Deus, porque hoje grande luz brilhou na terra!" },
};

/* ---------- busca ---------- */
async function pedir(versao: "v2" | "v3", data: string, sinal?: AbortSignal) {
  const [ano, mes, dia] = data.split("-").map(Number);
  const r = await fetch(`${API}/${versao}/?dia=${dia}&mes=${mes}&ano=${ano}`, { signal: sinal });
  if (!r.ok) throw new Error(`API ${versao}: ${r.status}`);
  return r.json();
}

/** Converte a resposta da v2 (uma celebração, leituras em grupos) para o formato da v3. */
function daV2(j: Record<string, unknown>): Celebracao {
  const l = (j.leituras ?? {}) as Record<string, Opcao[] | undefined>;
  const grupos: [string, string, string][] = [
    ["primeiraLeitura", "leitura", "Primeira Leitura"],
    ["salmo", "salmo", "Salmo Responsorial"],
    ["segundaLeitura", "leitura", "Segunda Leitura"],
    ["evangelho", "evangelho", "Evangelho"],
  ];
  const leituras: Leitura[] = grupos.flatMap(([chave, tipo, rotulo], i) => (Array.isArray(l[chave]) && l[chave].length ? [{ ordem: i + 1, tipo, rotulo, opcoes: l[chave] }] : []));
  const extras = (l.extras ?? []) as (Opcao & { tipo?: string })[];
  extras.forEach((e) => {
    const rotulo = e.tipo || e.titulo || "Texto litúrgico";
    const item = { ordem: 0, tipo: "extra", rotulo, opcoes: [e] };
    if (/an[uú]ncio|proclama[cç][aã]o|exulte/i.test(rotulo)) leituras.unshift(item);
    else if (/sequ[eê]ncia/i.test(rotulo)) leituras.splice(Math.max(0, leituras.findIndex((x) => x.tipo === "evangelho")), 0, item);
    else leituras.push(item);
  });
  return {
    id: "celebracao-do-dia",
    liturgia: String(j.liturgia ?? ""),
    cor: String(j.cor ?? ""),
    principal: true,
    oracoes: (j.oracoes ?? {}) as Celebracao["oracoes"],
    antifonas: (j.antifonas ?? {}) as Celebracao["antifonas"],
    leituras,
  };
}

/** Todas as celebrações do dia. Se a v3 falhar, usa a v2 (só a celebração principal). */
export async function buscarCelebracoes(data: string, sinal?: AbortSignal): Promise<Celebracao[]> {
  let lista: Celebracao[];
  try {
    const j = (await pedir("v3", data, sinal)) as { celebracoes?: Celebracao[] };
    if (!Array.isArray(j.celebracoes) || !j.celebracoes.length) throw new Error("sem celebrações");
    lista = j.celebracoes.map((c) => ({ ...c, oracoes: c.oracoes ?? {}, antifonas: c.antifonas ?? {}, leituras: c.leituras ?? [] }));
  } catch (e) {
    if (sinal?.aborted) throw e;
    const j = (await pedir("v2", data, sinal)) as Record<string, unknown>;
    if (j.erro || !j.leituras) throw new Error(String(j.erro ?? "sem leituras"));
    lista = [daV2(j)];
  }
  if (/-12-2[45]$/.test(data)) lista = await completarNatal(lista, data);
  return lista;
}

async function completarNatal(lista: Celebracao[], data: string): Promise<Celebracao[]> {
  const { VIGILIA_DO_NATAL, AURORA_DO_NATAL } = await import("./liturgia-natal");
  const itens = lista.map((c) => {
    const nome = c.id === MISSA_DA_MANHA_24 ? "Missa da manhã (Advento — 24 de dezembro)" : c.liturgia;
    const i = c.leituras.findIndex((l) => l.tipo === "evangelho");
    const ac = ACLAMACOES_DO_NATAL[c.id];
    const falta = ac && i >= 0 && !c.leituras.some((l) => l.tipo === "aclamacao");
    const leituras = falta ? [...c.leituras.slice(0, i), { ordem: 0, tipo: "aclamacao", rotulo: "Aclamação ao Evangelho", opcoes: [ac] }, ...c.leituras.slice(i)] : c.leituras;
    return { ...c, liturgia: nome, leituras };
  });
  const extra = data.endsWith("-24") ? VIGILIA_DO_NATAL : AURORA_DO_NATAL;
  if (!itens.some((c) => c.id === extra.id)) {
    const i = itens.findIndex((c) => (data.endsWith("-24") ? /missa da noite/i : /missa do dia|solenidade/i).test(c.liturgia));
    itens.splice(i >= 0 ? i : itens.length, 0, extra);
  }
  return itens;
}

export type ResumoDoDia = { liturgia: string; cor: string };
/** Celebração e cor dos próximos 7 dias, a partir de hoje. */
export async function buscarSemana(sinal?: AbortSignal): Promise<Record<string, ResumoDoDia>> {
  const r = await fetch(`${API}/v2/?periodo=7`, { signal: sinal });
  if (!r.ok) throw new Error(String(r.status));
  const j = (await r.json()) as Record<string, unknown>;
  const lista = (Array.isArray(j) ? j : (j.periodo ?? j.dados ?? [])) as { data?: string; liturgia?: string; cor?: string }[];
  const saida: Record<string, ResumoDoDia> = {};
  for (const d of lista) {
    const m = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(d.data ?? "");
    if (m) saida[`${m[3]}-${m[2]}-${m[1]}`] = { liturgia: d.liturgia ?? "", cor: d.cor ?? "" };
  }
  // Durante o dia 24 ainda é Advento; a API só informa a Missa da Noite.
  for (const k of Object.keys(saida)) if (k.endsWith("-12-24")) saida[k] = { liturgia: "Advento — 24 de dezembro", cor: "Roxo" };
  return saida;
}

/** Aclamação publicada pela CNBB, para os dias em que a API não a traz. */
export async function buscarAclamacaoDaCNBB(data: string, sinal?: AbortSignal): Promise<Opcao | null> {
  const r = await fetch(`https://api-liturgia.edicoescnbb.com.br/contents/in/date/${data}`, { signal: sinal });
  if (!r.ok) return null;
  const html = ((await r.json()) as { content?: { body?: string } }).content?.body ?? "";
  // DOMParser não executa scripts nem carrega imagens: só o texto é aproveitado.
  const doc = new DOMParser().parseFromString(html.replace(/<br\s*\/?>|<\/(?:p|div|center|h[1-6]|li|tr|table|blockquote|section|article)>/gi, "\n"), "text/html");
  const linhas = (doc.body.textContent ?? "").replace(/\u00a0/g, " ").split(/\n+/).map((l) => l.replace(/\s+/g, " ").trim()).filter(Boolean);
  const inicio = linhas.findIndex((l) => /^aclamacao ao evangelho[\s.:]*$/.test(normalizar(l)));
  const fim = linhas.findIndex((l, i) => i > inicio && l.length < 120 && /^evangelho\b/.test(normalizar(l)));
  if (inicio < 0 || fim <= inicio + 1) return null;
  const m = /^(.*?)(?:^|\s)R\.\s*(.+?)(?:\sV\.\s*(.+))?$/.exec(linhas.slice(inicio + 1, fim).join(" "));
  return m ? { referencia: m[1].trim(), refrao: m[2].trim(), texto: m[3]?.trim() ?? "" } : null;
}

/* ---------- texto bíblico ---------- */
export type Trecho = { versiculo?: string; texto: string };

const limpo = (s: string) =>
  s.replace(/<br\s*\/?>/gi, "\n").replace(/<[^>]*>/g, "").replace(/&nbsp;/g, " ").replace(/&quot;/g, "“").replace(/&amp;/g, "&").replace(/\r/g, "");

// Fórmulas que a página já mostra em separado; só saem quando ocupam a linha ou o fim do texto.
const FORMULA = /^[\s–—-]*(℣\.?|℟\.?)?\s*(o senhor esteja convosco|ele esta no meio de nos|palavra do senhor|palavra da salvacao|gracas a deus|gloria a vos,? senhor|proclamacao do evangelho de jesus cristo.*)[\s.!:]*$/;
const FIM = /\s*[–—-]\s*Palavra (?:do Senhor|da Salvação)[.!]?(?:\s*[–—-]?\s*(?:Graças a Deus|Glória a vós,? Senhor)[.!]?)?\s*$/i;

/** Parágrafos com os números de versículo separados do texto (a API os traz colados: "2partindo"). */
export function paragrafos(texto: string): Trecho[][] {
  return limpo(texto ?? "")
    .split("\n")
    .map((l) => l.trim())
    .filter((l) => l && !FORMULA.test(normalizar(l)))
    .map((l) => l.replace(FIM, ""))
    .filter(Boolean)
    .map((linha) => {
      // "2partindo", "10,1Jesus", "3b“Vai”" e a troca de capítulo "53, Quem"
      const re = /(^|[\s([“"‘'.,;:!?”’—–])(\d{1,3}(?:,\d{1,3})?(?:[a-d](?=[“"‘(A-ZÀ-Ú]))?)(?:(?=[“"‘(A-Za-zÀ-ú])|,\s?(?=[“"‘(A-ZÀ-Ú]))/g;
      const partes: Trecho[] = [];
      let ini = 0;
      let versiculo: string | undefined;
      for (const m of linha.matchAll(re)) {
        const corte = m.index + m[1].length;
        const antes = linha.slice(ini, corte);
        if (antes.trim() || versiculo) partes.push({ versiculo, texto: antes });
        versiculo = m[2];
        ini = m.index + m[0].length;
      }
      partes.push({ versiculo, texto: linha.slice(ini) });
      return partes;
    });
}
/** O mesmo texto sem números de versículo, para a leitura em voz alta. */
export const textoCorrido = (texto: string) => paragrafos(texto).map((p) => p.map((t) => t.texto).join("")).join("\n");
export const contarPalavras = (texto: string) => textoCorrido(texto).match(/\S+/g)?.length ?? 0;

/* ---------- calendário do dia ---------- */
export type Grau = "Solenidade" | "Festa" | "Memória" | "Domingo" | "Féria" | "Tríduo Pascal" | "Comemoração";
export function grauDaCelebracao(liturgia: string, data: Date): Grau {
  const l = normalizar(liturgia);
  if (/solenidade/.test(l)) return "Solenidade";
  if (/\bfesta\b/.test(l)) return "Festa";
  if (/memoria/.test(l)) return "Memória";
  if (/fieis defuntos/.test(l)) return "Comemoração";
  if (data.getDay() !== 0 && /paixao do senhor|ceia do senhor|vigilia pascal/.test(l)) return "Tríduo Pascal";
  const comum = /feira|semana|depois d|oitava|advento/.test(l);
  if (!comum && /natal do senhor|vigilia do natal|natal de nosso|epifania|ascensao do senhor|pentecostes|santissima trindade|corpo e sangue|sagrado coracao|rei do universo|pascoa/.test(l) && !/domingo d[ao] pascoa$/.test(l)) return "Solenidade";
  return data.getDay() === 0 ? "Domingo" : "Féria";
}

export type InfoDoDia = {
  tempo: Tempo;
  nomeDoTempo: string;
  semana: number;
  nomeDaSemana: string;
  salterio: string;
  progresso: number;
  cicloDominical: string;
  cicloFerial: string;
};

export function infoDoDia(data: Date): InfoDoDia {
  const hoje = inicioDoDia(data);
  const ano = hoje.getFullYear();
  const m = datasMoveis(ano);
  const { tempo } = diaLiturgico(hoje);
  const domingo = somarDias(hoje, -hoje.getDay());
  let inicio: Date;
  let fim: Date;
  let semana = 0;
  let nomeDaSemana = "";
  let salterio = 0;
  if (tempo === "advento") {
    [inicio, fim] = [m.advento, novaData(ano, 12, 24)];
    semana = diasEntre(m.advento, domingo) / 7 + 1;
  } else if (tempo === "natal") {
    const natal = hoje >= m.natal ? m.natal : novaData(ano - 1, 12, 25);
    [inicio, fim] = [natal, batismoDoSenhor(natal.getFullYear() + 1)];
    const passados = diasEntre(natal, hoje);
    nomeDaSemana = passados === 0 ? "Natal do Senhor" : passados < 8 ? "Oitava do Natal" : hoje < m.epifania ? "Antes da Epifania" : diasEntre(hoje, m.batismo) === 0 ? "Batismo do Senhor" : "Epifania do Senhor";
    salterio = passados < 8 ? 1 : 2;
  } else if (tempo === "quaresma" || tempo === "triduo") {
    [inicio, fim] = [m.cinzas, somarDias(m.pascoa, -1)];
    const primeiro = somarDias(m.pascoa, -42);
    if (hoje < primeiro) [nomeDaSemana, salterio] = ["Depois das Cinzas", 4];
    else if (hoje >= m.ramos) [nomeDaSemana, salterio, semana] = [tempo === "triduo" ? "Tríduo Pascal" : "Semana Santa", 2, 6];
    else semana = diasEntre(primeiro, domingo) / 7 + 1;
  } else if (tempo === "pascal") {
    [inicio, fim] = [m.pascoa, m.pentecostes];
    semana = Math.min(7, diasEntre(m.pascoa, domingo) / 7 + 1);
    if (diasEntre(hoje, m.pentecostes) === 0) nomeDaSemana = "Pentecostes";
    else if (semana === 1) nomeDaSemana = "Oitava da Páscoa";
  } else if (hoje < m.cinzas) {
    const base = somarDias(m.batismo, -m.batismo.getDay());
    semana = diasEntre(base, domingo) / 7 + 1;
    [inicio, fim] = [somarDias(m.batismo, 1), somarDias(m.advento, -1)];
  } else {
    semana = 34 - diasEntre(domingo, m.cristoRei) / 7;
    [inicio, fim] = [somarDias(m.batismo, 1), somarDias(m.advento, -1)];
  }
  const ciclo = anoLiturgico(hoje);
  const progresso = tempo === "comum" ? (semana / 34) * 100 : ((diasEntre(inicio, hoje) + 1) / (diasEntre(inicio, fim) + 1)) * 100;
  return {
    tempo,
    nomeDoTempo: { advento: "Advento", natal: "Tempo do Natal", comum: "Tempo Comum", quaresma: "Quaresma", triduo: "Tríduo Pascal", pascal: "Tempo Pascal" }[tempo],
    semana,
    nomeDaSemana: nomeDaSemana || `${semana}ª Semana`,
    salterio: ["I", "II", "III", "IV"][(salterio || ((semana - 1) % 4) + 1) - 1],
    progresso: Math.min(100, Math.round(progresso)),
    cicloDominical: { A: "Ano A (Mateus)", B: "Ano B (Marcos)", C: "Ano C (Lucas)" }[ciclo.cicloDominical],
    cicloFerial: ciclo.cicloFerial === "I" ? "Ano I (ímpar)" : "Ano II (par)",
  };
}

/** Glória e Credo previstos para a celebração. */
export function hinosDaMissa(info: InfoDoDia, grau: Grau, liturgia: string, data: Date) {
  const l = normalizar(liturgia);
  const m = datasMoveis(data.getFullYear());
  const dias = (d: Date) => diasEntre(d, data);
  if (dias(m.sextaSanta) === 0 || /defuntos/.test(l)) return { gloria: false, credo: false };
  if (dias(m.quintaSanta) === 0 || dias(somarDias(m.pascoa, -1)) === 0) return { gloria: true, credo: false };
  const domingoSemGloria = info.tempo === "advento" || info.tempo === "quaresma";
  const oitava = (dias(m.pascoa) >= 0 && dias(m.pascoa) < 8) || /oitava d[eo] natal/.test(l);
  return {
    gloria: grau === "Solenidade" || grau === "Festa" || oitava || (data.getDay() === 0 && !domingoSemGloria),
    credo: grau === "Solenidade" || data.getDay() === 0,
  };
}
