import type { Metadata } from "next";
import { PaginaEditorial, metadadosDaPagina } from "@/components/editorial/PaginaEditorial";
import { LiturgiaDiaria } from "./LiturgiaDiaria";
import "./pagina.css";

export const metadata: Metadata = metadadosDaPagina(
  "/liturgia",
  "Liturgia Diária da Igreja Católica: leituras, salmo, Evangelho, orações do Missal, prefácio, tempo litúrgico e calendário de cada dia.",
);

export default function Pagina() {
  return (
    <PaginaEditorial classe="pg-liturgia" trilha={[{ rotulo: "Liturgia" }, { rotulo: "Liturgia Diária" }]}>
      <LiturgiaDiaria />
    </PaginaEditorial>
  );
}
