import type { Metadata } from "next";
import { PaginaEditorial, metadadosDaPagina } from "@/components/editorial/PaginaEditorial";
import Conteudo from "./conteudo";
import "./pagina.css";

export const metadata: Metadata = metadadosDaPagina(
  "/papa-leao-xiv",
  "Papa Leão XIV (Robert Francis Prevost): biografia, formação agostiniana, missão no Peru, trajetória eclesiástica, eleição em 2025, primeiros atos e magistério.",
);

export default function Pagina() {
  return (
    <PaginaEditorial classe="pg-papa" trilha={[{ rotulo: "Governo da Igreja" }, { rotulo: "Papa Leão XIV" }]}>
      <div className="papa-grade">
        <Conteudo />
      </div>
    </PaginaEditorial>
  );
}
