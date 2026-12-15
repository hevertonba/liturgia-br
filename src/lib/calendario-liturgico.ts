// Cálculo do calendário litúrgico (Rito Romano, calendário do Brasil).
//
// Substitui os scripts das páginas do Blogger: a de Posições Litúrgicas escolhia o tempo só
// pelo mês (fevereiro e março sempre "Quaresma", abril e maio sempre "Páscoa"), e a do Ano
// Litúrgico errava a data do Batismo do Senhor. Aqui as datas móveis partem da Páscoa.
//
// Particularidades do Brasil: Epifania no domingo entre 2 e 8 de janeiro; Ascensão no
// 7º domingo da Páscoa (transferida da quinta-feira).

const DIA = 86_400_000;

/** Data local à meia-noite. */
export function dia(ano: number, mes: number, d: number) {
  return new Date(ano, mes - 1, d);
}
export function somarDias(data: Date, n: number) {
  const r = new Date(data);
  r.setDate(r.getDate() + n);
  return r;
}
export function inicioDoDia(data: Date) {
  return new Date(data.getFullYear(), data.getMonth(), data.getDate());
}
export function diasEntre(a: Date, b: Date) {
  return Math.round((inicioDoDia(b).getTime() - inicioDoDia(a).getTime()) / DIA);
}
const mesmoDia = (a: Date, b: Date) => diasEntre(a, b) === 0;

/** Domingo de Páscoa (algoritmo de Meeus/Jones/Butcher, calendário gregoriano). */
export function pascoa(ano: number) {
  const a = ano % 19;
  const b = Math.floor(ano / 100);
  const c = ano % 100;
  const d = Math.floor(b / 4);
  const e = b % 4;
  const f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4);
  const k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const mes = Math.floor((h + l - 7 * m + 114) / 31);
  const diaDoMes = ((h + l - 7 * m + 114) % 31) + 1;
  return dia(ano, mes, diaDoMes);
}

/** 1º Domingo do Advento: o domingo entre 27 de novembro e 3 de dezembro. */
export function inicioDoAdvento(ano: number) {
  const d = dia(ano, 11, 27);
  return somarDias(d, (7 - d.getDay()) % 7);
}

/** Epifania (Brasil): domingo entre 2 e 8 de janeiro. */
export function epifania(ano: number) {
  const d = dia(ano, 1, 2);
  return somarDias(d, (7 - d.getDay()) % 7);
}

/** Batismo do Senhor: domingo depois da Epifania; segunda-feira se a Epifania cair em 7 ou 8. */
export function batismoDoSenhor(ano: number) {
  const ep = epifania(ano);
  return ep.getDate() >= 7 ? somarDias(ep, 1) : somarDias(ep, 7);
}

export type DatasMoveis = ReturnType<typeof datasMoveis>;

export function datasMoveis(ano: number) {
  const p = pascoa(ano);
  const advento = inicioDoAdvento(ano);
  return {
    epifania: epifania(ano),
    batismo: batismoDoSenhor(ano),
    cinzas: somarDias(p, -46),
    ramos: somarDias(p, -7),
    quintaSanta: somarDias(p, -3),
    sextaSanta: somarDias(p, -2),
    pascoa: p,
    ascensao: somarDias(p, 42),
    pentecostes: somarDias(p, 49),
    trindade: somarDias(p, 56),
    corpusChristi: somarDias(p, 60),
    sagradoCoracao: somarDias(p, 68),
    cristoRei: somarDias(advento, -7),
    advento,
    gaudete: somarDias(advento, 14),
    laetare: somarDias(p, -21),
    natal: dia(ano, 12, 25),
  };
}

export type Cor = "verde" | "roxo" | "branco" | "vermelho" | "rosa";
export const CORES: Record<Cor, { nome: string; hex: string }> = {
  verde: { nome: "Verde", hex: "#2e7d32" },
  roxo: { nome: "Roxo", hex: "#6a1b9a" },
  branco: { nome: "Branco", hex: "#b8963e" },
  vermelho: { nome: "Vermelho", hex: "#c62828" },
  rosa: { nome: "Rosa", hex: "#d81b78" },
};

export type Tempo = "advento" | "natal" | "comum" | "quaresma" | "triduo" | "pascal";
export const NOMES_DOS_TEMPOS: Record<Tempo, string> = {
  advento: "Advento",
  natal: "Tempo do Natal",
  comum: "Tempo Comum",
  quaresma: "Quaresma",
  triduo: "Tríduo Pascal",
  pascal: "Tempo Pascal",
};

/** Tempo litúrgico e cor do dia (sem considerar festas de santos). */
export function diaLiturgico(data: Date): { tempo: Tempo; cor: Cor; rotulo: string } {
  const hoje = inicioDoDia(data);
  const ano = hoje.getFullYear();
  const m = datasMoveis(ano);
  const batismoDesteAno = m.batismo;

  if (hoje >= m.natal || hoje <= batismoDesteAno) return { tempo: "natal", cor: "branco", rotulo: "Tempo do Natal" };
  if (hoje >= m.advento) {
    if (mesmoDia(hoje, m.gaudete)) return { tempo: "advento", cor: "rosa", rotulo: "Domingo Gaudete" };
    return { tempo: "advento", cor: "roxo", rotulo: "Advento" };
  }
  if (hoje >= m.cinzas && hoje < m.quintaSanta) {
    if (mesmoDia(hoje, m.laetare)) return { tempo: "quaresma", cor: "rosa", rotulo: "Domingo Laetare" };
    if (mesmoDia(hoje, m.ramos)) return { tempo: "quaresma", cor: "vermelho", rotulo: "Domingo de Ramos" };
    return { tempo: "quaresma", cor: "roxo", rotulo: hoje >= m.ramos ? "Semana Santa" : "Quaresma" };
  }
  if (hoje >= m.quintaSanta && hoje < m.pascoa) {
    if (mesmoDia(hoje, m.sextaSanta)) return { tempo: "triduo", cor: "vermelho", rotulo: "Sexta-feira Santa" };
    return { tempo: "triduo", cor: "branco", rotulo: "Tríduo Pascal" };
  }
  if (hoje >= m.pascoa && hoje <= m.pentecostes) {
    if (mesmoDia(hoje, m.pentecostes)) return { tempo: "pascal", cor: "vermelho", rotulo: "Pentecostes" };
    return { tempo: "pascal", cor: "branco", rotulo: "Tempo Pascal" };
  }
  return { tempo: "comum", cor: "verde", rotulo: "Tempo Comum" };
}

