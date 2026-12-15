import type { Metadata } from "next";
import { PaginaEditorial, metadadosDaPagina } from "@/components/editorial/PaginaEditorial";
import Conteudo from "./conteudo";
import "../livro.css";

export const metadata: Metadata = metadadosDaPagina(
  "/igreja-catolica",
  "A Igreja Católica: fundação e missão, Escritura, Tradição e Magistério, o Santo Padre, as quatro marcas da Igreja, a hierarquia e os principais dogmas.",
);

export default function Pagina() {
  return (
    <PaginaEditorial classe="pg-livro pg-igreja" trilha={[{ rotulo: "Governo da Igreja" }, { rotulo: "A Igreja Católica" }]}>
      <Conteudo />
    </PaginaEditorial>
  );
}
