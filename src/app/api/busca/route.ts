import { buscar } from "@/lib/busca";

// Busca única do site. Público; nenhum dado pessoal envolvido.
export async function GET(pedido: Request) {
  const q = new URL(pedido.url).searchParams.get("q") ?? "";
  const resultado = await buscar(q);
  return Response.json(resultado, { headers: { "Cache-Control": "public, max-age=60" } });
}
