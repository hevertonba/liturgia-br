import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PaginaEditorial } from "@/components/editorial/PaginaEditorial";
import { NOVENAS, novenaPorId } from "@/lib/novenas";
import { RezarNovena } from "./RezarNovena";
import "../pagina.css";

export function generateStaticParams() {
  return NOVENAS.map((n) => ({ id: n.id }));
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const n = novenaPorId((await params).id);
  if (!n) return {};
  const descricao = `${n.resumo} Nove dias com leitura bíblica, meditação, pedido e oração, preparando ${n.festa}.`;
  return {
    title: n.nome,
    description: descricao,
    alternates: { canonical: `/novenas/${n.id}` },
    openGraph: { title: `${n.nome} | Liturgia.br`, description: descricao, url: `/novenas/${n.id}` },
  };
}

export default async function Pagina({ params }: { params: Promise<{ id: string }> }) {
  const n = novenaPorId((await params).id);
  if (!n) notFound();
  return (
    <PaginaEditorial classe="pg-novenas" trilha={[{ rotulo: "Espiritualidade" }, { rotulo: "Novenas", href: "/novenas" }, { rotulo: n.nome }]}>
      <header className="ed-abertura">
        <p className="nv-emoji" aria-hidden="true">
          {n.emoji}
        </p>
        <h1>{n.nome}</h1>
        <p className="ed-lead">{n.resumo}</p>
        <p className="nv-festa">Preparação para {n.festa}</p>
      </header>
      <RezarNovena id={n.id} />
    </PaginaEditorial>
  );
}
