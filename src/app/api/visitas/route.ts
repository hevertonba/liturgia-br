import { ADMINS, dentroDoLimite, mesmaOrigem, resposta, sessaoAtual } from "@/lib/conta";
import { registrarVisita, resumoDeVisitas } from "@/lib/visitas";

// Visitas do site: cada página aberta soma aqui (POST); o painel administrativo lê o resumo (GET).

const ROBO = /bot|crawl|spider|slurp|preview|lighthouse|headless|facebookexternalhit|monitor|curl|wget|python/i;

export async function GET() {
  const s = await sessaoAtual();
  if (!s || !ADMINS.has(s.uid)) return resposta({ erro: "Acesso restrito à administração." }, 403);
  try {
    return resposta(await resumoDeVisitas(s.token));
  } catch {
    return resposta({ erro: "Não foi possível ler as visitas." }, 502);
  }
}

export async function POST(pedido: Request) {
  if (!mesmaOrigem(pedido)) return resposta({ erro: "Origem não permitida." }, 403);
  if (ROBO.test(pedido.headers.get("user-agent") ?? "bot")) return resposta({ ok: false });
  // O IP serve só para este limite, na memória do servidor; não é gravado.
  const ip = pedido.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "";
  if (!dentroDoLimite(`visita:${ip}`, 120, 60_000)) return resposta({ ok: false }, 429);
  let c: unknown;
  try {
    c = await pedido.json();
  } catch {
    return resposta({ erro: "Pedido inválido." }, 400);
  }
  if (!c || typeof c !== "object") return resposta({ erro: "Pedido inválido." }, 400);
  try {
    return resposta({ ok: await registrarVisita(c as Record<string, unknown>) });
  } catch {
    return resposta({ ok: false }, 502);
  }
}
