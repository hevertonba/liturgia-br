import type { Metadata } from "next";
import { PaginaEditorial, metadadosDaPagina } from "@/components/editorial/PaginaEditorial";
import Conteudo from "./conteudo";
import "../documento.css";

export const metadata: Metadata = metadadosDaPagina(
  "/termos-e-condicoes-gerais-de-uso",
  "Termos e condições que regem o uso do portal Liturgia.br, seus conteúdos e serviços.",
);

export default function Pagina() {
  return (
    <PaginaEditorial classe="pg-documento pg-termos" trilha={[{ rotulo: "Termos e Condições Gerais de Uso" }]}>
      <header className="ed-abertura">
        <p className="ed-sobretitulo">Institucional</p>
        <h1>Termos e Condições Gerais de Uso</h1>
      </header>
      <div className="ed-texto">
        <Conteudo />
      </div>
    </PaginaEditorial>
  );
}
