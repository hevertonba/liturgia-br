import Link from "next/link";
import type { ComponentProps } from "react";

// A página inicial e a Liturgia Diária ainda montam o conteúdo com scripts globais
// (public/liturgia-home.js e public/liturgia.js), que não podem ser executados duas
// vezes na mesma página. Para elas a navegação precisa ser um carregamento completo.
const ROTAS_COM_SCRIPT_LEGADO = new Set(["/", "/liturgia"]);

export function exigeCargaCompleta(href: string) {
  const caminho = href.split(/[?#]/)[0] || "/";
  return ROTAS_COM_SCRIPT_LEGADO.has(caminho);
}

/** Link interno: usa next/link, exceto para rotas que exigem carregamento completo. */
export default function LinkInterno({ href, prefetch, ...props }: ComponentProps<typeof Link> & { href: string }) {
  if (exigeCargaCompleta(href)) return <a href={href} {...props} />;
  return <Link href={href} prefetch={prefetch} {...props} />;
}
