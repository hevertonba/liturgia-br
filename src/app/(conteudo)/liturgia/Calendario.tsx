"use client";

import { useState } from "react";
import { diaLiturgico, solenidadesMoveis } from "@/lib/calendario-liturgico";
import { chaveDe, corLiturgica, dataDe, type ResumoDoDia } from "@/lib/liturgia-diaria";

const SEMANA = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];

export function Calendario({ data, hoje, semana, irPara }: { data: string; hoje: string; semana: Record<string, ResumoDoDia>; irPara: (k: string) => void }) {
  const [mes, setMes] = useState(() => new Date(dataDe(data).getFullYear(), dataDe(data).getMonth(), 1));
  const [ano, m] = [mes.getFullYear(), mes.getMonth()];
  const total = new Date(ano, m + 1, 0).getDate();
  const celulas = [...Array<null>(mes.getDay()).fill(null), ...Array.from({ length: total }, (_, i) => new Date(ano, m, i + 1))];
  const festas = new Map([...solenidadesMoveis(ano).map((f) => [chaveDe(f.data), f.nome] as const), [`${ano}-12-25`, "Natal do Senhor"] as const]);
  const noMes = [...festas].filter(([k]) => k.startsWith(chaveDe(mes).slice(0, 7))).sort();
  return (
    <div className="ld-calendario">
      <div className="ld-calendario__topo">
        <button type="button" className="ld-redondo" aria-label="Mês anterior" onClick={() => setMes(new Date(ano, m - 1, 1))}>
          <i className="fas fa-chevron-left" aria-hidden="true" />
        </button>
        <h2 aria-live="polite">{mes.toLocaleDateString("pt-BR", { month: "long", year: "numeric" })}</h2>
        <button type="button" className="ld-redondo" aria-label="Próximo mês" onClick={() => setMes(new Date(ano, m + 1, 1))}>
          <i className="fas fa-chevron-right" aria-hidden="true" />
        </button>
      </div>
      <div className="ld-mes">
        {SEMANA.map((s) => (
          <span key={s} className="ld-mes__nome" aria-hidden="true">
            {s}
          </span>
        ))}
        {celulas.map((d, i) => {
          if (!d) return <span key={`v${i}`} />;
          const k = chaveDe(d);
          const cor = corLiturgica(semana[k]?.cor || diaLiturgico(d).cor);
          const nome = festas.get(k) ?? semana[k]?.liturgia;
          return (
            <button
              key={k}
              type="button"
              className={[d.getDay() === 0 && "is-domingo", festas.has(k) && "is-festa", k === hoje && "is-hoje"].filter(Boolean).join(" ") || undefined}
              aria-current={k === data ? "date" : undefined}
              aria-label={`${d.toLocaleDateString("pt-BR", { day: "numeric", month: "long" })}${nome ? `, ${nome}` : ""}, cor ${cor.nome.toLowerCase()}`}
              title={nome}
              onClick={() => irPara(k)}
            >
              {d.getDate()}
              <i style={{ background: cor.hex }} aria-hidden="true" />
            </button>
          );
        })}
      </div>
      {noMes.length ? (
        <ul className="ld-mes__festas">
          {noMes.map(([k, nome]) => (
            <li key={k}>
              <b>{dataDe(k).getDate()}</b> {nome}
            </li>
          ))}
        </ul>
      ) : null}
      <p className="ld-legenda">Toque em um dia para abrir as leituras. O ponto indica a cor do tempo litúrgico; nos próximos sete dias, a cor da celebração.</p>
    </div>
  );
}
