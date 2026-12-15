import type { Metadata } from "next";
import { PaginaEditorial, metadadosDaPagina } from "@/components/editorial/PaginaEditorial";
import { Comunidade } from "./Comunidade";
import "./pagina.css";

export const metadata: Metadata = metadadosDaPagina(
  "/comunidade",
  "Comunidade do Liturgia.br: canais de conversa para intenções de oração, reflexões sobre a liturgia do dia e avisos, com moderação e login seguro.",
);

export default function Pagina() {
  return (
    <PaginaEditorial classe="pg-comunidade" trilha={[{ rotulo: "Comunidade" }]}>
      <header className="ed-abertura cm-abertura">
        <h1>Comunidade</h1>
        <p>Um lugar para rezar junto, partilhar intenções e conversar sobre a fé com respeito e caridade.</p>
      </header>
      <Comunidade />
    </PaginaEditorial>
  );
}
