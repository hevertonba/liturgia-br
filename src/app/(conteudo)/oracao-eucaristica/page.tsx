import type { Metadata } from "next";
import Link from "@/components/site/LinkInterno";
import { PaginaEditorial, metadadosDaPagina } from "@/components/editorial/PaginaEditorial";
import { ORACOES_EUCARISTICAS, FONTE_MISSAL } from "@/lib/oracoes-eucaristicas";
import "@/components/liturgia/liturgico.css";

export const metadata: Metadata = metadadosDaPagina(
  "/oracao-eucaristica",
  "As Orações Eucarísticas do Missal Romano (3ª edição típica, 2023): as cinco do Ordinário, as da Reconciliação, as para Diversas Circunstâncias e as para Missas com Crianças.",
);

const GRUPOS = ["Ordinário", "Reconciliação", "Diversas Circunstâncias", "Missas com Crianças"] as const;

export default function Pagina() {
  return (
    <PaginaEditorial
      classe="pg-liturgico pg-oe-indice"
      trilha={[{ rotulo: "Missal Romano", href: "/missal-romano" }, { rotulo: "Orações Eucarísticas" }]}
    >
      <div className="lt-texto lt-texto--largo">
        <header className="lt-cabecalho">
          <p className="lt-latim">Preces Eucharisticae</p>
          <h1>Orações Eucarísticas</h1>
          <p className="lt-introducao">
            A Oração Eucarística é o centro e o ponto alto de toda a celebração: a grande prece de ação de graças e de
            santificação, que vai do prefácio à doxologia final. Escolha a oração para ler o texto completo, com as partes
            do celebrante, dos concelebrantes e da assembleia.
          </p>
          <p className="lt-fonte">{FONTE_MISSAL}.</p>
        </header>
        {GRUPOS.map((grupo) => (
          <section key={grupo} className="lt-grupo" aria-labelledby={`grupo-${grupo}`}>
            <h2 id={`grupo-${grupo}`}>{grupo}</h2>
            <ul className="lt-cartoes">
              {ORACOES_EUCARISTICAS.filter((o) => o.grupo === grupo).map((o) => (
                <li key={o.caminho}>
                  <Link href={o.caminho} className="lt-cartao">
                    <span className="lt-cartao__titulo">{o.rotulo}</span>
                    {o.subtitulo ? <span className="lt-cartao__sub">{o.subtitulo}</span> : null}
                    <span className="lt-cartao__pagina">Missal Romano, {o.pagina}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ))}
        <nav className="lt-navegacao" aria-label="Navegação">
          <Link href="/liturgia-eucaristica" className="lt-nav-anterior" rel="prev">
            <span>Anterior</span>Liturgia Eucarística
          </Link>
          <Link href="/missal-romano" className="lt-nav-voltar">
            Missal Romano
          </Link>
          <Link href="/prefacio" className="lt-nav-seguinte">
            <span>Ver também</span>Prefácios
          </Link>
        </nav>
      </div>
    </PaginaEditorial>
  );
}
