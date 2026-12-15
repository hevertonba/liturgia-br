import "server-only";
import { X509Certificate, createVerify } from "node:crypto";
import { cookies } from "next/headers";

// Contas e sessão do site, com o Firebase Authentication (e-mail e senha) do projeto decide-brasil.
// O navegador manda e-mail e senha só para as rotas do site; a senha vai direto ao Firebase e não é
// gravada em lugar nenhum. A sessão fica em cookies HttpOnly (o JavaScript da página não os lê), e
// cada pedido confere a assinatura do token do Firebase aqui no servidor.

const PROJETO = process.env.FIREBASE_PROJECT_ID ?? "decide-brasil";
// Chave de API web do projeto: é pública por natureza (já estava nas páginas do Blogger) e só
// identifica o projeto; quem protege os dados são as regras do banco e as verificações daqui.
const CHAVE = process.env.FIREBASE_API_KEY ?? "AIzaSyAeJrBDFj7et1gRYheS2lLZQYqdc_USjiw";

/** Contas com acesso de administração (painel das Músicas e moderação da Comunidade). */
export const ADMINS = new Set(
  (process.env.ADMIN_UIDS ?? "5TMMUVjgN7hjFcm2HNCtC4dNS2k1")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean),
);

export type Usuario = { uid: string; email: string; nome: string };

const COOKIE_TOKEN = "lbr_sessao";
const COOKIE_RENOVACAO = "lbr_renovacao";
const opcoesDoCookie = (maxAge: number) => ({
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax" as const,
  path: "/",
  maxAge,
});

/* ---------- Firebase Authentication (REST) ---------- */
const MENSAGENS: Record<string, string> = {
  INVALID_LOGIN_CREDENTIALS: "E-mail ou senha incorretos.",
  INVALID_PASSWORD: "E-mail ou senha incorretos.",
  EMAIL_NOT_FOUND: "E-mail ou senha incorretos.",
  USER_DISABLED: "Esta conta foi desativada.",
  EMAIL_EXISTS: "Já existe uma conta com este e-mail.",
  INVALID_EMAIL: "E-mail inválido.",
  OPERATION_NOT_ALLOWED: "Cadastro desativado no Firebase.",
  TOO_MANY_ATTEMPTS_TRY_LATER: "Muitas tentativas. Aguarde alguns minutos e tente de novo.",
  WEAK_PASSWORD: "A senha precisa ter pelo menos 8 caracteres.",
};
export class ErroDeConta extends Error {}

async function identidade<T>(metodo: string, corpo: Record<string, unknown>): Promise<T> {
  const r = await fetch(`https://identitytoolkit.googleapis.com/v1/accounts:${metodo}?key=${CHAVE}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(corpo),
    cache: "no-store",
  });
  const j = (await r.json()) as T & { error?: { message: string } };
  if (!r.ok) {
    const codigo = j.error?.message?.split(" ")[0] ?? "";
    throw new ErroDeConta(MENSAGENS[codigo] ?? "Não foi possível concluir. Tente novamente.");
  }
  return j;
}

type Tokens = { idToken: string; refreshToken: string; expiresIn: string };

export async function entrar(email: string, senha: string): Promise<Usuario> {
  const t = await identidade<Tokens>("signInWithPassword", { email, password: senha, returnSecureToken: true });
  return abrirSessao(t);
}

export async function cadastrar(email: string, senha: string, nome: string): Promise<Usuario> {
  if (senha.length < 8) throw new ErroDeConta(MENSAGENS.WEAK_PASSWORD);
  const t = await identidade<Tokens>("signUp", { email, password: senha, returnSecureToken: true });
  // O nome vai para o perfil do Firebase; o token seguinte já o traz.
  const atualizado = await identidade<Tokens>("update", { idToken: t.idToken, displayName: nome, returnSecureToken: true });
  return abrirSessao({ ...t, idToken: atualizado.idToken ?? t.idToken, refreshToken: atualizado.refreshToken ?? t.refreshToken });
}

export async function mudarNome(idToken: string, nome: string) {
  const t = await identidade<Tokens>("update", { idToken, displayName: nome, returnSecureToken: true });
  if (t.idToken) await abrirSessao(t);
}

export async function recuperarSenha(email: string) {
  await identidade("sendOobCode", { requestType: "PASSWORD_RESET", email });
}

async function renovar(refreshToken: string): Promise<Tokens | null> {
  const r = await fetch(`https://securetoken.googleapis.com/v1/token?key=${CHAVE}`, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ grant_type: "refresh_token", refresh_token: refreshToken }),
    cache: "no-store",
  });
  if (!r.ok) return null;
  const j = (await r.json()) as { id_token: string; refresh_token: string; expires_in: string };
  return { idToken: j.id_token, refreshToken: j.refresh_token, expiresIn: j.expires_in };
}

