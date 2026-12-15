import type { Metadata } from "next";
import { PaginaEditorial, metadadosDaPagina } from "@/components/editorial/PaginaEditorial";
import Conteudo from "./conteudo";
import "./pagina.css";

export const metadata: Metadata = metadadosDaPagina(
  "/ministerio-petrino",
  "O Ministério Petrino: o primado de Pedro, os títulos do Romano Pontífice, o primado de jurisdição, a infalibilidade ex cathedra, as insígnias papais e a Cátedra de Pedro.",
);

export default function Pagina() {
  return (
    <PaginaEditorial classe="pg-petrino" trilha={[{ rotulo: "Governo da Igreja" }, { rotulo: "Ministério Petrino" }]}>
      <div className="ed-texto">
        <Conteudo />
      </div>
    </PaginaEditorial>
  );
}
