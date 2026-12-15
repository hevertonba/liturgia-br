import { lerImagemDoArtigo } from "@/lib/publicacoes";

// Serve uma imagem de publicação. O conteúdo de um id nunca muda, então o cache é longo.
export async function GET(_pedido: Request, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  const img = await lerImagemDoArtigo(id).catch(() => null);
  if (!img?.dados || !/^image\/(jpeg|png|webp)$/.test(img.tipo)) return new Response("Imagem não encontrada.", { status: 404, headers: { "Cache-Control": "public, max-age=60" } });
  return new Response(Buffer.from(img.dados, "base64"), {
    headers: {
      "Content-Type": img.tipo,
      "Cache-Control": "public, max-age=31536000, immutable",
      "X-Content-Type-Options": "nosniff",
      "Content-Security-Policy": "default-src 'none'; sandbox",
    },
  });
}
