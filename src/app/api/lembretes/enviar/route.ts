import { timingSafeEqual } from "node:crypto";
import { enviarLembretes } from "@/lib/push";

// Disparo dos lembretes, chamado por um agendador a cada 15 minutos (GitHub Actions ou Vercel Cron)
// com o cabeçalho "Authorization: Bearer <CRON_SECRET>".

function autorizado(pedido: Request) {
  const segredo = process.env.CRON_SECRET;
  if (!segredo) return false;
  const recebido = Buffer.from(pedido.headers.get("authorization") ?? "");
  const esperado = Buffer.from(`Bearer ${segredo}`);
  return recebido.length === esperado.length && timingSafeEqual(recebido, esperado);
}

export async function GET(pedido: Request) {
  if (!autorizado(pedido)) return Response.json({ erro: "Não autorizado." }, { status: 401 });
  const r = await enviarLembretes();
  return Response.json(r, { headers: { "Cache-Control": "no-store" } });
}
export const POST = GET;
