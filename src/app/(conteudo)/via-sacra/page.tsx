import type { Metadata } from "next";
import { PaginaEditorial, metadadosDaPagina } from "@/components/editorial/PaginaEditorial";
import { ViaSacra } from "./ViaSacra";
import "./pagina.css";

export const metadata: Metadata = metadadosDaPagina(
  "/via-sacra",
  "Via-Sacra com as meditações e orações de Santo Afonso Maria de Ligório: as quatorze estações e a Ressurreição, com leitura bíblica, o canto “A morrer crucificado” sincronizado com cada estação e cronômetro de meditação.",
);

export default function Pagina() {
  return (
    <PaginaEditorial classe="pg-via-sacra" trilha={[{ rotulo: "Espiritualidade" }, { rotulo: "Via-Sacra" }]}>
      <header className="ed-abertura">
        <p className="ed-sobretitulo">Meditações de Santo Afonso Maria de Ligório</p>
        <h1>Via-Sacra</h1>
        <p className="ed-lead">O Caminho da Cruz — com a Igreja, do Pretório ao Calvário.</p>
      </header>
      <ViaSacra />
    </PaginaEditorial>
  );
}
