import type { Metadata } from "next";
import { PaginaEditorial, metadadosDaPagina } from "@/components/editorial/PaginaEditorial";
import { CoroaDaPagina } from "./CoroaDaPagina";
import "./pagina.css";

export const metadata: Metadata = metadadosDaPagina(
  "/coroa-do-advento",
  "Coroa do Advento virtual: uma vela acesa a cada domingo (roxo, roxo, rosa e roxo), com o sentido e a oração de cada semana, até a vela de Cristo no Natal.",
);

export default function Pagina() {
  return (
    <PaginaEditorial classe="pg-coroa" trilha={[{ rotulo: "Espiritualidade" }, { rotulo: "Coroa do Advento" }]}>
      <header className="ed-abertura">
        <p className="ed-sobretitulo">Advento e Natal</p>
        <h1>Coroa do Advento</h1>
        <p className="ed-lead">
          A cada domingo do Advento acende-se uma vela: a luz cresce à medida que se aproxima o nascimento de Jesus, a Luz do mundo. Acenda a vela da semana e reze
          com a sua família.
        </p>
      </header>
      <CoroaDaPagina />
    </PaginaEditorial>
  );
}
