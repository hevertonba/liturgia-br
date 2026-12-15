import type { Metadata } from "next";
import { PaginaEditorial, metadadosDaPagina } from "@/components/editorial/PaginaEditorial";
import Conteudo from "./conteudo";
import "./pagina.css";

export const metadata: Metadata = metadadosDaPagina(
  "/conclave",
  "O Conclave: sede vacante, o Cardeal Camerlengo, o colégio eleitoral, o ritual na Capela Sistina, o escrutínio, a fumata e o anúncio Habemus Papam.",
);

export default function Pagina() {
  return (
    <PaginaEditorial classe="pg-conclave" trilha={[{ rotulo: "Governo da Igreja" }, { rotulo: "O Conclave" }]}>
      <div className="ed-com-indice">
        <Conteudo />
      </div>
    </PaginaEditorial>
  );
}
