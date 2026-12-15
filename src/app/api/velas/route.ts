import { acrescentar, lerUltimos } from "@/lib/firebase-rest";
import { lerVela, validarVela } from "@/lib/velas";

// Velário Virtual. O nó do banco é o mesmo do Blogger (velas_v4_final), então as velas antigas
// continuam aparecendo.
const NO = "velas_v4_final";

export async function GET() {
  try {
    const dados = await lerUltimos<Record<string, unknown>>(NO, 100);
    const velas = Object.entries(dados)
      .map(([id, d]) => lerVela(id, d))
      .sort((a, b) => b.acesa - a.acesa);
    return Response.json({ velas }, { headers: { "Cache-Control": "no-store" } });
  } catch {
    return Response.json({ erro: "Não foi possível carregar as velas." }, { status: 502 });
  }
}

export async function POST(pedido: Request) {
  // Só aceita pedidos da própria página (o navegador envia Origin em POST).
  const origem = pedido.headers.get("origin");
  if (origem && new URL(origem).host !== new URL(pedido.url).host) return Response.json({ erro: "Origem não permitida." }, { status: 403 });
  let corpo: unknown;
  try {
    corpo = await pedido.json();
  } catch {
    return Response.json({ erro: "Pedido inválido." }, { status: 400 });
  }
  // Campo-armadilha: invisível para pessoas, costuma ser preenchido por robôs.
  if ((corpo as Record<string, unknown>)?.site) return Response.json({ ok: true });
  const v = validarVela(corpo);
  if (!v.ok) return Response.json({ erro: v.erro }, { status: 422 });
  try {
    const id = await acrescentar(NO, v.registro);
    return Response.json({ vela: lerVela(id, v.registro) }, { status: 201 });
  } catch {
    return Response.json({ erro: "Não foi possível acender a vela. Tente novamente." }, { status: 502 });
  }
}
