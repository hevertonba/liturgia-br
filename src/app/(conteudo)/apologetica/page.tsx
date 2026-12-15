import type { Metadata } from "next";
import { PaginaEditorial, metadadosDaPagina } from "@/components/editorial/PaginaEditorial";
import Conteudo from "./conteudo";
import "./pagina.css";

export const metadata: Metadata = metadadosDaPagina(
  "/apologetica",
  "Apologética católica: razões da fé sobre Deus, Jesus Cristo, a Ressurreição, a Igreja, os dogmas, Maria e a Bíblia, respostas às principais objeções, Doutores da Igreja e concílios.",
);

export default function Pagina() {
  return (
    <PaginaEditorial classe="pg-apologetica" trilha={[{ rotulo: "Fundamentos" }, { rotulo: "Apologética" }]}>
      <div className="ed-com-indice">
        <Conteudo />
      </div>
    </PaginaEditorial>
  );
}
