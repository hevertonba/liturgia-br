import type { Metadata } from "next";
import { PaginaEditorial, metadadosDaPagina } from "@/components/editorial/PaginaEditorial";
import { carregarAcervo, type Acervo } from "@/lib/musicas";
import { MusicasParaMissa } from "./MusicasParaMissa";
import "./pagina.css";

export const metadata: Metadata = metadadosDaPagina(
  "/musicas-para-missa",
  "Músicas para Missa: sugestões de canto para cada celebração do ano litúrgico, com letras, cifras, vídeos, leituras do dia e repertório pessoal.",
);

export default async function Pagina() {
  let acervo: Acervo | null = null;
  try {
    acervo = await carregarAcervo();
  } catch {
    acervo = null;
  }
  return (
    <PaginaEditorial classe="pg-musicas" trilha={[{ rotulo: "Música" }, { rotulo: "Músicas para Missa" }]}>
      <header className="ed-abertura">
        <p className="ed-sobretitulo">Cantos para cada Missa do ano</p>
        <h1>Músicas para Missa</h1>
      </header>
      {acervo ? (
        <MusicasParaMissa musicas={acervo.musicas} agenda={acervo.agenda} />
      ) : (
        <p className="mm-vazio" role="alert">
          <strong>Não foi possível carregar o catálogo</strong>Tente novamente em alguns minutos.
        </p>
      )}
    </PaginaEditorial>
  );
}
