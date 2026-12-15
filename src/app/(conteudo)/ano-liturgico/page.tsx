import type { Metadata } from "next";
import { PaginaEditorial, metadadosDaPagina } from "@/components/editorial/PaginaEditorial";
import Conteudo from "./conteudo";
import "./pagina.css";

export const metadata: Metadata = metadadosDaPagina(
  "/ano-liturgico",
  "O Ano Litúrgico da Igreja Católica: Advento, Natal, Quaresma, Tríduo Pascal, Tempo Pascal e Tempo Comum, as cores litúrgicas, festas, ciclos A, B e C, Ofício Divino e o calendário do ano calculado.",
);

export default function Pagina() {
  return (
    <PaginaEditorial classe="pg-ano" trilha={[{ rotulo: "Fundamentos" }, { rotulo: "O Ano Litúrgico" }]}>
      <div className="ed-com-indice">
        <Conteudo />
      </div>
    </PaginaEditorial>
  );
}
