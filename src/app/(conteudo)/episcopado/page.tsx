import type { Metadata } from "next";
import { PaginaEditorial, metadadosDaPagina } from "@/components/editorial/PaginaEditorial";
import Conteudo from "./conteudo";
import "./pagina.css";

export const metadata: Metadata = metadadosDaPagina(
  "/episcopado",
  "O Episcopado, plenitude do sacramento da Ordem: sucessão apostólica, bispos, arcebispos, cardeais e o Papa, e o significado das insígnias episcopais (mitra, báculo, anel, cruz peitoral, solidéu e pálio).",
);

export default function Pagina() {
  return (
    <PaginaEditorial classe="pg-episcopado" trilha={[{ rotulo: "Governo da Igreja" }, { rotulo: "O Episcopado" }]}>
      <Conteudo />
    </PaginaEditorial>
  );
}
