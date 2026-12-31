import type { Metadata } from "next";
import { PaginaEditorial, metadadosDaPagina } from "@/components/editorial/PaginaEditorial";
import { DireitosAutorais } from "./DireitosAutorais";
import { OracaoDasHoras } from "./OracaoDasHoras";
import "./pagina.css";

export const metadata: Metadata = metadadosDaPagina(
  "/liturgia-das-horas",
  "Liturgia das Horas de hoje: Ofício das Leituras, Laudes, Hora Média, Vésperas e Completas, com a Hora indicada pelo relógio e acesso direto ao texto do dia.",
);

export default function Pagina() {
  return (
    <PaginaEditorial classe="pg-horas" trilha={[{ rotulo: "Espiritualidade" }, { rotulo: "Liturgia das Horas" }]}>
      <header className="ed-abertura">
        <p className="ed-sobretitulo">Ofício Divino</p>
        <h1>Liturgia das Horas</h1>
        <p className="ed-lead">A oração pública da Igreja que santifica o dia. A página indica a Hora do seu relógio e leva você direto ao texto do dia; escolha outra Hora ou outra data quando quiser.</p>
      </header>
      <OracaoDasHoras />
      <DireitosAutorais />
    </PaginaEditorial>
  );
}
