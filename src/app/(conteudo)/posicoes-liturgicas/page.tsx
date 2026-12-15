import type { Metadata } from "next";
import { PaginaEditorial, metadadosDaPagina } from "@/components/editorial/PaginaEditorial";
import Conteudo from "./conteudo";
import "./pagina.css";

export const metadata: Metadata = metadadosDaPagina(
  "/posicoes-liturgicas",
  "Posições e gestos na liturgia: quando ficar em pé, sentado ou de joelhos na Missa, e o significado do sinal da cruz, da genuflexão, da inclinação, das mãos postas e do abraço da paz.",
);

export default function Pagina() {
  return (
    <PaginaEditorial classe="pg-posicoes" trilha={[{ rotulo: "A Santa Missa" }, { rotulo: "Posições Litúrgicas" }]}>
      <Conteudo />
    </PaginaEditorial>
  );
}
