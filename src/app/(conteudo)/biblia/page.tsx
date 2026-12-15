import type { Metadata } from "next";
import Link from "next/link";
import { PaginaEditorial, metadadosDaPagina } from "@/components/editorial/PaginaEditorial";
import { Biblia } from "./Biblia";
import "./pagina.css";

export const metadata: Metadata = metadadosDaPagina(
  "/biblia",
  "Bíblia Sagrada online (tradução Ave Maria): leia por livro e capítulo, pesquise por referência (Jo 3,16) ou por palavra, ouça o capítulo, salve favoritos e continue de onde parou.",
);

export default function Pagina() {
  return (
    <PaginaEditorial classe="pg-biblia" trilha={[{ rotulo: "Espiritualidade" }, { rotulo: "Bíblia" }]}>
      <header className="ed-abertura">
        <p className="ed-sobretitulo">Palavra de Deus · Bíblia Ave Maria</p>
        <h1>Bíblia Sagrada</h1>
        <p className="ed-lead">
          Leia por livro e capítulo ou pesquise por referência (“Jo 3,16”, “1Cor 13”) e por palavra. Atalhos: <kbd>Ctrl</kbd>+<kbd>K</kbd> para pesquisar, <kbd>Alt</kbd>+<kbd>←</kbd>/<kbd>→</kbd> para mudar
          de capítulo.
        </p>
        <p className="bb-plano-link">
          <Link href="/plano-de-leitura">
            <i className="fas fa-calendar-check" aria-hidden="true" /> Siga um plano de leitura: a Bíblia em um ano, os Evangelhos em 90 dias ou os Salmos em 30 dias →
          </Link>
        </p>
      </header>
      <Biblia />
    </PaginaEditorial>
  );
}
