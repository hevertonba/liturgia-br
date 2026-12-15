import type { Metadata } from "next";
import { Suspense } from "react";
import { PaginaEditorial, metadadosDaPagina } from "@/components/editorial/PaginaEditorial";
import { BuscaDoSite } from "./BuscaDoSite";
import "./pagina.css";

export const metadata: Metadata = metadadosDaPagina(
  "/busca",
  "Busque em todo o Liturgia.br: orações, cantos para a Missa, santos do dia, versículos da Bíblia e páginas do acervo.",
  { title: "Busca", robots: { index: false, follow: true } },
);

export default function Pagina() {
  return (
    <PaginaEditorial classe="pg-busca" trilha={[{ rotulo: "Busca" }]}>
      <header className="ed-abertura">
        <h1>Buscar no Liturgia.br</h1>
        <p>Orações, cantos, santos, versículos e páginas, num lugar só. Não precisa de acentos.</p>
      </header>
      <Suspense fallback={<p className="bs-estado">Carregando a busca…</p>}>
        <BuscaDoSite />
      </Suspense>
    </PaginaEditorial>
  );
}
