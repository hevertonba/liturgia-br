"use client";

import { createContext, use, useId, useRef, useState, useSyncExternalStore, type KeyboardEvent, type ReactNode } from "react";
import { COROA_DO_DIA, COROAS, DIAS_DA_SEMANA, ORDEM_DAS_COROAS, type Coroa } from "./dados";
import { montarRoteiro, type Etapa, type OpcoesDoRoteiro } from "./roteiro";
import { ControlesDeNarracao, useNarrador, type Bloco } from "@/components/audio/Narrador";

// O script do Blogger mexia no DOM (innerHTML, classList) para mostrar os mistérios do dia,
// trocar as abas e conduzir o guia. Aqui o estado vive num contexto e cada parte da página
// (painel de hoje, calendário semanal, abas e guia) o lê.

const semInscricao = () => () => {};
/** Dia da semana de hoje, só no navegador (no servidor não há "hoje" do leitor). */
const useHoje = () => useSyncExternalStore(semInscricao, () => new Date().getDay(), () => null);

type Estado = {
  hoje: number | null;
  dia: number | null;
  escolherDia: (d: number) => void;
  coroaAberta: Coroa;
  abrirCoroa: (c: Coroa) => void;
  modoOracao: boolean;
  setModoOracao: (v: boolean) => void;
};
const Contexto = createContext<Estado | null>(null);
const useRosario = () => use(Contexto)!;

export function RosarioProvider({ children }: { children: ReactNode }) {
  const hoje = useHoje();
  const [diaEscolhido, setDiaEscolhido] = useState<number | null>(null);
  const [coroaEscolhida, setCoroaEscolhida] = useState<Coroa | null>(null);
  const [modoOracao, setModoOracao] = useState(false);
  const dia = diaEscolhido ?? hoje;
  const coroaAberta = coroaEscolhida ?? (dia === null ? "gozosos" : COROA_DO_DIA[dia]);
  const estado: Estado = {
    hoje,
    dia,
    escolherDia: (d) => {
      setDiaEscolhido(d);
      setCoroaEscolhida(null);
    },
    coroaAberta,
    abrirCoroa: setCoroaEscolhida,
    modoOracao,
    setModoOracao,
  };
  return (
    <Contexto value={estado}>
      <div className={modoOracao ? "rs rs--modo-oracao" : "rs"}>{children}</div>
    </Contexto>
  );
}


/** Quadro "Hoje na oração" com a escolha de outro dia (era setToday()). */
export function MisteriosDoDia() {
  const { hoje, dia, escolherDia } = useRosario();
  const id = useId();
  const coroa = dia === null ? null : COROAS[COROA_DO_DIA[dia]];
  return (
    <aside className="rs-hoje" aria-live="polite">
      <p className="rs-hoje__data">
        {dia === null ? "Hoje na oração" : dia === hoje ? `Hoje · ${DIAS_DA_SEMANA[dia]}` : `Mistérios para ${DIAS_DA_SEMANA[dia].toLowerCase()}`}
      </p>
      <h2>{coroa ? coroa.nome : "Mistérios do dia"}</h2>
      <p>{coroa && dia !== null ? `${coroa.dias}.` : "A coroa de cada dia segue a distribuição semanal tradicional."}</p>
      <label htmlFor={id}>Consultar outro dia</label>
      <select id={id} value={dia ?? ""} onChange={(e) => escolherDia(Number(e.target.value))}>
        {dia === null ? <option value="">Escolha o dia</option> : null}
        {DIAS_DA_SEMANA.map((d, i) => (
          <option key={d} value={i}>
            {d}
          </option>
        ))}
      </select>
    </aside>
  );
}

const DIAS_CURTOS: Record<Coroa, string> = {
  gloriosos: "Domingo e quarta-feira",
  gozosos: "Segunda-feira e sábado",
  dolorosos: "Terça e sexta-feira",
  luminosos: "Quinta-feira",
};

