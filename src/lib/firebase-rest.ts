import "server-only";
import { createSign, randomInt } from "node:crypto";

// Acesso ao Realtime Database do Firebase pela API REST, só no servidor. O navegador nunca fala
// direto com o banco: fala com as rotas do site, que conferem quem é a pessoa e validam os dados.
//
// Credencial do servidor (opcional, em ordem de preferência):
//   FIREBASE_SERVICE_ACCOUNT — JSON da conta de serviço do projeto (Firebase › Configurações ›
//     Contas de serviço › Gerar nova chave). Com ela o servidor lê e grava mesmo com as regras do
//     banco fechadas para o público.
//   FIREBASE_DATABASE_AUTH — segredo legado do banco, mesmo efeito.
// Sem nenhuma das duas, o servidor usa o token da pessoa conectada (quando houver) e, no resto,
// depende das regras do banco permitirem acesso público, como no Blogger.
//
// FIREBASE_DATABASE_URL — endereço do banco (padrão: o mesmo do Blogger).

const BASE = (process.env.FIREBASE_DATABASE_URL ?? "https://decide-brasil-default-rtdb.firebaseio.com").replace(/\/$/, "");

/* ---------- token de conta de serviço (OAuth 2, assinado aqui mesmo) ---------- */
let tokenDoServico: { valor: string; expira: number } | null = null;

async function tokenDaContaDeServico(): Promise<string | null> {
  const bruto = process.env.FIREBASE_SERVICE_ACCOUNT;
  if (!bruto) return null;
  if (tokenDoServico && tokenDoServico.expira > Date.now() + 60_000) return tokenDoServico.valor;
  const conta = JSON.parse(bruto) as { client_email: string; private_key: string; token_uri?: string };
  const agora = Math.floor(Date.now() / 1000);
  const b64 = (o: object) => Buffer.from(JSON.stringify(o)).toString("base64url");
  const aud = conta.token_uri ?? "https://oauth2.googleapis.com/token";
  const corpo = `${b64({ alg: "RS256", typ: "JWT" })}.${b64({
    iss: conta.client_email,
    scope: "https://www.googleapis.com/auth/firebase.database https://www.googleapis.com/auth/userinfo.email",
    aud,
    iat: agora,
    exp: agora + 3600,
  })}`;
  const assinatura = createSign("RSA-SHA256").update(corpo).sign(conta.private_key.replace(/\\n/g, "\n"), "base64url");
  const r = await fetch(aud, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer", assertion: `${corpo}.${assinatura}` }),
    cache: "no-store",
  });
  if (!r.ok) throw new Error(`Conta de serviço recusada (${r.status})`);
  const j = (await r.json()) as { access_token: string; expires_in: number };
  tokenDoServico = { valor: j.access_token, expira: Date.now() + j.expires_in * 1000 };
  return j.access_token;
}

/** O servidor tem credencial própria (e pode, portanto, trabalhar com o banco fechado ao público)? */
export const temCredencialDoServidor = () => !!(process.env.FIREBASE_SERVICE_ACCOUNT || process.env.FIREBASE_DATABASE_AUTH);

async function endereco(caminho: string, consulta: Record<string, string> = {}, tokenDaPessoa?: string) {
  const q = new URLSearchParams(consulta);
  const servico = await tokenDaContaDeServico();
  if (servico) q.set("access_token", servico);
  else if (process.env.FIREBASE_DATABASE_AUTH) q.set("auth", process.env.FIREBASE_DATABASE_AUTH);
  else if (tokenDaPessoa) q.set("auth", tokenDaPessoa);
  const s = q.toString();
  return `${BASE}/${caminho}.json${s ? `?${s}` : ""}`;
}

async function pedir<T>(metodo: string, caminho: string, opcoes: { consulta?: Record<string, string>; corpo?: unknown; token?: string } = {}): Promise<T> {
  const r = await fetch(await endereco(caminho, opcoes.consulta, opcoes.token), {
    method: metodo,
    body: opcoes.corpo === undefined ? undefined : JSON.stringify(opcoes.corpo),
    headers: opcoes.corpo === undefined ? undefined : { "Content-Type": "application/json" },
    cache: "no-store",
  });
  if (!r.ok) throw new ErroDoBanco(r.status);
  return (await r.json()) as T;
}

export class ErroDoBanco extends Error {
  constructor(readonly status: number) {
    super(status === 401 || status === 403 ? "O banco recusou a operação (permissão)." : `Firebase respondeu ${status}`);
  }
}

export const ler = <T>(caminho: string, consulta?: Record<string, string>, token?: string) => pedir<T | null>("GET", caminho, { consulta, token });
export const gravar = (caminho: string, valor: unknown, token?: string) => pedir("PUT", caminho, { corpo: valor, token });
export const atualizar = (caminho: string, valores: Record<string, unknown>, token?: string) => pedir("PATCH", caminho, { corpo: valores, token });
export const apagar = (caminho: string, token?: string) => pedir("DELETE", caminho, { token });

export async function lerUltimos<T>(caminho: string, quantos: number, token?: string): Promise<Record<string, T>> {
  return (await ler<Record<string, T>>(caminho, { orderBy: '"$key"', limitToLast: String(quantos) }, token)) ?? {};
}

export async function acrescentar(caminho: string, valor: unknown, token?: string): Promise<string> {
  return (await pedir<{ name: string }>("POST", caminho, { corpo: valor, token })).name;
}

/** Chave no formato das chaves automáticas do Firebase (ordem cronológica). */
export function novaChave() {
  const ALFABETO = "-0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ_abcdefghijklmnopqrstuvwxyz";
  let agora = Date.now();
  let tempo = "";
  for (let i = 0; i < 8; i++) {
    tempo = ALFABETO[agora % 64] + tempo;
    agora = Math.floor(agora / 64);
  }
  let resto = "";
  for (let i = 0; i < 12; i++) resto += ALFABETO[randomInt(64)];
  return tempo + resto;
}
