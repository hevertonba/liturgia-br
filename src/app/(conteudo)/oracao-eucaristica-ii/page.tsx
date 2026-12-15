import type { Metadata } from "next";
import { metadadosDaPagina } from "@/components/editorial/PaginaEditorial";
import { PaginaLiturgica } from "@/components/liturgia/PaginaLiturgica";
import { vizinhas } from "@/lib/oracoes-eucaristicas";
import { secoes } from "./texto";

const CAMINHO = "/oracao-eucaristica-ii";

export const metadata: Metadata = metadadosDaPagina(
  CAMINHO,
  "Texto da Oração Eucarística II (Tradição de Santo Hipólito) segundo o Missal Romano (3ª edição típica, 2023), com as partes do celebrante, dos concelebrantes e da assembleia.",
);

export default function Pagina() {
  const { anterior, seguinte } = vizinhas(CAMINHO);
  return (
    <PaginaLiturgica
      secoes={secoes}
      trilha={[
        { rotulo: "Missal Romano", href: "/missal-romano" },
        { rotulo: "Orações Eucarísticas", href: "/oracao-eucaristica" },
        { rotulo: "Oração Eucarística II" },
      ]}
      anterior={anterior}
      seguinte={seguinte}
      voltar={{ caminho: "/oracao-eucaristica", rotulo: "Todas as orações" }}
    />
  );
}
