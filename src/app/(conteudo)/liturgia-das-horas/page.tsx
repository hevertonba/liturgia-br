import type { Metadata } from "next";
import { PaginaEditorial, metadadosDaPagina } from "@/components/editorial/PaginaEditorial";
import { OracaoDasHoras } from "./OracaoDasHoras";
import "./pagina.css";

export const metadata: Metadata = metadadosDaPagina(
  "/liturgia-das-horas",
  "Liturgia das Horas de hoje: Ofício das Leituras, Laudes, Hora Média, Vésperas e Completas, com a hora indicada automaticamente pelo relógio.",
);

export default function Pagina() {
  return (
    <PaginaEditorial classe="pg-horas" trilha={[{ rotulo: "Espiritualidade" }, { rotulo: "Liturgia das Horas" }]}>
      <header className="ed-abertura">
        <p className="ed-sobretitulo">Ofício Divino</p>
        <h1>Liturgia das Horas</h1>
        <p className="ed-lead">A oração pública da Igreja que santifica o dia. A página abre na Hora correspondente ao seu relógio; escolha outra quando quiser.</p>
      </header>
      <OracaoDasHoras />
    </PaginaEditorial>
  );
}
