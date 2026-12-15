import type { Metadata } from "next";
import { PaginaEditorial, metadadosDaPagina } from "@/components/editorial/PaginaEditorial";
import Conteudo from "./conteudo";
import "./pagina.css";

export const metadata: Metadata = metadadosDaPagina(
  "/igreja-local",
  "A Igreja particular: diocese, bispo diocesano, cúria e tribunal eclesiástico, foranias, paróquias e os diferentes templos — catedral, basílica e santuário.",
);

export default function Pagina() {
  return (
    <PaginaEditorial
      classe="pg-igreja-local"
      trilha={[{ rotulo: "Governo da Igreja" }, { rotulo: "A Igreja Local" }]}
    >
      <div className="ed-com-indice">
        <Conteudo />
      </div>
    </PaginaEditorial>
  );
}
