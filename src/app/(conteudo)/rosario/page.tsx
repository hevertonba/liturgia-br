import type { Metadata } from "next";
import { PaginaEditorial, metadadosDaPagina } from "@/components/editorial/PaginaEditorial";
import Conteudo from "./conteudo";
import { RosarioProvider } from "./Rosario";
import "./pagina.css";

export const metadata: Metadata = metadadosDaPagina(
  "/rosario",
  "Como rezar o terço e o Santo Rosário: os vinte mistérios com referências bíblicas, as orações completas, a Ladainha de Nossa Senhora e um guia interativo que acompanha cada dezena.",
);

export default function Pagina() {
  return (
    <PaginaEditorial classe="pg-rosario" trilha={[{ rotulo: "Espiritualidade" }, { rotulo: "O Santo Rosário" }]}>
      <RosarioProvider>
        <Conteudo />
      </RosarioProvider>
    </PaginaEditorial>
  );
}
