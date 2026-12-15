import type { Metadata } from "next";
import { metadadosDaPagina } from "@/components/editorial/PaginaEditorial";
import { PaginaLiturgica } from "@/components/liturgia/PaginaLiturgica";
import { secoes } from "./texto";

export const metadata: Metadata = metadadosDaPagina(
  "/liturgia-da-palavra",
  "Liturgia da Palavra segundo o Missal Romano (3ª edição típica, 2023): leituras, salmo, aclamação, proclamação do Evangelho, homilia, Creio e oração dos fiéis.",
);

export default function Pagina() {
  return (
    <PaginaLiturgica
      secoes={secoes}
      trilha={[{ rotulo: "A Santa Missa", href: "/santa-missa" }, { rotulo: "Liturgia da Palavra" }]}
      anterior={{ caminho: "/ritos-iniciais", rotulo: "Ritos Iniciais" }}
      seguinte={{ caminho: "/liturgia-eucaristica", rotulo: "Liturgia Eucarística" }}
      voltar={{ caminho: "/santa-missa", rotulo: "A Santa Missa" }}
    />
  );
}
