import type { Metadata } from "next";
import { PaginaEditorial, metadadosDaPagina } from "@/components/editorial/PaginaEditorial";
import VelaVirtual from "./VelaVirtual";

export const metadata: Metadata = metadadosDaPagina(
  "/vela-virtual",
  "Acenda uma vela virtual, confie sua intenção de oração ao altar e una-se à comunidade do Liturgia.br em oração.",
);

export default function PaginaVelaVirtual() {
  return (
    <PaginaEditorial
      classe="pg-vela-virtual"
      trilha={[{ rotulo: "Espiritualidade" }, { rotulo: "Vela Virtual" }]}
    >
      <VelaVirtual />
    </PaginaEditorial>
  );
}
