import { carregarPlayer } from "@/lib/player";

// Configuração pública do player da página inicial (o que tocar). Sem dados pessoais.
export async function GET() {
  const config = await carregarPlayer();
  return Response.json(config, { headers: { "Cache-Control": "public, max-age=60, stale-while-revalidate=300" } });
}
