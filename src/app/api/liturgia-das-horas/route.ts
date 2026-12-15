import { HORAS_DO_OFICIO, SALMOS_DO_INVITATORIO, oficioDoDia, type HoraDoOficio, type SalmoDoInvitatorio } from "@/lib/liturgia-das-horas";

// GET /api/liturgia-das-horas?data=2026-12-15&hora=laudes
// hora: oficio, laudes, terca, sexta, noa, vesperas ou completas.
// invitatorio=94|23|66|99 (opcional, só no Ofício das Leituras e nas Laudes): começa pelo Invitatório.
export async function GET(req: Request) {
  const u = new URL(req.url);
  const data = u.searchParams.get("data") ?? "";
  const hora = u.searchParams.get("hora") ?? "";
  const instante = new Date(`${data}T12:00:00Z`);
  const dataValida = /^\d{4}-\d{2}-\d{2}$/.test(data) && !Number.isNaN(instante.getTime()) && instante.toISOString().startsWith(data);
  if (!dataValida) return Response.json({ erro: "Data inválida. Use AAAA-MM-DD." }, { status: 400 });
  if (!(hora in HORAS_DO_OFICIO)) {
    return Response.json({ erro: `Hora inválida. Use: ${Object.keys(HORAS_DO_OFICIO).join(", ")}.` }, { status: 400 });
  }
  const inv = u.searchParams.get("invitatorio");
  if (inv !== null && !SALMOS_DO_INVITATORIO.includes(inv as SalmoDoInvitatorio)) {
    return Response.json({ erro: `Salmo do Invitatório inválido. Use: ${SALMOS_DO_INVITATORIO.join(", ")}.` }, { status: 400 });
  }
  try {
    const oficio = await oficioDoDia(data, hora as HoraDoOficio, inv as SalmoDoInvitatorio | null);
    return Response.json(oficio, {
      headers: { "Cache-Control": oficio.ok ? "public, s-maxage=21600, stale-while-revalidate=86400" : "public, s-maxage=600" },
    });
  } catch {
    return Response.json({ erro: "O texto do Ofício não pôde ser carregado agora. Tente de novo em instantes." }, { status: 502 });
  }
}
