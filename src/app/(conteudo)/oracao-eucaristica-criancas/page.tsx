import type { Metadata } from "next";
import { metadadosDaPagina } from "@/components/editorial/PaginaEditorial";
import { PaginaLiturgica } from "@/components/liturgia/PaginaLiturgica";
import { vizinhas } from "@/lib/oracoes-eucaristicas";
import { secoes } from "./texto";

const CAMINHO = "/oracao-eucaristica-criancas";

export const metadata: Metadata = metadadosDaPagina(
  CAMINHO,
  "Texto das três Orações Eucarísticas para Missas com Crianças segundo o Missal Romano (3ª edição típica, 2023), com as partes do celebrante, dos concelebrantes e da assembleia.",
);

export default function Pagina() {
  const { anterior, seguinte } = vizinhas(CAMINHO);
  return (
    <PaginaLiturgica
      secoes={secoes}
      trilha={[
        { rotulo: "Missal Romano", href: "/missal-romano" },
        { rotulo: "Orações Eucarísticas", href: "/oracao-eucaristica" },
        { rotulo: "Missas com Crianças (I, II e III)" },
      ]}
      titulo="Orações Eucarísticas para Missas com Crianças"
      introducao={
        <p>
          Três orações próprias para Missas celebradas só com crianças. O prefácio de cada uma faz parte da
          oração e não pode ser substituído.
        </p>
      }
      anterior={anterior}
      seguinte={seguinte}
      voltar={{ caminho: "/oracao-eucaristica", rotulo: "Todas as orações" }}
    />
  );
}
