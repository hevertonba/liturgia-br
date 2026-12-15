import type { Metadata } from "next";
import { PaginaEditorial, metadadosDaPagina } from "@/components/editorial/PaginaEditorial";
import { Lembretes } from "./Lembretes";
import "./pagina.css";

export const metadata: Metadata = metadadosDaPagina(
  "/lembretes",
  "Receba no celular o Evangelho do dia pela manhã, o convite para o Ângelus e as horas da Liturgia das Horas que você escolher.",
);

export default function Pagina() {
  return (
    <PaginaEditorial classe="pg-lembretes" trilha={[{ rotulo: "Espiritualidade" }, { rotulo: "Lembretes de Oração" }]}>
      <header className="ed-abertura">
        <p className="ed-sobretitulo">No seu celular</p>
        <h1>Lembretes de Oração</h1>
        <p className="ed-lead">“Orai sem cessar” (1Ts 5,17). Escolha o que quer receber e em que horário (horário de Brasília).</p>
      </header>
      <Lembretes />
      <section className="lb-sobre">
        <h2>Como funciona</h2>
        <ul>
          <li>As notificações chegam pelo próprio navegador, mesmo com o site fechado. Não pedimos e-mail nem telefone.</li>
          <li>As escolhas valem só para este aparelho. Para receber em outro, ative lá também.</li>
          <li>Os avisos podem chegar alguns minutos depois do horário escolhido.</li>
          <li>Para parar, toque em “Desativar” aqui ou bloqueie as notificações do site nas configurações do navegador.</li>
        </ul>
      </section>
    </PaginaEditorial>
  );
}
