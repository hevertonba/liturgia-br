import type { Metadata } from "next";
import { metadadosDaPagina } from "@/components/editorial/PaginaEditorial";
import { PaginaLiturgica } from "@/components/liturgia/PaginaLiturgica";
import { secoes } from "./texto";

export const metadata: Metadata = metadadosDaPagina(
  "/liturgia-eucaristica",
  "Preparação das oferendas segundo o Missal Romano (3ª edição típica, 2023): apresentação do pão e do vinho, lavabo, convite à oração e oração sobre as oferendas.",
);

export default function Pagina() {
  return (
    <PaginaLiturgica
      secoes={secoes}
      trilha={[{ rotulo: "A Santa Missa", href: "/santa-missa" }, { rotulo: "Liturgia Eucarística" }]}
      anterior={{ caminho: "/liturgia-da-palavra", rotulo: "Liturgia da Palavra" }}
      seguinte={{ caminho: "/oracao-eucaristica", rotulo: "Orações Eucarísticas" }}
      voltar={{ caminho: "/santa-missa", rotulo: "A Santa Missa" }}
    />
  );
}
