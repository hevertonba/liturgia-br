import Link from "@/components/site/LinkInterno";
import { PaginaEditorial } from "@/components/editorial/PaginaEditorial";
import { Indice, type GrupoIndice } from "@/components/editorial/Indice";
import { LegendaSiglas, SecaoTextoLiturgico } from "@/components/liturgia/TextoLiturgico";
import type { SecaoLiturgica } from "@/lib/texto-liturgico";
import "./liturgico.css";

type Migalha = { rotulo: string; href?: string };
type Vizinha = { caminho: string; rotulo: string } | null;

/**
 * Página de texto litúrgico. Com uma seção, o título dela é o h1 da página; com várias
 * (ex.: as três Orações para Missas com Crianças), `titulo` vira o h1 e cada seção um h2.
 */
export function PaginaLiturgica({
  secoes,
  trilha,
  titulo,
  introducao,
  anterior,
  seguinte,
  voltar,
}: {
  secoes: SecaoLiturgica[];
  trilha: Migalha[];
  titulo?: string;
  introducao?: React.ReactNode;
  anterior?: Vizinha;
  seguinte?: Vizinha;
  voltar?: { caminho: string; rotulo: string };
}) {
  const varias = secoes.length > 1;

  // Índice: as seções (várias orações) ou os subtítulos internos (Ordinário).
  const itens = varias
    ? secoes.map((s) => ({ href: `#${s.id}`, rotulo: s.titulo.replace(/^Oração Eucarística para /, "") }))
    : secoes[0].blocos.flatMap((b) => (b.t === "titulo" && b.id ? [{ href: `#${b.id}`, rotulo: b.texto }] : []));
  const grupos: GrupoIndice[] = itens.length > 2 ? [{ titulo: null, itens }] : [];

  const corpo = (
    <div className="lt-texto">
      {varias ? (
        <header className="lt-cabecalho lt-cabecalho--pagina">
          <h1>{titulo}</h1>
          {introducao}
        </header>
      ) : null}
      {varias ? <LegendaSiglas secoes={secoes} /> : null}
      {secoes.map((s) => (
        <SecaoTextoLiturgico
          key={s.id}
          secao={s}
          nivel={varias ? 2 : 1}
          depoisDoCabecalho={varias ? null : <LegendaSiglas secoes={secoes} />}
        />
      ))}
      {anterior || seguinte || voltar ? (
        <nav className="lt-navegacao" aria-label="Navegação entre os textos">
          {anterior ? (
            <Link href={anterior.caminho} className="lt-nav-anterior" rel="prev">
              <span>Anterior</span>
              {anterior.rotulo}
            </Link>
          ) : (
            <span />
          )}
          {voltar ? (
            <Link href={voltar.caminho} className="lt-nav-voltar">
              {voltar.rotulo}
            </Link>
          ) : null}
          {seguinte ? (
            <Link href={seguinte.caminho} className="lt-nav-seguinte" rel="next">
              <span>Seguinte</span>
              {seguinte.rotulo}
            </Link>
          ) : (
            <span />
          )}
        </nav>
      ) : null}
    </div>
  );

  return (
    <PaginaEditorial classe="pg-liturgico" trilha={trilha}>
      {grupos.length ? (
        <div className="ed-com-indice">
          <Indice grupos={grupos} />
          <div className="ed-corpo">{corpo}</div>
        </div>
      ) : (
        corpo
      )}
    </PaginaEditorial>
  );
}
