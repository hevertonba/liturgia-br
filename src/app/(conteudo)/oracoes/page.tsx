import type { Metadata } from "next";
import { Indice } from "@/components/editorial/Indice";
import { PaginaEditorial, metadadosDaPagina } from "@/components/editorial/PaginaEditorial";
import { ListaOracoes } from "./ListaOracoes";
import { SECOES } from "./oracoes";
import "./pagina.css";

export const metadata: Metadata = metadadosDaPagina(
  "/oracoes",
  "Compêndio das orações da Igreja Católica: Pai-Nosso, Ave-Maria, Credo, Salve Rainha, Angelus, Regina Caeli, Ato de Contrição, Alma de Cristo, Veni Creator, jaculatórias e oração pelos defuntos.",
);

const GRUPOS = SECOES.map((s) => ({
  titulo: s.titulo,
  itens: s.oracoes.length
    ? s.oracoes.map((o) => ({ href: `#${o.id}`, rotulo: o.titulo }))
    : [{ href: `#${s.id}`, rotulo: s.titulo === "Jaculatórias" ? "Preces breves" : s.titulo }],
}));

export default function Pagina() {
  return (
    <PaginaEditorial classe="pg-oracoes" trilha={[{ rotulo: "Espiritualidade" }, { rotulo: "Orações" }]}>
      <div className="ed-com-indice">
        <Indice grupos={GRUPOS} titulo="Orações" />
        <div className="ed-corpo">
          <header className="ed-abertura">
            <p className="ed-sobretitulo">Orationes</p>
            <h1>Orações</h1>
            <p className="ed-lead">Compêndio das orações da Santa Igreja Católica: as orações diárias, penitenciais, marianas e eucarísticas, as jaculatórias e a oração pelos fiéis defuntos.</p>
          </header>
          <ListaOracoes />
        </div>
      </div>
    </PaginaEditorial>
  );
}
