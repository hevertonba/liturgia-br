import type { Metadata } from "next";
import { PaginaEditorial, metadadosDaPagina } from "@/components/editorial/PaginaEditorial";
import { publicacoesVisiveis } from "@/lib/publicacoes";
import { ListaDePublicacoes } from "./ListaDePublicacoes";
import "./pagina.css";

export const metadata: Metadata = metadadosDaPagina(
  "/publicacoes",
  "Artigos do Liturgia.br: Sagrada Liturgia, Tradição Apostólica e Magistério da Igreja para nutrir a fé do cristão de hoje.",
);

export default async function Pagina() {
  const lista = await publicacoesVisiveis().catch(() => []);
  return (
    <PaginaEditorial classe="pg-publicacoes" trilha={[{ rotulo: "Publicações" }]}>
      <header className="ed-abertura">
        <p className="ed-sobretitulo">Artigos</p>
        <h1>Publicações</h1>
        <p className="ed-lead">Aprofundamos a Sagrada Liturgia, a Tradição Apostólica e o Magistério da Santa Igreja para nutrir a fé do cristão contemporâneo.</p>
      </header>
      <ListaDePublicacoes
        publicacoes={lista.map((p) => ({ slug: p.slug, titulo: p.titulo, resumo: p.resumo, capa: p.capa, marcadores: p.marcadores, data: p.publicadoEm }))}
      />
    </PaginaEditorial>
  );
}
