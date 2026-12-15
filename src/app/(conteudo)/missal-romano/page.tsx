import type { Metadata } from "next";
import { PaginaEditorial, metadadosDaPagina } from "@/components/editorial/PaginaEditorial";
import Conteudo from "./conteudo";
import "../artigo.css";

export const metadata: Metadata = metadadosDaPagina(
  "/missal-romano",
  "O Missal Romano: história, teologia (lex orandi, lex credendi), rubricas e estrutura do livro do altar, das edições tridentinas ao Missal atual.",
);

export default function Pagina() {
  return (
    <PaginaEditorial classe="pg-artigo pg-missal" trilha={[{ rotulo: "A Santa Missa", href: "/santa-missa" }, { rotulo: "Missal Romano" }]}>
      <div className="ed-com-indice">
        <Conteudo />
      </div>
    </PaginaEditorial>
  );
}
