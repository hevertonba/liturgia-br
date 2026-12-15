import type { Metadata } from "next";
import { PaginaEditorial, metadadosDaPagina } from "@/components/editorial/PaginaEditorial";
import SantoDoDia from "./SantoDoDia";
import "./santo-do-dia.css";

export const metadata: Metadata = metadadosDaPagina(
  "/santo-do-dia",
  "Conheça os santos lembrados em cada data, consulte suas histórias e imagens pelo calendário oficial do Vatican News e navegue pelos dias do ano.",
);

export default function PaginaSantoDoDia() {
  return (
    <PaginaEditorial
      classe="pg-santo-do-dia"
      trilha={[{ rotulo: "Espiritualidade" }, { rotulo: "Santo do Dia" }]}
    >
      <SantoDoDia />
    </PaginaEditorial>
  );
}
