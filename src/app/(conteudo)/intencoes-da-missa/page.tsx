import type { Metadata } from "next";
import { PaginaEditorial, metadadosDaPagina } from "@/components/editorial/PaginaEditorial";
import { Intencoes } from "./Intencoes";
import "./pagina.css";

export const metadata: Metadata = metadadosDaPagina(
  "/intencoes-da-missa",
  "Ferramenta para paróquias: monte a folha de intenções da Santa Missa (falecidos, saúde, ações de graças) com o timbre da paróquia e imprima ou salve em PDF.",
);

export default function Pagina() {
  return (
    <PaginaEditorial classe="pg-intencoes" trilha={[{ rotulo: "A Santa Missa" }, { rotulo: "Intenções da Missa" }]}>
      <header className="ed-abertura">
        <p className="ed-sobretitulo">Ferramenta para secretarias paroquiais</p>
        <h1>Intenções da Missa</h1>
        <p className="ed-lead">Preencha o timbre da paróquia, lance os nomes por intenção e imprima a folha — ou salve em PDF — para ser lida na celebração.</p>
      </header>
      <Intencoes />
    </PaginaEditorial>
  );
}
