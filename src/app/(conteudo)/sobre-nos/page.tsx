import type { Metadata } from "next";
import { PaginaEditorial, metadadosDaPagina } from "@/components/editorial/PaginaEditorial";
import Conteudo from "./conteudo";
import "../documento.css";

export const metadata: Metadata = metadadosDaPagina(
  "/sobre-nos",
  "Conheça o Liturgia.br, apostolado digital dedicado à difusão, ao estudo e à contemplação da Sagrada Liturgia da Igreja Católica.",
);

export default function Pagina() {
  return (
    <PaginaEditorial classe="pg-documento pg-sobre" trilha={[{ rotulo: "Sobre Nós" }]}>
      <header className="ed-abertura">
        <p className="ed-sobretitulo">Quem somos</p>
        <h1>Sobre Nós</h1>
      </header>
      <div className="ed-texto">
        <Conteudo />
      </div>
    </PaginaEditorial>
  );
}
