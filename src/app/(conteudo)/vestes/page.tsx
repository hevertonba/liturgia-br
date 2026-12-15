import type { Metadata } from "next";
import { PaginaEditorial, metadadosDaPagina } from "@/components/editorial/PaginaEditorial";
import Conteudo from "./conteudo";
import "./pagina.css";

export const metadata: Metadata = metadadosDaPagina(
  "/vestes",
  "Tratado das vestes litúrgicas: teologia da paramentação, cores litúrgicas, amito, alva, cíngulo, estola, casula, dalmática, orações de paramentação e hábito coral.",
);

export default function Pagina() {
  return (
    <PaginaEditorial
      classe="pg-vestes"
      trilha={[{ rotulo: "A Santa Missa", href: "/santa-missa" }, { rotulo: "Vestes Litúrgicas" }]}
    >
      <div className="ed-com-indice">
        <Conteudo />
      </div>
    </PaginaEditorial>
  );
}
