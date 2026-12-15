import { ADMINS, ErroDeConta, cadastrar, dentroDoLimite, encerrarSessao, entrar, mesmaOrigem, recuperarSenha, resposta, sessaoAtual } from "@/lib/conta";

// Conta do visitante: quem está conectado (GET) e entrar, cadastrar, sair e recuperar senha (POST).

export async function GET() {
  const s = await sessaoAtual();
  return resposta({ usuario: s ? { uid: s.uid, email: s.email, nome: s.nome, admin: ADMINS.has(s.uid) } : null });
}

const emailValido = (e: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e) && e.length <= 200;

export async function POST(pedido: Request) {
  if (!mesmaOrigem(pedido)) return resposta({ erro: "Origem não permitida." }, 403);
  let c: Record<string, unknown>;
  try {
    c = (await pedido.json()) as Record<string, unknown>;
  } catch {
    return resposta({ erro: "Pedido inválido." }, 400);
  }
  const ip = pedido.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "local";
  const email = String(c.email ?? "").trim().toLowerCase();
  const senha = String(c.senha ?? "");
  try {
    switch (c.acao) {
      case "entrar": {
        if (!dentroDoLimite(`entrar:${ip}`, 10, 10 * 60_000)) return resposta({ erro: "Muitas tentativas. Aguarde alguns minutos." }, 429);
        if (!emailValido(email) || !senha) return resposta({ erro: "Informe e-mail e senha." }, 422);
        const u = await entrar(email, senha);
        return resposta({ usuario: { ...u, admin: ADMINS.has(u.uid) } });
      }
      case "cadastrar": {
        if (!dentroDoLimite(`cadastrar:${ip}`, 5, 60 * 60_000)) return resposta({ erro: "Muitos cadastros a partir desta rede. Tente mais tarde." }, 429);
        const nome = String(c.nome ?? "").replace(/\s+/g, " ").trim().slice(0, 40);
        if (!emailValido(email)) return resposta({ erro: "E-mail inválido." }, 422);
        if (nome.length < 2) return resposta({ erro: "Informe seu nome (pelo menos 2 letras)." }, 422);
        if (senha.length < 8 || senha.length > 128) return resposta({ erro: "A senha precisa ter entre 8 e 128 caracteres." }, 422);
        const u = await cadastrar(email, senha, nome);
        return resposta({ usuario: { ...u, admin: ADMINS.has(u.uid) } }, 201);
      }
      case "recuperar": {
        if (!dentroDoLimite(`recuperar:${ip}`, 5, 60 * 60_000)) return resposta({ erro: "Muitos pedidos. Tente mais tarde." }, 429);
        if (!emailValido(email)) return resposta({ erro: "E-mail inválido." }, 422);
        // Mesma resposta exista ou não a conta, para não revelar quem está cadastrado.
        await recuperarSenha(email).catch(() => {});
        return resposta({ ok: true });
      }
      case "sair":
        await encerrarSessao();
        return resposta({ ok: true });
      default:
        return resposta({ erro: "Ação desconhecida." }, 400);
    }
  } catch (e) {
    if (e instanceof ErroDeConta) return resposta({ erro: e.message }, 400);
    return resposta({ erro: "Serviço de contas indisponível. Tente novamente." }, 502);
  }
}
