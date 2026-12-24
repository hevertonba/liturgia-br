"use client";

import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { ControlesDeNarracao, useNarrador, type Bloco } from "@/components/audio/Narrador";
import { GrupoAbas, ListaAbas, PainelAba, type Aba } from "@/components/editorial/Abas";
import { Compartilhar } from "@/components/editorial/Compartilhar";
import { diaLiturgico } from "@/lib/calendario-liturgico";
import {
  buscarAclamacaoDaCNBB, buscarCelebracoes, buscarSemana, celebracaoPadrao, chaveValida, contarPalavras, corLiturgica, dataDe,
  grauDaCelebracao, infoDoDia, somarNaChave, type Celebracao, type Opcao, type ResumoDoDia,
} from "@/lib/liturgia-diaria";
import { useCorDoDia } from "@/lib/cor-do-dia";
import { useDepoisDasVesperas, useHoje } from "@/lib/relogio";
import { Calendario } from "./Calendario";
import { Eucaristica } from "./Eucaristica";
import { blocosDaLeitura, Leituras, Missal } from "./Leituras";
import { Ordo } from "./Ordo";
import { TamanhoDaLetra } from "./TamanhoDaLetra";

// Liturgia Diária. Substitui o HTML injetado e o script global (public/liturgia.js) da versão
// anterior: mesmas abas, seletor de celebração, calendário e endereços (?data= e ?celebracao=).

const ABAS: Aba[] = [
  { id: "leituras", rotulo: "Leituras", icone: "fas fa-book-open" },
  { id: "missal", rotulo: "Missal", icone: "fas fa-scroll" },
  { id: "eucaristica", rotulo: "Eucarística", icone: "fas fa-bread-slice" },
  { id: "ordo", rotulo: "Ordo", icone: "fas fa-calendar-check" },
  { id: "calendario", rotulo: "Calendário", icone: "fas fa-calendar-alt" },
];
const IDS = ABAS.map((a) => a.id);
const nada = () => () => {};
const lerBusca = () => location.search;

type Dia = Celebracao[] | "erro";

