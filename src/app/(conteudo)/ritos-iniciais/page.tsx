import type { Metadata } from "next";
import { metadadosDaPagina } from "@/components/editorial/PaginaEditorial";
import { PaginaLiturgica } from "@/components/liturgia/PaginaLiturgica";
import { secoes } from "./texto";

export const metadata: Metadata = metadadosDaPagina(
  "/ritos-iniciais",
  "Ritos Iniciais da Missa segundo o Missal Romano (3ª edição típica, 2023): saudação, ato penitencial com as três fórmulas e as invocações próprias de cada tempo, Kyrie, Glória e coleta.",
);

export default function Pagina() {
  return (
    <PaginaLiturgica
      secoes={secoes}
      trilha={[{ rotulo: "A Santa Missa", href: "/santa-missa" }, { rotulo: "Ritos Iniciais" }]}
      anterior={null}
      seguinte={{ caminho: "/liturgia-da-palavra", rotulo: "Liturgia da Palavra" }}
      voltar={{ caminho: "/santa-missa", rotulo: "A Santa Missa" }}
    />
  );
}