/** Ano litúrgico em curso: começa no 1º Domingo do Advento do ano civil anterior ou deste. */
export function anoLiturgico(data: Date) {
  const hoje = inicioDoDia(data);
  const ano = hoje.getFullYear();
  const inicio = hoje >= inicioDoAdvento(ano) ? ano : ano - 1;
  return {
    inicio,
    fim: inicio + 1,
    /** Ciclo dominical: A, B ou C (o ano que termina em 2026, 2029... é A). */
    cicloDominical: (["A", "B", "C"] as const)[inicio % 3],
    /** Ciclo ferial: ano I quando o ano litúrgico termina em ano ímpar. */
    cicloFerial: (inicio + 1) % 2 === 1 ? "I" : "II",
  };
}

export type PeriodoDoAno = { tempo: string; cor: Cor; inicio: Date; fim: Date; obs: string };

/** Períodos do ano civil `ano`, do Natal anterior ao Natal seguinte. */
export function periodosDoAno(ano: number): PeriodoDoAno[] {
  const m = datasMoveis(ano);
  const anterior = datasMoveis(ano - 1);
  const proximo = datasMoveis(ano + 1);
  return [
    { tempo: "Tempo do Natal", cor: "branco", inicio: anterior.natal, fim: m.batismo, obs: "Do Natal ao Batismo do Senhor" },
    { tempo: "Tempo Comum (1ª parte)", cor: "verde", inicio: somarDias(m.batismo, 1), fim: somarDias(m.cinzas, -1), obs: "Do dia seguinte ao Batismo do Senhor à véspera das Cinzas" },
    { tempo: "Quaresma", cor: "roxo", inicio: m.cinzas, fim: somarDias(m.quintaSanta, -1), obs: "Da Quarta-feira de Cinzas até a Quinta-feira Santa, antes da Missa da Ceia do Senhor" },
    { tempo: "Tríduo Pascal", cor: "vermelho", inicio: m.quintaSanta, fim: m.pascoa, obs: "Da Missa da Ceia do Senhor às Vésperas do Domingo da Páscoa" },
    { tempo: "Tempo Pascal", cor: "branco", inicio: m.pascoa, fim: m.pentecostes, obs: "Cinquenta dias, da Páscoa a Pentecostes" },
    { tempo: "Tempo Comum (2ª parte)", cor: "verde", inicio: somarDias(m.pentecostes, 1), fim: somarDias(m.advento, -1), obs: "De Pentecostes ao sábado antes do Advento (Cristo Rei é o último domingo)" },
    { tempo: "Advento", cor: "roxo", inicio: m.advento, fim: somarDias(m.natal, -1), obs: "Quatro semanas de preparação: início do novo ano litúrgico" },
    { tempo: "Tempo do Natal", cor: "branco", inicio: m.natal, fim: proximo.batismo, obs: "Do Natal ao Batismo do Senhor do ano seguinte" },
  ];
}

export type DataMovel = { nome: string; cor: Cor; data: Date; obs: string };

export function solenidadesMoveis(ano: number): DataMovel[] {
  const m = datasMoveis(ano);
  return [
    { nome: "Epifania do Senhor", cor: "branco", data: m.epifania, obs: "No Brasil, domingo entre 2 e 8 de janeiro." },
    { nome: "Batismo do Senhor", cor: "branco", data: m.batismo, obs: "Encerra o Tempo do Natal." },
    { nome: "Quarta-feira de Cinzas", cor: "roxo", data: m.cinzas, obs: "Início da Quaresma. Jejum e abstinência." },
    { nome: "Domingo de Ramos", cor: "vermelho", data: m.ramos, obs: "Início da Semana Santa." },
    { nome: "Domingo da Páscoa", cor: "branco", data: m.pascoa, obs: "Primeiro domingo após a lua cheia que segue o equinócio de março." },
    { nome: "Ascensão do Senhor", cor: "branco", data: m.ascensao, obs: "No Brasil, celebrada no 7º domingo da Páscoa." },
    { nome: "Pentecostes", cor: "vermelho", data: m.pentecostes, obs: "Cinquenta dias depois da Páscoa." },
    { nome: "Santíssima Trindade", cor: "branco", data: m.trindade, obs: "Domingo depois de Pentecostes." },
    { nome: "Corpus Christi", cor: "branco", data: m.corpusChristi, obs: "Quinta-feira depois da Santíssima Trindade." },
    { nome: "Sagrado Coração de Jesus", cor: "branco", data: m.sagradoCoracao, obs: "Sexta-feira depois do 2º domingo após Pentecostes." },
    { nome: "Cristo Rei do Universo", cor: "branco", data: m.cristoRei, obs: "Último domingo do Tempo Comum." },
    { nome: "1º Domingo do Advento", cor: "roxo", data: m.advento, obs: "Início do novo ano litúrgico." },
  ];
}
