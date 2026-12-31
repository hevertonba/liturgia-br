import type { Metadata } from "next";
import { encode } from "uqr";
import { PaginaEditorial, metadadosDaPagina } from "@/components/editorial/PaginaEditorial";
import { CHAVE_PIX, codigoPix } from "@/lib/pix";
import { Apoio, type OpcaoDeApoio } from "./Apoio";
import "./pagina.css";

export const metadata: Metadata = metadadosDaPagina("/apoie", "Ajude a manter o Liturgia.br no ar com uma contribuição por Pix, no valor que quiser.");

/** Desenho do QR Code num único caminho SVG, com a margem branca de 4 módulos que a leitura exige. */
function qr(codigo: string) {
  const { data, size } = encode(codigo, { ecc: "M", border: 4 });
  return { lado: size, desenho: data.flatMap((linha, y) => linha.map((cheio, x) => (cheio ? `M${x} ${y}h1v1h-1z` : ""))).join("") };
}
const OPCOES: OpcaoDeApoio[] = [undefined, 10, 20, 50].map((reais) => {
  const codigo = codigoPix(reais);
  return { rotulo: reais ? `R$ ${reais}` : "Valor livre", reais: reais ?? null, codigo, ...qr(codigo) };
});

export default function Pagina() {
  return (
    <PaginaEditorial classe="pg-apoie" trilha={[{ rotulo: "Apoie o Liturgia.br" }]}>
      <header className="ed-abertura">
        <h1>Apoie o Liturgia.br</h1>
        <p className="ed-lead">O site é gratuito e continua assim para todos. Se ele ajuda a sua oração ou a sua paróquia, você pode contribuir por Pix com o valor que quiser.</p>
      </header>
      <Apoio opcoes={OPCOES} chave={CHAVE_PIX} />
    </PaginaEditorial>
  );
}
