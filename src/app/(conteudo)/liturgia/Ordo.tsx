"use client";

import { useEffect, useRef } from "react";
import Link from "@/components/site/LinkInterno";
import { diaLiturgico, diasEntre, solenidadesMoveis } from "@/lib/calendario-liturgico";
import { chaveDe, corLiturgica, dataDe, hinosDaMissa, somarNaChave, type Grau, type InfoDoDia, type ResumoDoDia } from "@/lib/liturgia-diaria";
import { sugerirPrefacio } from "@/lib/liturgia-sugestoes";
import { useHora } from "@/lib/relogio";

const HORAS: [string, string, number, number][] = [
  ["oficio", "Ofício das Leituras", 0, 6],
  ["laudes", "Laudes", 6, 9],
  ["terca", "Terça", 9, 12],
  ["sexta", "Sexta", 12, 15],
  ["noa", "Noa", 15, 18],
  ["vesperas", "Vésperas", 18, 21],
  ["completas", "Completas", 21, 24],
];
const curto = (k: string) => dataDe(k).toLocaleDateString("pt-BR", { weekday: "short" }).replace(".", "");

export function Ordo({ data, hoje, info, cor, grau, liturgia, semana, irPara }: {
  data: string;
  hoje: string;
  info: InfoDoDia;
  cor: { nome: string; hex: string };
  grau: Grau;
  liturgia: string;
  semana: Record<string, ResumoDoDia>;
  irPara: (k: string) => void;
}) {
  const d = dataDe(data);
  const hora = useHora();
  const hinos = hinosDaMissa(info, grau, liturgia, d);
  const prefacio = sugerirPrefacio(info, liturgia, d);
  const corDe = (k: string) => corLiturgica(semana[k]?.cor || diaLiturgico(dataDe(k)).cor);
  const faixa = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const f = faixa.current;
    const a = f?.querySelector<HTMLElement>("[aria-current]");
    if (f && a) f.scrollLeft = a.offsetLeft - f.clientWidth / 2 + a.clientWidth / 2;
  });
  const distancia = (alvo: Date) => {
    const n = diasEntre(dataDe(hoje), alvo);
    return n === 0 ? "hoje" : n > 0 ? `em ${n} ${n === 1 ? "dia" : "dias"}` : `há ${-n} ${n === -1 ? "dia" : "dias"}`;
  };
  const festas = [...solenidadesMoveis(d.getFullYear()), { nome: "Natal do Senhor", data: new Date(d.getFullYear(), 11, 25) }].sort((a, b) => a.data.getTime() - b.data.getTime());

  return (
    <div className="ld-ordo">
      <div className="ld-faixa" ref={faixa} role="group" aria-label="Dias próximos">
        {Array.from({ length: 26 }, (_, i) => somarNaChave(data, i - 10)).map((k) => (
          <button key={k} type="button" aria-current={k === data ? "date" : undefined} aria-label={dataDe(k).toLocaleDateString("pt-BR", { weekday: "long", day: "numeric", month: "long" })} onClick={() => irPara(k)}>
            <small>{curto(k)}</small>
            {dataDe(k).getDate()}
            <i style={{ background: corDe(k).hex }} aria-hidden="true" />
          </button>
        ))}
      </div>

      <div className="ld-quadros">
        <section>
          <h2>O dia litúrgico</h2>
          <dl>
            <div><dt>Celebração</dt><dd>{liturgia || "—"}</dd></div>
            <div><dt>Dia da semana</dt><dd>{d.toLocaleDateString("pt-BR", { weekday: "long" })}</dd></div>
            <div><dt>Grau</dt><dd>{grau}</dd></div>
            <div><dt>Cor</dt><dd className="ld-cor"><i style={{ background: cor.hex }} aria-hidden="true" /> {cor.nome}</dd></div>
          </dl>
        </section>
        <section>
          <h2>Tempo litúrgico</h2>
          <dl>
            <div><dt>Tempo</dt><dd>{info.nomeDoTempo}</dd></div>
            <div><dt>Semana</dt><dd>{info.nomeDaSemana}</dd></div>
            <div><dt>Ciclo dominical</dt><dd>{info.cicloDominical}</dd></div>
            <div><dt>Ciclo ferial</dt><dd>{info.cicloFerial}</dd></div>
          </dl>
          <label className="ld-progresso">
            <span>Caminho percorrido neste tempo: {info.progresso}%</span>
            <progress max={100} value={info.progresso} />
          </label>
        </section>
        <section>
          <h2>Na Missa</h2>
          <dl>
            <div><dt>Glória</dt><dd>{hinos.gloria ? "Sim" : "Não"}</dd></div>
            <div><dt>Credo</dt><dd>{hinos.credo ? "Sim" : "Não"}</dd></div>
            <div><dt>Prefácio</dt><dd>{prefacio.nome}</dd></div>
          </dl>
        </section>
        <section>
          <h2>Liturgia das Horas</h2>
          <dl>
            <div><dt>Saltério</dt><dd>Semana {info.salterio}</dd></div>
          </dl>
          <p className="ld-horas">
            {HORAS.map(([id, nome, de, ate]) => (
              <Link key={id} href={`/liturgia-das-horas?hora=${id}&data=${data}`} aria-current={data === hoje && hora !== null && hora >= de && hora < ate ? "true" : undefined}>
                {nome}
              </Link>
            ))}
          </p>
        </section>
        <section className="ld-quadro--largo">
          <h2>Os próximos sete dias</h2>
          <ul className="ld-semana">
            {Array.from({ length: 7 }, (_, i) => somarNaChave(hoje, i)).map((k) => (
              <li key={k}>
                <button type="button" aria-current={k === data ? "date" : undefined} onClick={() => irPara(k)}>
                  <i style={{ background: corDe(k).hex }} aria-hidden="true" />
                  <b>
                    {curto(k)} {dataDe(k).getDate()}
                  </b>
                  <span>{semana[k]?.liturgia || diaLiturgico(dataDe(k)).rotulo}</span>
                </button>
              </li>
            ))}
          </ul>
        </section>
        <section className="ld-quadro--largo">
          <h2>Festas móveis e Natal de {d.getFullYear()}</h2>
          <ul className="ld-semana ld-semana--duas">
            {festas.map((f) => (
              <li key={f.nome}>
                <button type="button" onClick={() => irPara(chaveDe(f.data))}>
                  <b>{f.data.toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit" })}</b>
                  <span>
                    {f.nome} <small>{distancia(f.data)}</small>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}