/* ---------- verificação do token (assinatura RS256 com os certificados públicos do Google) ---------- */
let certificados: { chaves: Record<string, string>; validade: number } | null = null;

async function certificadosDoGoogle() {
  if (certificados && certificados.validade > Date.now()) return certificados.chaves;
  const r = await fetch("https://www.googleapis.com/robot/v1/metadata/x509/securetoken@system.gserviceaccount.com", { cache: "no-store" });
  if (!r.ok) throw new Error("Certificados do Google indisponíveis");
  const idade = Number(/max-age=(\d+)/.exec(r.headers.get("cache-control") ?? "")?.[1] ?? 3600);
  certificados = { chaves: (await r.json()) as Record<string, string>, validade: Date.now() + idade * 1000 };
  return certificados.chaves;
}

const json64 = (s: string) => JSON.parse(Buffer.from(s, "base64url").toString("utf8")) as Record<string, unknown>;

export async function verificarToken(token: string): Promise<(Usuario & { exp: number }) | null> {
  const partes = token.split(".");
  if (partes.length !== 3) return null;
  try {
    const cabecalho = json64(partes[0]);
    const dados = json64(partes[1]);
    if (cabecalho.alg !== "RS256" || typeof cabecalho.kid !== "string") return null;
    const pem = (await certificadosDoGoogle())[cabecalho.kid];
    if (!pem) return null;
    const chave = new X509Certificate(pem).publicKey;
    const valido = createVerify("RSA-SHA256").update(`${partes[0]}.${partes[1]}`).verify(chave, Buffer.from(partes[2], "base64url"));
    const agora = Date.now() / 1000;
    if (
      !valido ||
      dados.aud !== PROJETO ||
      dados.iss !== `https://securetoken.google.com/${PROJETO}` ||
      typeof dados.sub !== "string" ||
      !dados.sub ||
      Number(dados.exp) < agora ||
      Number(dados.iat) > agora + 300
    )
      return null;
    return { uid: dados.sub, email: String(dados.email ?? ""), nome: String(dados.name ?? ""), exp: Number(dados.exp) };
  } catch {
    return null;
  }
}

/* ---------- sessão em cookies ---------- */
async function abrirSessao(t: Tokens): Promise<Usuario> {
  const u = await verificarToken(t.idToken);
  if (!u) throw new ErroDeConta("Não foi possível abrir a sessão.");
  const jar = await cookies();
  jar.set(COOKIE_TOKEN, t.idToken, opcoesDoCookie(Math.max(60, Number(t.expiresIn || 3600) - 60)));
  jar.set(COOKIE_RENOVACAO, t.refreshToken, opcoesDoCookie(60 * 60 * 24 * 30));
  return { uid: u.uid, email: u.email, nome: u.nome };
}

export async function encerrarSessao() {
  const jar = await cookies();
  jar.delete(COOKIE_TOKEN);
  jar.delete(COOKIE_RENOVACAO);
}

/** Pessoa conectada (renova o token se ele expirou). Só em Route Handlers, que podem gravar cookies. */
export async function sessaoAtual(): Promise<(Usuario & { token: string }) | null> {
  const jar = await cookies();
  const token = jar.get(COOKIE_TOKEN)?.value;
  if (token) {
    const u = await verificarToken(token);
    if (u) return { uid: u.uid, email: u.email, nome: u.nome, token };
  }
  const renovacao = jar.get(COOKIE_RENOVACAO)?.value;
  if (!renovacao) return null;
  const novo = await renovar(renovacao);
  if (!novo) {
    await encerrarSessao();
    return null;
  }
  const u = await abrirSessao(novo);
  return { ...u, token: novo.idToken };
}

/* ---------- proteção dos pedidos ---------- */

/** Recusa pedidos que alteram dados vindos de outro site (CSRF). */
export function mesmaOrigem(pedido: Request) {
  const origem = pedido.headers.get("origin");
  if (!origem) return pedido.headers.get("sec-fetch-site") !== "cross-site";
  try {
    return new URL(origem).host === new URL(pedido.url).host || new URL(origem).host === pedido.headers.get("host");
  } catch {
    return false;
  }
}

export const resposta = (dados: unknown, status = 200) => Response.json(dados, { status, headers: { "Cache-Control": "no-store" } });

/** Limite simples de frequência por chave (por instância do servidor). */
const vistos = new Map<string, number[]>();
export function dentroDoLimite(chave: string, maximo: number, janelaMs: number) {
  const agora = Date.now();
  const lista = (vistos.get(chave) ?? []).filter((t) => agora - t < janelaMs);
  if (lista.length >= maximo) return false;
  lista.push(agora);
  vistos.set(chave, lista);
  if (vistos.size > 5000) vistos.clear();
  return true;
}
