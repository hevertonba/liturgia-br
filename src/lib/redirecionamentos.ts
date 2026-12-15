import { ROTAS } from "./rotas";

type Redirecionamento = { source: string; destination: string; permanent: true };

/**
 * Redirecionamentos 301/308 dos endereços antigos do Blogger:
 *  - /p/<slug>.html → endereço novo (quando o domínio público apontar para esta aplicação);
 *  - /<slug-do-blogger> → endereço novo, quando o slug antigo difere do novo (ex.: /viasacra → /via-sacra).
 */
export function redirecionamentos(): Redirecionamento[] {
  const lista: Redirecionamento[] = [];
  for (const r of ROTAS) {
    if (!r.blogger) continue;
    lista.push({ source: `/p/${r.blogger}.html`, destination: r.caminho, permanent: true });
    if (`/${r.blogger}` !== r.caminho) {
      lista.push({ source: `/${r.blogger}`, destination: r.caminho, permanent: true });
    }
  }
  // Postagens do Blogger (/2025/03/nome.html) e marcadores (/search/label/Nome) → publicações.
  lista.push({ source: "/:ano(\\d{4})/:mes(\\d{2})/:nome([\\w-]+).html", destination: "/publicacoes/:nome", permanent: true });
  lista.push({ source: "/search/label/:marcador", destination: "/publicacoes?marcador=:marcador", permanent: true });
  return lista;
}
