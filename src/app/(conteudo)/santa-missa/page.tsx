import type { Metadata } from "next";
import { PaginaEditorial, metadadosDaPagina } from "@/components/editorial/PaginaEditorial";
import Conteudo from "./conteudo";
import "../artigo.css";

export const metadata: Metadata = metadadosDaPagina(
  "/santa-missa",
  "A Santa Missa como Sacrifício da Nova e Eterna Aliança: natureza sacrificial, os quatro fins da Missa, a presença real e a estrutura da celebração.",
);

export default function Pagina() {
  return (
    <PaginaEditorial classe="pg-artigo pg-santa-missa" trilha={[{ rotulo: "A Santa Missa" }]}>
      <div className="ed-com-indice">
        <Conteudo />
      </div>
    </PaginaEditorial>
  );
}
