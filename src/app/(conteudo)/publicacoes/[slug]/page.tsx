import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PaginaEditorial } from "@/components/editorial/PaginaEditorial";
import { publicacaoPorSlug, publicacoesVisiveis } from "@/lib/publicacoes";
import { capaOtimizada } from "../ListaDePublicacoes";
import { AcoesDoArtigo } from "./AcoesDoArtigo";
import "../pagina.css";

// Com Cache Components a lista precisa ter ao menos um item; "_" é só um marcador (dá 404).
export async function generateStaticParams() {
  const lista = await publicacoesVisiveis().catch(() => []);
  return lista.length ? lista.map((p) => ({ slug: p.slug })) : [{ slug: "_" }];
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const p = await publicacaoPorSlug((await params).slug).catch(() => null);
  if (!p) return {};
  const url = `/publicacoes/${p.slug}`;
  const imagem = p.capa ? capaOtimizada(p.capa).replace("w800-h500-c", "w1200-h630-c") : undefined;
  return {
    title: p.titulo,
    description: p.resumo.slice(0, 160),
    alternates: { canonical: url },
    openGraph: { type: "article", title: `${p.titulo} | Liturgia.br`, description: p.resumo.slice(0, 160), url, publishedTime: new Date(p.publicadoEm).toISOString(), tags: p.marcadores, ...(imagem ? { images: [imagem] } : {}) },
  };
}

const dataLonga = (ms: number) => new Date(ms).toLocaleDateString("pt-BR", { day: "numeric", month: "long", year: "numeric", timeZone: "America/Sao_Paulo" });

export default async function Pagina({ params }: { params: Promise<{ slug: string }> }) {
  const p = await publicacaoPorSlug((await params).slug).catch(() => null);
  if (!p) notFound();
  const minutos = Math.max(1, Math.round(p.html.replace(/<[^>]+>/g, " ").split(/\s+/).filter(Boolean).length / 200));
  const outras = (await publicacoesVisiveis()).filter((x) => x.slug !== p.slug).slice(0, 3);
  return (
    <PaginaEditorial classe="pg-publicacoes pg-artigo" trilha={[{ rotulo: "Publicações", href: "/publicacoes" }, { rotulo: p.titulo }]}>
      <header className="ed-abertura pb-cabecalho">
        {p.marcadores.length ? (
          <p className="ed-sobretitulo">
            {p.marcadores.slice(0, 3).map((m, i) => (
              <span key={m}>
                {i ? " · " : ""}
                <a href={`/publicacoes?marcador=${encodeURIComponent(m)}`}>{m}</a>
              </span>
            ))}
          </p>
        ) : null}
        <h1>{p.titulo}</h1>
        <p className="pb-info">
          <time dateTime={new Date(p.publicadoEm).toISOString()}>{dataLonga(p.publicadoEm)}</time> · {minutos} min de leitura
        </p>
      </header>
      <div className="pb-texto" dangerouslySetInnerHTML={{ __html: p.html }} />
      <AcoesDoArtigo titulo={p.titulo} id={p.id} />
      {outras.length ? (
        <aside className="pb-outras" aria-labelledby="pb-outras">
          <h2 id="pb-outras">Leia também</h2>
          <ul>
            {outras.map((o) => (
              <li key={o.slug}>
                <a href={`/publicacoes/${o.slug}`}>{o.titulo}</a>
              </li>
            ))}
          </ul>
        </aside>
      ) : null}
    </PaginaEditorial>
  );
}
