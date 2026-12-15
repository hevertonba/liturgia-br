import type { Metadata } from "next";
import { PaginaEditorial, metadadosDaPagina } from "@/components/editorial/PaginaEditorial";
import { CatalogoSimbolos } from "./CatalogoSimbolos";
import { CATEGORIAS, SIMBOLOS } from "./simbolos";
import "./pagina.css";

export const metadata: Metadata = metadadosDaPagina(
  "/simbolos-liturgicos",
  "Símbolos litúrgicos e cristãos explicados: cruz, INRI, Chi-Rho, peixe, cordeiro, pomba, pelicano, âncora, chaves e números sagrados, com referências bíblicas, patrísticas e uso na liturgia.",
);

export default function Pagina() {
  return (
    <PaginaEditorial classe="pg-simbolos" trilha={[{ rotulo: "A Santa Missa" }, { rotulo: "Símbolos Litúrgicos" }]}>
      <header className="ed-abertura simbolos-abertura">
        <span className="simbolos-abertura__fundo" aria-hidden="true">
          Symbolum Crucis
        </span>
        <h1>
          Símbolos <em>Litúrgicos</em>
        </h1>
        <p className="ed-lead">
          A linguagem sagrada da Igreja — sinais visíveis que apontam para realidades invisíveis. Clique em qualquer símbolo para ler a
          explicação completa com referências bíblicas e patrísticas.
        </p>
        <ul className="simbolos-abertura__selos">
          <li>{SIMBOLOS.length} símbolos</li>
          <li>{Object.keys(CATEGORIAS).length} categorias</li>
          <li>2.000 anos de Tradição</li>
        </ul>
      </header>
      <CatalogoSimbolos />
    </PaginaEditorial>
  );
}
