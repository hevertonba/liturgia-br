"use client";

import Link from "next/link";
import { useMemo, useSyncExternalStore } from "react";
import { useArmazenado } from "@/lib/armazenamento";
import { calendarioDeNovenas } from "@/lib/novenas";
import { CHAVE_NOVENAS, VAZIO, diaDaMinhaNovena, hojeIso, type MinhasNovenas } from "./progresso";

const nada = () => () => {};
const dataCurta = (d: Date) => d.toLocaleDateString("pt-BR", { day: "numeric", month: "long" });

export function ListaDeNovenas() {
  const hoje = useSyncExternalStore(nada, hojeIso, () => null);
  const [minhas] = useArmazenado<MinhasNovenas>(CHAVE_NOVENAS, VAZIO);
  const lista = useMemo(() => (hoje ? calendarioDeNovenas(new Date(`${hoje}T12:00`)) : []), [hoje]);
  if (!hoje) return <p className="nv-estado">Carregando…</p>;
  return (
    <ul className="nv-lista">
      {lista.map(({ novena, inicio, fim, diaAtual, faltam }) => {
        const minha = minhas[novena.id];
        const meuDia = minha ? diaDaMinhaNovena(minha, hoje) : null;
        return (
          <li key={novena.id} data-agora={diaAtual !== null || undefined}>
            <Link href={`/novenas/${novena.id}`}>
              <span className="nv-lista__emoji" aria-hidden="true">
                {novena.emoji}
              </span>
              <span className="nv-lista__corpo">
                <strong>{novena.nome}</strong>
                <small>
                  {dataCurta(inicio)} a {dataCurta(fim)}
                </small>
                <span>{novena.resumo}</span>
                <span className="nv-selos">
                  {diaAtual !== null ? <span className="nv-selo nv-selo--agora">A Igreja reza hoje o {diaAtual}º dia</span> : faltam <= 30 ? <span className="nv-selo">Começa em {faltam} {faltam === 1 ? "dia" : "dias"}</span> : null}
                  {minha && meuDia ? (
                    <span className="nv-selo nv-selo--minha">{minha.feitos.length >= 9 ? "Você concluiu ✓" : `Sua novena: ${minha.feitos.length} de 9 dias`}</span>
                  ) : null}
                </span>
              </span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
