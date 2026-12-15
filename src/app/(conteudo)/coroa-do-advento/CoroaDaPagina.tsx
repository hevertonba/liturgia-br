"use client";

import { useState, useSyncExternalStore } from "react";
import { Coroa } from "@/components/advento/Coroa";
import { VELA_DE_NATAL, VELAS, VESPERA, dataDaBusca, estadoDaCoroa } from "@/lib/advento";
import { useArmazenado } from "@/lib/armazenamento";

const nada = () => () => {};
const busca = () => location.search;
const formatar = (d: Date, opcoes: Intl.DateTimeFormatOptions = { day: "numeric", month: "long" }) => d.toLocaleDateString("pt-BR", opcoes);
const ORDINAIS = ["1º", "2º", "3º", "4º"];

export function CoroaDaPagina() {
  const procura = useSyncExternalStore(nada, busca, () => null);
  const hoje = procura === null ? null : dataDaBusca(procura);
  const [acesasPorMim, setAcesasPorMim] = useArmazenado<string[]>("liturgia:coroa", []);
  const [acendendo, setAcendendo] = useState<number | null>(null);

  if (!hoje) return <div className="cr-palco cr-palco--carregando" aria-busy="true" />;

  const estado = estadoDaCoroa(hoje);
  const anoDoAdvento = estado.domingos[0].getFullYear();
  const semana = estado.acesas - 1;
  // A vela da semana fica para o leitor acender (as das semanas anteriores já ardem).
  const chaveDaSemana = estado.fase === "advento" ? `${anoDoAdvento}-${semana}` : estado.fase === "natal" ? `${anoDoAdvento}-natal` : null;
  const jaAcendeu = !chaveDaSemana || acesasPorMim.includes(chaveDaSemana) || acendendo !== null;
  const acesasNaTela = estado.fase === "advento" && !jaAcendeu ? estado.acesas - 1 : estado.acesas;
  const natalAceso = estado.fase === "natal" && jaAcendeu;

  function acender() {
    if (!chaveDaSemana) return;
    setAcendendo(estado.fase === "natal" ? 4 : semana);
    setAcesasPorMim((v) => [...v.filter((k) => !k.startsWith(`${anoDoAdvento - 2}-`)), chaveDaSemana]);
  }

  const vela = estado.fase === "advento" ? VELAS[semana] : null;
  const titulo =
    estado.fase === "natal"
      ? "Natal do Senhor"
      : estado.fase === "vespera"
        ? "Véspera do Natal"
        : vela
          ? `${ORDINAIS[semana]} Domingo do Advento`
          : "Fora do Advento";
  const subtitulo = estado.fase === "natal" ? VELA_DE_NATAL.nome : estado.fase === "vespera" ? "As quatro velas acesas" : vela ? vela.nome : "";
  const tema = estado.fase === "natal" ? VELA_DE_NATAL.tema : estado.fase === "vespera" ? VESPERA.tema : vela?.tema;
  const oracao = estado.fase === "natal" ? VELA_DE_NATAL.oracao : estado.fase === "vespera" ? VESPERA.oracao : vela?.oracao;

  return (
    <>
      <section className={`cr-palco cr-palco--${estado.fase}`} aria-labelledby="cr-titulo">
        <div className="cr-desenho">
          <Coroa fase={estado.fase} acesas={acesasNaTela} acendendo={acendendo} natalAceso={natalAceso} cenario />
        </div>
        <div className="cr-legenda">
          <p className="cr-sobre">{titulo}</p>
          <h2 id="cr-titulo">{subtitulo || "A coroa aguarda o Advento"}</h2>
          {tema ? <p className="cr-tema">{tema}</p> : null}
          {chaveDaSemana && !jaAcendeu ? (
            <button type="button" className="cr-acender" onClick={acender}>
              <span aria-hidden="true">🕯️</span> {estado.fase === "natal" ? "Acender a vela de Cristo" : `Acender a ${vela?.nome.toLowerCase()}`}
            </button>
          ) : null}
          {estado.fase === "fora" ? (
            <p className="cr-tema">
              A primeira vela será acesa no 1º Domingo do Advento, {formatar(estado.domingos[0], { day: "numeric", month: "long", year: "numeric" })}.
            </p>
          ) : null}
        </div>
      </section>

      {oracao && jaAcendeu ? (
        <section className="cr-oracao" aria-labelledby="cr-oracao-titulo">
          <h2 id="cr-oracao-titulo">Oração {estado.fase === "advento" ? "da semana" : estado.fase === "vespera" ? "da noite santa" : "do Natal"}</h2>
          {vela ? <p className="cr-sinal">{vela.sinal}</p> : null}
          <p className="cr-texto">{oracao}</p>
          <p className="cr-rubrica">Reza-se ao acender a vela, de preferência em família, antes de uma refeição ou à noite.</p>
        </section>
      ) : null}

      <section className="cr-semanas" aria-labelledby="cr-semanas-titulo">
        <h2 id="cr-semanas-titulo">As velas do Advento de {anoDoAdvento}</h2>
        <ol>
          {VELAS.map((v, i) => {
            const acesa = i < estado.acesas;
            return (
              <li key={v.nome} data-cor={v.cor} data-acesa={acesa ? "" : undefined}>
                <span className="cr-vela" aria-hidden="true" />
                <div>
                  <p className="cr-quando">
                    {ORDINAIS[i]} Domingo · {formatar(estado.domingos[i])}
                    {i === 2 ? " · Gaudete" : ""}
                  </p>
                  <h3>{v.nome}</h3>
                  <p>{v.tema}</p>
                </div>
              </li>
            );
          })}
          <li data-cor="branco" data-acesa={estado.fase === "natal" ? "" : undefined}>
            <span className="cr-vela" aria-hidden="true" />
            <div>
              <p className="cr-quando">Natal · 25 de dezembro</p>
              <h3>{VELA_DE_NATAL.nome}</h3>
              <p>A vela branca do centro, acesa no Natal, fica acesa até o Batismo do Senhor ({formatar(estado.apagaEm)}).</p>
            </div>
          </li>
        </ol>
      </section>

      <section className="cr-explica">
        <h2>Sobre a Coroa do Advento</h2>
        <p>
          O círculo de ramos verdes, sem começo nem fim, lembra a eternidade de Deus e a esperança que não morre. As quatro velas marcam as quatro semanas de
          preparação: a cada domingo a luz cresce, como cresce a expectativa pela vinda do Senhor.
        </p>
        <p>
          O roxo é a cor da vigilância e da conversão. A vela rosa, no terceiro domingo (Gaudete, “alegrai-vos”), anuncia que a alegria do Natal já está perto. No
          Natal, a vela branca do centro recorda que Cristo é a Luz do mundo.
        </p>
      </section>
    </>
  );
}
