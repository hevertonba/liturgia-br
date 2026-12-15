import type { Metadata } from "next";
import { PaginaEditorial, metadadosDaPagina } from "@/components/editorial/PaginaEditorial";
import { GuiaConfissao } from "./GuiaConfissao";
import "./pagina.css";

export const metadata: Metadata = metadadosDaPagina(
  "/confissao",
  "Guia de Confissão: oração de preparação, exame de consciência adaptado ao estado de vida e roteiro passo a passo para o Sacramento da Reconciliação, com o Ato de Contrição.",
);

export default function Pagina() {
  return (
    <PaginaEditorial classe="pg-confissao" trilha={[{ rotulo: "Espiritualidade" }, { rotulo: "Guia de Confissão" }]}>
      <header className="ed-abertura">
        <div className="ed-abertura__icone" aria-hidden="true">
          <i className="fas fa-dove" />
        </div>
        <h1>O Sacramento da Reconciliação</h1>
        <p className="ed-latim">Guia e Roteiro de Exame de Consciência</p>
      </header>
      <p className="guia-confissao__privacidade">
        <i className="fas fa-shield-halved" aria-hidden="true" /> O que você marcar fica apenas nesta página, no seu aparelho: nada é gravado
        nem enviado. Ao fechar ou recarregar a página, tudo é apagado.
      </p>
      <GuiaConfissao />
    </PaginaEditorial>
  );
}
