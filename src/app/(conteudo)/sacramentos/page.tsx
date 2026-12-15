import type { Metadata } from "next";
import { PaginaEditorial, metadadosDaPagina } from "@/components/editorial/PaginaEditorial";
import Conteudo from "./conteudo";
import "../livro.css";
import "./pagina.css";

export const metadata: Metadata = metadadosDaPagina(
  "/sacramentos",
  "Os sete sacramentos da Igreja Católica: matéria, forma, ministro e efeitos do Batismo, Confirmação, Eucaristia, Penitência, Unção dos Enfermos, Ordem e Matrimônio, e os sacramentais.",
);

export default function Pagina() {
  return (
    <PaginaEditorial classe="pg-livro pg-sacramentos" trilha={[{ rotulo: "Fundamentos" }, { rotulo: "Os Sacramentos" }]}>
      <Conteudo />
    </PaginaEditorial>
  );
}
