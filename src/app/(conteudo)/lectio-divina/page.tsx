import type { Metadata } from "next";
import { PaginaEditorial, metadadosDaPagina } from "@/components/editorial/PaginaEditorial";
import Conteudo from "./conteudo";
import "./pagina.css";

export const metadata: Metadata = metadadosDaPagina(
  "/lectio-divina",
  "Lectio Divina, a leitura orante da Palavra: os quatro degraus (Lectio, Meditatio, Oratio, Contemplatio) e um guia prático para rezar agora, passo a passo.",
);

export default function Pagina() {
  return (
    <PaginaEditorial classe="pg-lectio" trilha={[{ rotulo: "Espiritualidade" }, { rotulo: "Lectio Divina" }]}>
      <Conteudo />
    </PaginaEditorial>
  );
}