export function LiturgiaDiaria() {
  const hoje = useHoje();
  const depoisDas18 = useDepoisDasVesperas();
  const parametros = new URLSearchParams(useSyncExternalStore(nada, lerBusca, () => ""));
  const dataDaUrl = chaveValida(parametros.get("data"));

  const [escolhida, setEscolhida] = useState<string | null>(null);
  const data = escolhida ?? (hoje && dataDaUrl) ?? hoje;
  const [missa, setMissa] = useState<{ data: string; id: string } | null>(null);
  const [dias, setDias] = useState<Record<string, Dia>>({});
  const [semana, setSemana] = useState<Record<string, ResumoDoDia>>({});
  const [aclamacoes, setAclamacoes] = useState<Record<string, Opcao>>({});

  /* ---------- busca ---------- */
  const pedidos = useRef(new Set<string>());
  useEffect(() => {
    if (!data || dias[data] || pedidos.current.has(data)) return;
    pedidos.current.add(data);
    buscarCelebracoes(data)
      .then((lista) => setDias((d) => ({ ...d, [data]: lista })))
      .catch(() => setDias((d) => ({ ...d, [data]: "erro" })))
      .finally(() => pedidos.current.delete(data));
  }, [data, dias]);
  useEffect(() => {
    if (!hoje) return;
    const c = new AbortController();
    buscarSemana(c.signal).then(setSemana, () => {}); // sem ela, valem as cores calculadas
    return () => c.abort();
  }, [hoje]);

  const dia = data ? dias[data] : undefined;
  const lista = Array.isArray(dia) ? dia : null;
  const idDaMissa = missa?.data === data ? missa?.id : data === dataDaUrl ? parametros.get("celebracao") : null;
  const celebracao = lista && data && hoje ? (lista.find((c) => c.id === idDaMissa) ?? celebracaoPadrao(lista, data, hoje, depoisDas18)) : null;

  // A API às vezes não traz a aclamação: nesse caso, consulta a publicada pela CNBB.
  const faltaAclamacao = !!(data && celebracao?.principal && !/-12-2[45]$/.test(data) && !/vig[ií]lia pascal/i.test(celebracao.liturgia) && !celebracao.leituras.some((l) => l.tipo === "aclamacao"));
  useEffect(() => {
    if (!faltaAclamacao || !data) return;
    const c = new AbortController();
    buscarAclamacaoDaCNBB(data, c.signal).then((a) => a && setAclamacoes((x) => ({ ...x, [data]: a })), () => {});
    return () => c.abort();
  }, [faltaAclamacao, data]);
  const leituras = useMemo(() => {
    const l = celebracao?.leituras ?? [];
    const extra = faltaAclamacao && data ? aclamacoes[data] : undefined;
    const i = l.findIndex((x) => x.tipo === "evangelho");
    if (!extra || i < 0) return l;
    return [...l.slice(0, i), { ordem: 0, tipo: "aclamacao", rotulo: "Aclamação ao Evangelho", opcoes: [extra] }, ...l.slice(i)];
  }, [celebracao, faltaAclamacao, aclamacoes, data]);

  /* ---------- dados do dia ---------- */
  const info = useMemo(() => (data ? infoDoDia(dataDe(data)) : null), [data]);
  const cor = data ? corLiturgica(celebracao?.cor || diaLiturgico(dataDe(data)).cor) : null;
  const grau = data && celebracao ? grauDaCelebracao(celebracao.liturgia, dataDe(data)) : null;

  useCorDoDia(cor?.nome);

  /* ---------- voz ---------- */
  const narrador = useNarrador();
  const [ouvindo, setOuvindo] = useState<string | null>(null);
  const falando = narrador.estado !== "parado" ? ouvindo : null;
  function ouvir(chave: string, blocos: Bloco[]) {
    if (falando === chave) return narrador.parar();
    setOuvindo(chave);
    narrador.falar(blocos);
  }
  const minutos = Math.max(1, Math.round(leituras.reduce((n, l) => n + contarPalavras(l.opcoes[0]?.texto ?? ""), 0) / 190));

  /* ---------- navegação ---------- */
  function endereco(k: string, id: string | null) {
    const u = new URL(location.href);
    u.searchParams.set("data", k);
    if (id) u.searchParams.set("celebracao", id);
    else u.searchParams.delete("celebracao");
    return u;
  }
  function irPara(k: string, abrirLeituras = false) {
    narrador.parar();
    setEscolhida(k);
    setMissa(null);
    history.replaceState(null, "", endereco(k, null));
    if (abrirLeituras) location.hash = "leituras";
  }
  function escolherMissa(id: string) {
    if (!data) return;
    narrador.parar();
    setEscolhida(data);
    setMissa({ data, id });
    history.replaceState(null, "", endereco(data, id));
  }

  // Setas ← → mudam o dia, menos dentro de campos, menus e abas (que também usam as setas).
  const aoTeclar = useRef<(e: KeyboardEvent) => void>(() => {});
  useEffect(() => {
    aoTeclar.current = (e) => {
      if (!data || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
      if ((e.target as Element | null)?.closest?.("input, select, textarea, [role=tablist], dialog")) return;
      if (e.key === "ArrowLeft") irPara(somarNaChave(data, -1));
      if (e.key === "ArrowRight") irPara(somarNaChave(data, 1));
    };
  });
  useEffect(() => {
    const f = (e: KeyboardEvent) => aoTeclar.current(e);
    document.addEventListener("keydown", f);
    return () => document.removeEventListener("keydown", f);
  }, []);

  const porExtenso = data ? dataDe(data).toLocaleDateString("pt-BR", { weekday: "long", day: "numeric", month: "long", year: "numeric" }) : "";
  const estado =
    dia === "erro" && data ? (
      <div className="ld-estado" role="alert">
        <p>Não foi possível carregar os textos desta data. Verifique sua conexão.</p>
        <button
          type="button"
          className="ed-botao"
          onClick={() =>
            setDias((d) => {
              const r = { ...d };
              delete r[data];
              return r;
            })
          }
        >
          Tentar de novo
        </button>
      </div>
    ) : !celebracao ? (
      <p className="ld-estado" role="status">
        <i className="fas fa-circle-notch fa-spin" aria-hidden="true" /> Abrindo a liturgia do dia…
      </p>
    ) : null;

  return (
    <>
      <header className="ld-topo">
        <div className="ld-dia">
          <p className="ed-sobretitulo">{info ? `${info.nomeDoTempo} · ${info.nomeDaSemana}` : "Palavra de Deus para cada dia"}</p>
          <h1>Liturgia Diária</h1>
          <p className="ld-data">{porExtenso || "\u00a0"}</p>
          <div className="ld-datas">
            <button type="button" className="ld-redondo" aria-label="Dia anterior" title="Dia anterior" disabled={!data} onClick={() => data && irPara(somarNaChave(data, -1))}>
              <i className="fas fa-chevron-left" aria-hidden="true" />
            </button>
            <input type="date" aria-label="Escolher data" value={data ?? ""} onChange={(e) => chaveValida(e.target.value) && irPara(e.target.value)} />
            <button type="button" className="ld-redondo" aria-label="Próximo dia" title="Próximo dia" disabled={!data} onClick={() => data && irPara(somarNaChave(data, 1))}>
              <i className="fas fa-chevron-right" aria-hidden="true" />
            </button>
            {hoje && data !== hoje ? (
              <button type="button" className="ld-pilula" onClick={() => irPara(hoje)}>
                Hoje
              </button>
            ) : null}
          </div>
        </div>

        <div className="ld-celebracao" aria-live="polite">
          <p className="ld-marcas">
            {grau ? <span className="ld-grau">{grau}</span> : null}
            {cor ? (
              <span className="ld-cor">
                <i style={{ background: cor.hex }} aria-hidden="true" /> {cor.nome}
              </span>
            ) : null}
          </p>
          <h2>{celebracao?.liturgia ?? (dia === "erro" ? "Celebração indisponível" : "Consultando a celebração…")}</h2>
          {lista && lista.length > 1 && celebracao ? (
            <label className="ld-missas">
              <span>Este dia tem {lista.length} celebrações:</span>
              <select value={celebracao.id} onChange={(e) => escolherMissa(e.target.value)}>
                {lista.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.liturgia}
                  </option>
                ))}
              </select>
            </label>
          ) : null}
          <div className="ld-acoes">
            {data ? (
              <Compartilhar
                className="ld-pilula"
                titulo={`Liturgia Diária — ${celebracao?.liturgia ?? porExtenso}`}
                texto={porExtenso}
                url={`https://liturgiabr.vercel.app/liturgia?data=${data}${lista && lista.length > 1 && celebracao ? `&celebracao=${encodeURIComponent(celebracao.id)}` : ""}`}
              />
            ) : null}
            <button type="button" className="ld-pilula" onClick={() => print()}>
              Imprimir
            </button>
          </div>
        </div>
      </header>

      <GrupoAbas inicial="leituras" ids={IDS}>
        <ListaAbas abas={ABAS} rotulo="Partes da liturgia do dia" />

        <PainelAba id="leituras" className="ld-leitura">
          {estado ?? (
            <>
              <div className="ld-ferramentas">
                <ControlesDeNarracao narrador={narrador} rotulo="Ouvir as leituras" aoOuvir={() => ouvir("tudo", leituras.flatMap((l) => blocosDaLeitura(l, l.opcoes[0])))} />
                <span className="ld-tempo">≈ {minutos} min de leitura</span>
                <TamanhoDaLetra />
              </div>
              <Leituras leituras={leituras} falando={falando} ouvir={narrador.disponivel ? ouvir : undefined} />
            </>
          )}
        </PainelAba>

        <PainelAba id="missal" className="ld-leitura">
          {estado ?? (
            <>
              <div className="ld-ferramentas">
                <TamanhoDaLetra />
              </div>
              <Missal celebracao={celebracao!} falando={falando} ouvir={narrador.disponivel ? ouvir : undefined} />
            </>
          )}
        </PainelAba>

        <PainelAba id="eucaristica">
          {data && info && celebracao && grau ? <Eucaristica data={dataDe(data)} info={info} liturgia={celebracao.liturgia} grau={grau} cor={cor!.nome} /> : estado}
        </PainelAba>

        <PainelAba id="ordo">
          {data && hoje && info ? (
            <Ordo data={data} hoje={hoje} info={info} cor={cor!} grau={grau ?? "Féria"} liturgia={celebracao?.liturgia ?? ""} semana={semana} irPara={irPara} />
          ) : (
            estado
          )}
        </PainelAba>

        <PainelAba id="calendario">{data && hoje ? <Calendario key={data.slice(0, 7)} data={data} hoje={hoje} semana={semana} irPara={(k) => irPara(k, true)} /> : estado}</PainelAba>
      </GrupoAbas>

      <p className="ld-fonte">
        Textos: tradução litúrgica da CNBB. Confira também a{" "}
        <a href="https://www.cnbb.org.br/liturgia-diaria/" target="_blank" rel="noopener noreferrer">
          fonte oficial da CNBB
        </a>
        .
      </p>
    </>
  );
}