/** Distribuição semanal: cada botão abre a coroa nas abas dos mistérios. */
export function CalendarioSemanal() {
  const { coroaAberta, abrirCoroa } = useRosario();
  return (
    <div className="rs-semana" role="group" aria-label="Distribuição semanal dos mistérios">
      {(["gloriosos", "gozosos", "dolorosos", "luminosos"] as Coroa[]).map((c) => (
        <button
          key={c}
          type="button"
          aria-pressed={coroaAberta === c}
          onClick={() => {
            abrirCoroa(c);
            document.getElementById("misterios")?.scrollIntoView({ behavior: "smooth", block: "start" });
          }}
        >
          <b>{COROAS[c].nome.replace("Mistérios ", "")}</b>
          <span>{DIAS_CURTOS[c]}</span>
        </button>
      ))}
    </div>
  );
}

/** As quatro coroas em abas (era renderGroup()). */
export function CoroasDeMisterios() {
  const { coroaAberta, abrirCoroa } = useRosario();
  const abas = useRef<(HTMLButtonElement | null)[]>([]);
  const coroa = COROAS[coroaAberta];
  function teclado(e: KeyboardEvent, i: number) {
    const n = ORDEM_DAS_COROAS.length;
    const alvo = e.key === "ArrowRight" ? (i + 1) % n : e.key === "ArrowLeft" ? (i + n - 1) % n : e.key === "Home" ? 0 : e.key === "End" ? n - 1 : -1;
    if (alvo < 0) return;
    e.preventDefault();
    abrirCoroa(ORDEM_DAS_COROAS[alvo]);
    abas.current[alvo]?.focus();
  }
  return (
    <>
      <div className="rs-abas" role="tablist" aria-label="Coroas de mistérios">
        {ORDEM_DAS_COROAS.map((c, i) => (
          <button
            key={c}
            ref={(el) => {
              abas.current[i] = el;
            }}
            type="button"
            role="tab"
            id={`aba-${c}`}
            aria-controls="painel-misterios"
            aria-selected={coroaAberta === c}
            tabIndex={coroaAberta === c ? 0 : -1}
            onClick={() => abrirCoroa(c)}
            onKeyDown={(e) => teclado(e, i)}
          >
            {COROAS[c].nome.replace("Mistérios ", "")}
          </button>
        ))}
      </div>
      <p className="rs-destaque" aria-live="polite">
        <strong>{coroa.nome}.</strong> {coroa.dias}. Em cada dezena: um Pai-Nosso, dez Ave-Marias e um Glória; a jaculatória pode ser acrescentada.
      </p>
      <div id="painel-misterios" className="rs-misterios" role="tabpanel" aria-labelledby={`aba-${coroaAberta}`}>
        {coroa.misterios.map((m, i) => (
          <article key={m.titulo} className="rs-misterio">
            <span className="rs-misterio__numero">
              {i + 1}º mistério · {coroa.nome}
            </span>
            <h3>{m.titulo}</h3>
            <span className="rs-misterio__referencia">{m.referencia}</span>
            <p>{m.meditacao}</p>
            <p className="rs-misterio__fruto">
              <b>Fruto para meditar:</b> {m.fruto}
            </p>
          </article>
        ))}
      </div>
    </>
  );
}

