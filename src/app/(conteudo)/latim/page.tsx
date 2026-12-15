import type { Metadata } from "next";
import { PaginaEditorial, metadadosDaPagina } from "@/components/editorial/PaginaEditorial";
import Conteudo from "./conteudo";
import "../livro.css";

export const metadata: Metadata = metadadosDaPagina(
  "/latim",
  "O latim litúrgico: por que a Igreja reza em latim, pronúncia eclesiástica (romana), orações e partes da Missa em latim e português, canto gregoriano e glossário com busca.",
);

export default function Pagina() {
  return (
    <PaginaEditorial classe="pg-livro pg-latim" trilha={[{ rotulo: "Fundamentos" }, { rotulo: "Latim Litúrgico" }]}>
      <Conteudo />
    </PaginaEditorial>
  );
}
