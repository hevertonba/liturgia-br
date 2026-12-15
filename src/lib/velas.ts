// Velário Virtual: formato das velas e validação, compartilhados pela rota e pela página.

export const UFS = ["AC", "AL", "AP", "AM", "BA", "CE", "DF", "ES", "GO", "MA", "MT", "MS", "MG", "PA", "PB", "PR", "PE", "PI", "RJ", "RN", "RS", "RO", "RR", "SC", "SP", "SE", "TO"];
export const LIMITES = { nome: 60, cidade: 60, intencao: 500 };

export type Vela = { id: string; nome: string; cidade: string; uf: string; intencao: string; acesa: number };

const texto = (v: unknown, max: number) =>
  String(v ?? "")
    // remove caracteres de controle
    .replace(/[\u0000-\u0008\u000b-\u001f\u007f]/g, "")
    .replace(/[ \t]+/g, " ")
    .trim()
    .slice(0, max);

/** Normaliza um registro do banco (campos em inglês, como no Blogger). */
export function lerVela(id: string, d: Record<string, unknown> | null): Vela {
  return {
    id,
    nome: texto(d?.name, LIMITES.nome),
    cidade: texto(d?.city, LIMITES.cidade),
    uf: texto(d?.state, 2),
    intencao: texto(d?.motive, LIMITES.intencao),
    acesa: Number(d?.timestamp) || 0,
  };
}

/** Valida o pedido de uma vela nova; devolve o registro a gravar ou a mensagem de erro. */
export function validarVela(corpo: unknown): { ok: true; registro: Record<string, string | number> } | { ok: false; erro: string } {
  const c = (corpo ?? {}) as Record<string, unknown>;
  const nome = texto(c.nome, LIMITES.nome);
  const cidade = texto(c.cidade, LIMITES.cidade);
  const uf = texto(c.uf, 2).toUpperCase();
  const intencao = texto(c.intencao, LIMITES.intencao);
  if (!nome || !cidade || !uf || !intencao) return { ok: false, erro: "Preencha todos os campos para oferecer sua vela." };
  if (!UFS.includes(uf)) return { ok: false, erro: "Escolha uma UF válida." };
  if (/https?:\/\/|www\./i.test(`${nome} ${cidade} ${intencao}`)) return { ok: false, erro: "Links não são permitidos na intenção." };
  return { ok: true, registro: { name: nome, city: cidade, state: uf, motive: intencao, timestamp: Date.now() } };
}
