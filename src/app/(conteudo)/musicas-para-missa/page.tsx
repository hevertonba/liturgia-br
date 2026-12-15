import type { Metadata } from "next";
import { PaginaEditorial, metadadosDaPagina } from "@/components/editorial/PaginaEditorial";
import CatalogoMusicas from "./CatalogoMusicas";
import "./musicas.css";

export const metadata: Metadata = metadadosDaPagina(
  "/musicas-para-missa",
  "Catálogo de cantos litúrgicos organizado pelas partes da Missa, com letras, cifras, vídeos e sugestões para as celebrações do ano.",
);

export default function PaginaMusicas() {
  return (
    <PaginaEditorial classe="pg-artigo pg-musicas" trilha={[{ rotulo: "Músicas para Missa" }]}>
      <CatalogoMusicas />
    </PaginaEditorial>
  );
}
