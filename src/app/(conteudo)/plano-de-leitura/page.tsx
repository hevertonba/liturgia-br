import type { Metadata } from "next";
import { PaginaEditorial, metadadosDaPagina } from "@/components/editorial/PaginaEditorial";
import { PlanoDeLeitura } from "./PlanoDeLeitura";
import "./pagina.css";

export const metadata: Metadata = metadadosDaPagina(
  "/plano-de-leitura",
  "Planos de leitura da Bíblia: a Bíblia em um ano, os Evangelhos em 90 dias e os Salmos em 30 dias, com o progresso guardado no seu aparelho.",
);

export default function Pagina() {
  return (
    <PaginaEditorial classe="pg-plano" trilha={[{ rotulo: "Espiritualidade" }, { rotulo: "Bíblia", href: "/biblia" }, { rotulo: "Plano de Leitura" }]}>
      <header className="ed-abertura">
        <h1>Plano de Leitura da Bíblia</h1>
        <p className="ed-lead">“Lâmpada para os meus pés é a tua palavra, e luz para o meu caminho.” (Sl 118,105)</p>
      </header>
      <PlanoDeLeitura />
    </PaginaEditorial>
  );
}
