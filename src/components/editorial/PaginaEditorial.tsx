import type { Metadata } from "next";
import Link from "@/components/site/LinkInterno";
import { ROTAS } from "@/lib/rotas";

type Migalha = { rotulo: string; href?: string };

/** Moldura comum das páginas de conteúdo: trilha de navegação + artigo com classe própria. */
export function PaginaEditorial({
  classe,
  trilha = [],
  children,
}: {
  /** Classe raiz da página (escopo do CSS próprio, ex.: "pg-vestes"). */
  classe: string;
  /** Migalhas intermediárias entre "Início" e a página atual. A última é a página. */
  trilha?: Migalha[];
  children: React.ReactNode;
}) {
  return (
    <div className="ed-moldura">
      {trilha.length ? (
        <nav className="ed-trilha" aria-label="Trilha de navegação">
          <ol>
            <li>
              <Link href="/">Início</Link>
            </li>
            {trilha.map((m, i) => (
              <li key={i}>
                {m.href && i < trilha.length - 1 ? (
                  <Link href={m.href}>{m.rotulo}</Link>
                ) : (
                  <span aria-current={i === trilha.length - 1 ? "page" : undefined}>{m.rotulo}</span>
                )}
              </li>
            ))}
          </ol>
        </nav>
      ) : null}
      <article className={`ed ${classe}`}>{children}</article>
    </div>
  );
}

/** Metadados padrão de uma página migrada, a partir do mapa de rotas. */
export function metadadosDaPagina(
  caminho: string,
  descricao: string,
  extra: Partial<Metadata> = {},
): Metadata {
  const rota = ROTAS.find((r) => r.caminho === caminho);
  const titulo = rota?.titulo ?? caminho;
  return {
    title: titulo,
    description: descricao,
    alternates: { canonical: caminho },
    openGraph: {
      title: `${titulo} | Liturgia.br`,
      description: descricao,
      url: caminho,
      type: "article",
      locale: "pt_BR",
      siteName: "Liturgia.br",
    },
    ...extra,
  };
}
