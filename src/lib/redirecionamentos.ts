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
  return lista;
}
