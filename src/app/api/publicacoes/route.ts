import { publicacoesVisiveis } from "@/lib/publicacoes";

// Lista pública das publicações (para os cartões da página inicial e a busca).
export async function GET(pedido: Request) {
  const limite = Math.min(50, Math.max(1, Number(new URL(pedido.url).searchParams.get("limite")) || 12));
  try {
    const lista = (await publicacoesVisiveis()).slice(0, limite).map((p) => ({
      titulo: p.titulo,
      url: `/publicacoes/${p.slug}`,
      data: p.publicadoEm,
      capa: p.capa,
      resumo: p.resumo,
      marcador: p.marcadores[0] ?? "",
    }));
    return Response.json({ publicacoes: lista }, { headers: { "Cache-Control": "public, s-maxage=120, stale-while-revalidate=600" } });
  } catch {
    return Response.json({ erro: "Publicações indisponíveis no momento." }, { status: 502 });
  }
}
