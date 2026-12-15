import type { Metadata } from "next";
import { PaginaEditorial, metadadosDaPagina } from "@/components/editorial/PaginaEditorial";
import Conteudo from "./conteudo";
import { MusicaSacra } from "./MusicaSacra";
import "./pagina.css";

export const metadata: Metadata = metadadosDaPagina(
  "/musica-sacra",
  "Música Sacra: afinador vocal pelo microfone, técnica vocal e vocalizes, canto e notação gregoriana, leitura de partitura e um laboratório para escrever, desenhar e ouvir partituras.",
);

export default function Pagina() {
  return (
    <PaginaEditorial classe="pg-musica" trilha={[{ rotulo: "Liturgia" }, { rotulo: "Música Sacra" }]}>
      <MusicaSacra>
        <Conteudo />
      </MusicaSacra>
    </PaginaEditorial>
  );
}
