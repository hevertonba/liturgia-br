"use client";

import { useMemo, useState } from "react";
import { COROAS, COROA_DO_DIA, ORDEM_DAS_COROAS, type Coroa } from "../rosario/dados";
import { montarRoteiro } from "../rosario/roteiro";

// Terço em grupo na sala de voz: quem conduz avança as partes, e todos na sala veem a mesma
// oração ao mesmo tempo. O estado (mistérios, parte e conta) fica no servidor do site.

export type Terco = { condutor: string; nome: string; coroa: Coroa; fatima: boolean; passo: number; conta: number; ts: number };

export function etapasDoTerco(coroa: Coroa, fatima: boolean) {
  return montarRoteiro({ percurso: "escolher", coroaDeHoje: coroa, coroaEscolhida: coroa, fatima, ladainha: false, saoMiguel: false, intencao: "" }).filter((e) => e.tipo !== "capitulo");
}

/** Próxima parte (ou a anterior): nas dezenas, conta Ave-Maria por Ave-Maria. */
export function moverNoTerco(t: Pick<Terco, "passo" | "conta">, total: { tipo: string }[], direcao: 1 | -1) {
  let { passo, conta } = t;
  const atual = total[passo];
  if (direcao > 0) {
    if (atual?.tipo === "contas" && conta < 10) conta++;
    else if (passo < total.length - 1) {
      passo++;
      conta = total[passo].tipo === "contas" ? 1 : 0;
    }
  } else if (atual?.tipo === "contas" && conta > 1) conta--;
  else if (passo > 0) {
    passo--;
    conta = total[passo].tipo === "contas" ? 10 : 0;
  }
  return { passo, conta };
}

export function TercoEmGrupo({
  terco, euUid, podeConduzir, moderador, condutorNaSala, agir,
}: {
  terco: Terco | null;
  euUid: string;
  podeConduzir: boolean;
  moderador: boolean;
  condutorNaSala: boolean;
  agir: (op: "iniciar" | "mover" | "assumir" | "encerrar", extra?: Record<string, unknown>) => void;
}) {
  const [escolhendo, setEscolhendo] = useState(false);
  const [coroa, setCoroa] = useState<Coroa>(() => COROA_DO_DIA[new Date().getDay()]);
  const [fatima, setFatima] = useState(true);
  const etapas = useMemo(() => (terco ? etapasDoTerco(terco.coroa, terco.fatima) : []), [terco]);

  if (!terco)
    return podeConduzir ? (
      <div className="cm-terco cm-terco--vazio">
        {escolhendo ? (
          <div className="cm-terco__escolha">
            <strong>📿 Conduzir o Terço em grupo</strong>
            <label>
              Mistérios
              <select value={coroa} onChange={(e) => setCoroa(e.target.value as Coroa)}>
                {ORDEM_DAS_COROAS.map((c) => (
                  <option key={c} value={c}>
                    {COROAS[c].nome}
                    {c === COROA_DO_DIA[new Date().getDay()] ? " (de hoje)" : ""}
                  </option>
                ))}
              </select>
            </label>
            <label className="cm-marca">
              <input type="checkbox" checked={fatima} onChange={(e) => setFatima(e.target.checked)} /> Jaculatória de Fátima ao fim de cada dezena
            </label>
            <div className="cm-linha">
              <button type="button" className="cm-voz-botao cm-voz-botao--forte" onClick={() => { agir("iniciar", { coroa, fatima }); setEscolhendo(false); }}>
                Começar
              </button>
              <button type="button" className="cm-voz-botao" onClick={() => setEscolhendo(false)}>
                Cancelar
              </button>
            </div>
            <small>Você conduz: as partes avançam quando você tocar em “Próximo”, e todos na sala acompanham o mesmo texto.</small>
          </div>
        ) : (
          <button type="button" className="cm-voz-botao" onClick={() => setEscolhendo(true)}>
            📿 Rezar o Terço em grupo
          </button>
        )}
      </div>
    ) : null;

  const passo = Math.min(terco.passo, etapas.length - 1);
  const e = etapas[passo];
  const conduzo = terco.condutor === euUid;
  const controla = conduzo || moderador;
  const fim = passo === etapas.length - 1;
  return (
    <section className="cm-terco" aria-label="Terço em grupo" aria-live="polite">
      <header className="cm-terco__topo">
        <span>
          📿 <strong>{COROAS[terco.coroa].nome}</strong>
        </span>
        <small>{conduzo ? "Você está conduzindo" : `Conduzido por ${terco.nome}${condutorNaSala ? "" : " (saiu da sala)"}`}</small>
      </header>
      <div className="cm-terco__progresso" aria-hidden="true">
        <span style={{ width: `${((passo + 1) / etapas.length) * 100}%` }} />
      </div>
      <article className="cm-terco__parte">
        <small>{e.rubrica}</small>
        <h3>{e.tipo === "contas" ? `Ave-Maria ${Math.max(1, terco.conta)} de 10` : e.titulo}</h3>
        <p>{e.texto}</p>
        {e.tipo === "contas" ? (
          <div className="cm-terco__contas" role="img" aria-label={`${Math.max(1, terco.conta)} de 10 Ave-Marias`}>
            {Array.from({ length: 10 }, (_, i) => (
              <span key={i} data-feita={i < terco.conta || undefined} />
            ))}
          </div>
        ) : null}
      </article>
      <div className="cm-terco__controles">
        {controla ? (
          <>
            <button type="button" className="cm-voz-botao" disabled={passo === 0 && terco.conta <= 1} onClick={() => agir("mover", moverNoTerco({ passo, conta: terco.conta }, etapas, -1))}>
              ◀ Voltar
            </button>
            {fim ? (
              <button type="button" className="cm-voz-botao cm-voz-botao--forte" onClick={() => agir("encerrar")}>
                Amém · encerrar
              </button>
            ) : (
              <button type="button" className="cm-voz-botao cm-voz-botao--forte" onClick={() => agir("mover", moverNoTerco({ passo, conta: terco.conta }, etapas, 1))}>
                {e.tipo === "contas" && terco.conta < 10 ? "Próxima Ave-Maria ▶" : "Próximo ▶"}
              </button>
            )}
          </>
        ) : null}
        {!conduzo && podeConduzir && (!condutorNaSala || moderador) ? (
          <button type="button" className="cm-voz-botao" onClick={() => agir("assumir")}>
            Assumir a condução
          </button>
        ) : null}
        {controla && !fim ? (
          <button type="button" className="cm-voz-botao cm-voz-botao--discreto" onClick={() => confirm("Encerrar o Terço em grupo para todos na sala?") && agir("encerrar")}>
            Encerrar
          </button>
        ) : null}
        <small className="cm-terco__onde">
          Parte {passo + 1} de {etapas.length}
        </small>
      </div>
    </section>
  );
}
