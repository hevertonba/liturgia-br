import type { Metadata } from "next";
import { PaginaEditorial, metadadosDaPagina } from "@/components/editorial/PaginaEditorial";
import Conteudo from "./conteudo";
import "./pagina.css";

export const metadata: Metadata = metadadosDaPagina(
  "/objetos-liturgicos",
  "Enciclopédia dos objetos litúrgicos: vasos sagrados (cálice, patena, cibório, ostensório), alfaias, vasilhames e objetos de procissão, com seu uso e simbolismo.",
);

export default function Pagina() {
  return (
    <PaginaEditorial
      classe="pg-objetos"
      trilha={[{ rotulo: "A Santa Missa", href: "/santa-missa" }, { rotulo: "Objetos Litúrgicos" }]}
    >
      <div className="ed-com-indice">
        <Conteudo />
      </div>
    </PaginaEditorial>
  );
}
