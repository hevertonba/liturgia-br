import { buscarSantos, enderecoOficial } from "@/lib/santo-do-dia";

// GET /api/santo-do-dia/12-15 → santos de 15 de dezembro (o ano não muda o calendário).
export async function GET(_: Request, { params }: { params: Promise<{ data: string }> }) {
  const { data } = await params;
  const m = /^(\d{2})-(\d{2})$/.exec(data);
  const mes = m ? Number(m[1]) : 0;
  const dia = m ? Number(m[2]) : 0;
  // 2024 é bissexto: aceita 29 de fevereiro.
  const valida = m && mes >= 1 && mes <= 12 && dia >= 1 && new Date(Date.UTC(2024, mes - 1, dia)).getUTCDate() === dia;
  if (!valida) return Response.json({ erro: "Data inválida. Use MM-DD." }, { status: 400 });
  try {
    return Response.json(await buscarSantos(mes, dia), { headers: { "Cache-Control": "public, s-maxage=86400, stale-while-revalidate=604800" } });
  } catch {
    return Response.json({ erro: "O Vatican News não respondeu agora.", fonte: enderecoOficial(mes, dia) }, { status: 502 });
  }
}
