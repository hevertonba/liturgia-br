import type { Metadata } from "next";
import { PaginaEditorial, metadadosDaPagina } from "@/components/editorial/PaginaEditorial";
import { SeloTempoLiturgico } from "@/components/liturgia/TempoLiturgico";
import { Velario } from "./Velario";
import "./pagina.css";

export const metadata: Metadata = metadadosDaPagina(
  "/vela-virtual",
  "Velário Virtual: acenda uma vela e confie sua intenção de oração ao altar, unindo-se às preces da comunidade do Liturgia.br.",
);

export default function Pagina() {
  return (
    <PaginaEditorial classe="pg-vela" trilha={[{ rotulo: "Espiritualidade" }, { rotulo: "Vela Virtual" }]}>
      <header className="ed-abertura lv-abertura">
        <SeloTempoLiturgico alvo=".pg-vela" />
        <h1>Velário Virtual</h1>
        <blockquote className="lv-citacao">
          <p>“Eu sou a luz do mundo; quem me segue não andará nas trevas, mas terá a luz da vida.”</p>
          <cite>João 8,12</cite>
        </blockquote>
      </header>
      <Velario />
    </PaginaEditorial>
  );
}
