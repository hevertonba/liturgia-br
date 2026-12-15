import type { Metadata } from "next";
import { PaginaEditorial, metadadosDaPagina } from "@/components/editorial/PaginaEditorial";
import Conteudo from "./conteudo";
import "../documento.css";

export const metadata: Metadata = metadadosDaPagina(
  "/politica-de-privacidade",
  "Como o Liturgia.br coleta, utiliza, armazena e protege dados pessoais, em conformidade com a LGPD.",
);

export default function Pagina() {
  return (
    <PaginaEditorial classe="pg-documento pg-privacidade" trilha={[{ rotulo: "Política de Privacidade" }]}>
      <header className="ed-abertura">
        <p className="ed-sobretitulo">Institucional</p>
        <h1>Política de Privacidade</h1>
      </header>
      <div className="ed-texto">
        <Conteudo />
      </div>
    </PaginaEditorial>
  );
}
