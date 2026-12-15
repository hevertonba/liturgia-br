import type { Metadata } from "next";
import { PaginaEditorial, metadadosDaPagina } from "@/components/editorial/PaginaEditorial";
import Conteudo from "./conteudo";
import "./pagina.css";

export const metadata: Metadata = metadadosDaPagina(
  "/livros-liturgicos",
  "Os livros litúrgicos do Rito Romano: Missal, Lecionários, Evangeliário, Liturgia das Horas, Ritual Romano, Pontifical e Cerimonial dos Bispos, com documentos para leitura.",
);

export default function Pagina() {
  return (
    <PaginaEditorial classe="pg-livros" trilha={[{ rotulo: "A Santa Missa" }, { rotulo: "Livros Litúrgicos" }]}>
      <Conteudo />
    </PaginaEditorial>
  );
}
