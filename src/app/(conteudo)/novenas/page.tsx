import type { Metadata } from "next";
import { PaginaEditorial, metadadosDaPagina } from "@/components/editorial/PaginaEditorial";
import { ListaDeNovenas } from "./ListaDeNovenas";
import "./pagina.css";

export const metadata: Metadata = metadadosDaPagina(
  "/novenas",
  "Novenas guiadas: nove dias de oração com leitura bíblica, meditação e pedido para cada dia, progresso guardado no aparelho e lembrete no celular.",
);

export default function Pagina() {
  return (
    <PaginaEditorial classe="pg-novenas" trilha={[{ rotulo: "Espiritualidade" }, { rotulo: "Novenas" }]}>
      <header className="ed-abertura">
        <h1>Novenas</h1>
        <p className="ed-lead">
          Nove dias de oração perseverante, como os apóstolos reunidos com Maria à espera do Espírito Santo. Escolha uma novena, reze um dia de cada vez e, se
          quiser, receba um lembrete no celular.
        </p>
      </header>
      <ListaDeNovenas />
    </PaginaEditorial>
  );
}