/** Guia interativo: escolha do percurso e uma oração por vez, com contador de Ave-Marias. */
export function GuiaRosario() {
  const { dia, modoOracao, setModoOracao } = useRosario();
  const [opcoes, setOpcoes] = useState<Omit<OpcoesDoRoteiro, "coroaDeHoje">>({
    percurso: "hoje",
    coroaEscolhida: "gozosos",
    fatima: true,
    ladainha: false,
    saoMiguel: false,
    intencao: "",
  });
  const [etapas, setEtapas] = useState<Etapa[] | null>(null);
  const [indice, setIndice] = useState(0);
  const [contas, setContas] = useState(0);
  const palco = useRef<HTMLDivElement>(null);
  const ids = useId();
  const narrador = useNarrador();
  // null até o navegador saber o dia (no servidor não há "hoje")
  const coroaDeHoje = dia === null ? null : COROA_DO_DIA[dia];

  const set = <K extends keyof typeof opcoes>(k: K, v: (typeof opcoes)[K]) => setOpcoes((o) => ({ ...o, [k]: v }));
  const rolarAoGuia = () => requestAnimationFrame(() => document.getElementById("guia")?.scrollIntoView({ behavior: "smooth", block: "start" }));

  function iniciar() {
    setEtapas(montarRoteiro({ ...opcoes, coroaDeHoje: coroaDeHoje ?? COROA_DO_DIA[new Date().getDay()] }));
    setIndice(0);
    setContas(0);
    setModoOracao(true);
    rolarAoGuia();
  }
  function sair() {
    narrador.parar();
    setEtapas(null);
    setModoOracao(false);
    rolarAoGuia();
  }
  function ir(n: number) {
    narrador.parar();
    setIndice(n);
    setContas(0);
    requestAnimationFrame(() => palco.current?.focus());
  }

  if (!etapas) {
    return (
      <div className="rs-guia">
        <div className="rs-guia__opcoes">
          <label htmlFor={`${ids}-percurso`}>
            Escolha o percurso
            <select id={`${ids}-percurso`} value={opcoes.percurso} onChange={(e) => set("percurso", e.target.value as OpcoesDoRoteiro["percurso"])}>
              <option value="hoje">Terço do dia{coroaDeHoje ? ` (${COROAS[coroaDeHoje].nome.toLowerCase()})` : ""} · 5 dezenas</option>
              <option value="completo">Rosário completo · 20 dezenas</option>
              <option value="escolher">Terço de outra coroa · 5 dezenas</option>
            </select>
          </label>
          {opcoes.percurso === "escolher" ? (
            <label htmlFor={`${ids}-coroa`}>
              Escolha a coroa
              <select id={`${ids}-coroa`} value={opcoes.coroaEscolhida} onChange={(e) => set("coroaEscolhida", e.target.value as Coroa)}>
                {ORDEM_DAS_COROAS.map((c) => (
                  <option key={c} value={c}>
                    {COROAS[c].nome}
                  </option>
                ))}
              </select>
            </label>
          ) : null}
          <label className="rs-guia__marcar">
            <input type="checkbox" checked={opcoes.fatima} onChange={(e) => set("fatima", e.target.checked)} /> Incluir a jaculatória de Fátima após cada dezena
          </label>
          <label className="rs-guia__marcar">
            <input type="checkbox" checked={opcoes.ladainha} onChange={(e) => set("ladainha", e.target.checked)} /> Incluir a Ladainha completa no encerramento
          </label>
          <label className="rs-guia__marcar">
            <input type="checkbox" checked={opcoes.saoMiguel} onChange={(e) => set("saoMiguel", e.target.checked)} /> Incluir a oração a São Miguel no encerramento
          </label>
          <label htmlFor={`${ids}-intencao`}>
            Minha intenção, se desejar
            <input
              id={`${ids}-intencao`}
              type="text"
              maxLength={180}
              autoComplete="off"
              placeholder="Escreva uma intenção pessoal (opcional)"
              value={opcoes.intencao}
              onChange={(e) => set("intencao", e.target.value)}
            />
          </label>
        </div>
        <div className="rs-guia__acoes">
          <button type="button" className="ed-botao" onClick={iniciar}>
            Iniciar o guia
          </button>
        </div>
        <p className="rs-guia__nota">O guia funciona só neste navegador: a intenção e o progresso não são salvos nem enviados a nenhum servidor.</p>
      </div>
    );
  }

  /** Terço guiado em voz alta: da etapa atual até o fim, avançando sozinho e contando as Ave-Marias. */
  function ouvirGuiado() {
    if (!etapas) return;
    const lista = etapas;
    const blocos: Bloco[] = [];
    const mostrar = (k: number) => () => {
      setIndice(k);
      setContas(0);
    };
    for (let k = indice; k < lista.length; k++) {
      const et = lista[k];
      if (et.tipo === "contas") {
        blocos.push({ texto: "Dez Ave-Marias.", aoComecar: mostrar(k), pausa: 400 });
        for (let c = 1; c <= 10; c++) blocos.push({ texto: et.texto, pausa: 700, aoTerminar: () => setContas(c) });
      } else {
        const comTitulo = et.tipo === "misterio" || et.tipo === "capitulo" || et.tipo === "fim" || et.tipo === "ladainha";
        blocos.push({ texto: comTitulo ? `${et.titulo}. ${et.texto}` : et.texto, aoComecar: mostrar(k), pausa: et.tipo === "misterio" ? 2500 : 900 });
      }
    }
    narrador.falar(blocos);
  }

  const etapa = etapas[indice];
  const ultima = indice === etapas.length - 1;
  const pct = Math.round((indice / Math.max(1, etapas.length - 1)) * 100);
  return (
    <div className="rs-guia rs-guia--ativo">
      <div className="rs-guia__progresso">
        <span>
          Etapa {indice + 1} de {etapas.length}
        </span>
        <span className="rs-guia__trilho" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct} aria-label="Progresso do Rosário">
          <span style={{ width: `${pct}%` }} />
        </span>
        <span>{pct}%</span>
      </div>
      <ControlesDeNarracao narrador={narrador} aoOuvir={ouvirGuiado} rotulo={indice === 0 ? "Ouvir o terço guiado" : "Ouvir a partir daqui"} className="rs-guia__voz" />
      <div ref={palco} className={`rs-guia__palco rs-guia__palco--${etapa.tipo}`} tabIndex={-1} aria-live="polite">
        <span className="rs-guia__rubrica">{etapa.rubrica}</span>
        <h3>{etapa.titulo}</h3>
        <div className="rs-guia__texto">
          {etapa.texto.split("\n\n").map((p, i) => (
            <p key={i}>
              {p.split("\n").map((l, j) => (
                <span key={j}>
                  {j ? <br /> : null}
                  {l}
                </span>
              ))}
            </p>
          ))}
        </div>
        {etapa.tipo === "contas" ? (
          <div className="rs-contas">
            <ol aria-label="Dez Ave-Marias">
              {Array.from({ length: 10 }, (_, i) => (
                <li key={i} className={i < contas ? "is-rezada" : undefined}>
                  <span className="sr-only">{i < contas ? "rezada" : "a rezar"}</span>
                  {i + 1}
                </li>
              ))}
            </ol>
            <button type="button" className="ed-botao" disabled={contas >= 10} onClick={() => setContas((c) => Math.min(10, c + 1))}>
              Marcar Ave-Maria <span>{contas}/10</span>
            </button>
          </div>
        ) : null}
        {etapa.dica ? <p className="rs-guia__dica">{etapa.dica}</p> : null}
        {etapa.tipo === "fim" ? <p className="rs-guia__fim">Que a meditação dos mistérios conduza sempre a Cristo. Amém.</p> : null}
      </div>
      <div className="rs-guia__acoes">
        <button type="button" className="ed-botao ed-botao--secundario" disabled={indice === 0} onClick={() => ir(indice - 1)}>
          ← Voltar
        </button>
        <button type="button" className="ed-botao ed-botao--secundario" onClick={sair}>
          {modoOracao ? "Sair do modo oração" : "Fechar o guia"}
        </button>
        <button type="button" className="ed-botao" disabled={etapa.tipo === "contas" && contas < 10} onClick={() => (ultima ? sair() : ir(indice + 1))}>
          {ultima ? "Concluir" : "Próxima etapa →"}
        </button>
      </div>
    </div>
  );
}
