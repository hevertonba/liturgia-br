import type { Metadata } from "next";
import { PaginaEditorial, metadadosDaPagina } from "@/components/editorial/PaginaEditorial";
import { SantoDoDia } from "./SantoDoDia";
import "./pagina.css";

export const metadata: Metadata = metadadosDaPagina(
  "/santo-do-dia",
  "Santo do Dia: os santos lembrados hoje pela Igreja, com resumo e imagem do calendário oficial do Vatican News. Consulte qualquer outra data.",
);

export default function Pagina() {
  return (
    <PaginaEditorial classe="pg-santo" trilha={[{ rotulo: "Espiritualidade" }, { rotulo: "Santo do Dia" }]}>
      <header className="ed-abertura">
        <p className="ed-sobretitulo">Memória · testemunho · oração</p>
        <h1>Santo do Dia</h1>
        <p className="ed-lead">Conheça os santos lembrados hoje e consulte outras datas. Nomes, histórias e imagens vêm do calendário oficial do Vatican News.</p>
      </header>
      <SantoDoDia />
    </PaginaEditorial>
  );
}
