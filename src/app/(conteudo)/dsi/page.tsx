import type { Metadata } from "next";
import { PaginaEditorial, metadadosDaPagina } from "@/components/editorial/PaginaEditorial";
import Conteudo from "./conteudo";
import "./pagina.css";

export const metadata: Metadata = metadadosDaPagina(
  "/dsi",
  "Doutrina Social da Igreja: dignidade da pessoa humana, bem comum, destino universal dos bens, subsidiariedade, solidariedade, trabalho, família e as grandes encíclicas sociais.",
);

export default function Pagina() {
  return (
    <PaginaEditorial classe="pg-dsi" trilha={[{ rotulo: "Fundamentos" }, { rotulo: "Doutrina Social da Igreja" }]}>
      <div className="ed-texto">
        <Conteudo />
      </div>
    </PaginaEditorial>
  );
}
