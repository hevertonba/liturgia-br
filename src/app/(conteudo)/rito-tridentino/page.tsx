import type { Metadata } from "next";
import { PaginaEditorial, metadadosDaPagina } from "@/components/editorial/PaginaEditorial";
import Conteudo from "./conteudo";
import "./pagina.css";

export const metadata: Metadata = metadadosDaPagina(
  "/rito-tridentino",
  "A Missa Tridentina (Usus Antiquior): história, fundamento teológico, orientação ad orientem, latim e silêncio, quadro comparativo com o Novus Ordo e a estrutura do rito.",
);

export default function Pagina() {
  return (
    <PaginaEditorial
      classe="pg-tridentino"
      trilha={[{ rotulo: "A Santa Missa", href: "/santa-missa" }, { rotulo: "Rito Tridentino" }]}
    >
      <div className="ed-com-indice">
        <Conteudo />
      </div>
    </PaginaEditorial>
  );
}
