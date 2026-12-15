"use client";

import { useSyncExternalStore } from "react";
import { Coroa } from "./Coroa";
import { dataDaBusca, estadoDaCoroa, VELAS } from "@/lib/advento";

// Sinal discreto no cartão do dia da página inicial: só aparece no Advento e no Natal.
// Uma coroa pequena, com as velas da semana acesas, que leva à página da Coroa do Advento.

const nada = () => () => {};
const busca = () => location.search;

export function CoroaDaInicio() {
  const procura = useSyncExternalStore(nada, busca, () => null);
  if (procura === null) return null;
  const estado = estadoDaCoroa(dataDaBusca(procura));
  if (estado.fase === "fora") return null;
  const legenda =
    estado.fase === "natal"
      ? "Feliz Natal! A vela de Cristo está acesa"
      : estado.fase === "vespera"
        ? "As quatro velas estão acesas"
        : `${estado.acesas}ª vela acesa · ${VELAS[estado.acesas - 1].nome}`;
  return (
    <a className={`coroa-inicio coroa-inicio--${estado.fase}`} href="/coroa-do-advento" aria-label={`Coroa do Advento: ${legenda}`}>
      <Coroa fase={estado.fase} acesas={estado.acesas} rotulo="" />
      <span className="coroa-inicio__legenda" aria-hidden="true">
        {legenda}
      </span>
    </a>
  );
}
