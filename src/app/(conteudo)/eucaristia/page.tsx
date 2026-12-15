import type { Metadata } from "next";
import { PaginaEditorial, metadadosDaPagina } from "@/components/editorial/PaginaEditorial";
import Conteudo from "./conteudo";
import "../artigo.css";

export const metadata: Metadata = metadadosDaPagina(
  "/eucaristia",
  "A Santíssima Eucaristia, sacramento da caridade e ápice da vida cristã: nomes, prefigurações, instituição, presença real, transubstanciação e frutos da comunhão.",
);

export default function Pagina() {
  return (
    <PaginaEditorial classe="pg-artigo pg-eucaristia" trilha={[{ rotulo: "A Santa Missa", href: "/santa-missa" }, { rotulo: "A Eucaristia" }]}>
      <div className="ed-com-indice">
        <Conteudo />
      </div>
    </PaginaEditorial>
  );
}
