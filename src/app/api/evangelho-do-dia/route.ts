import { evangelhoDoDia, hojeNoBrasil } from "@/lib/evangelho";

// Evangelho do dia (público). ?data=AAAA-MM-DD; sem data, hoje no horário de Brasília.
export async function GET(pedido: Request) {
  const q = new URL(pedido.url).searchParams.get("data");
  const data = q && /^\d{4}-\d{2}-\d{2}$/.test(q) ? q : hojeNoBrasil();
  const ev = await evangelhoDoDia(data);
  if (!ev) return Response.json({ erro: "Evangelho indisponível no momento." }, { status: 503 });
  return Response.json(ev, { headers: { "Cache-Control": "public, max-age=600" } });
}
