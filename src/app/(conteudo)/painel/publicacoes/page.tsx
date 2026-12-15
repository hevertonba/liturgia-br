import type { Metadata } from "next";
import { PaginaEditorial } from "@/components/editorial/PaginaEditorial";
import { PainelDePublicacoes } from "./PainelDePublicacoes";
import "../../publicacoes/pagina.css";
import "./painel.css";

// Painel de publicações: sem link no site, fora dos buscadores; só administradores entram.
export const metadata: Metadata = {
  title: "Painel",
  robots: { index: false, follow: false },
};

export default function Pagina() {
  return (
    <PaginaEditorial classe="pg-painel">
      <PainelDePublicacoes />
    </PaginaEditorial>
  );
}
