"use client";

import { Fragment, useEffect, useState, useSyncExternalStore, type ReactNode } from "react";
import type { OficioDoDia, SecaoDoOficio } from "@/lib/liturgia-das-horas";

const SALMOS_INVITATORIO = [
  { salmo: "94", nome: "Salmo 94(95)" },
  { salmo: "23", nome: "Salmo 23(24)" },
  { salmo: "66", nome: "Salmo 66(67)" },
  { salmo: "99", nome: "Salmo 99(100)" },
];

// Link direto para uma Hora: /liturgia-das-horas?hora=laudes&data=2026-12-15 (cartões da página inicial).
const nada = () => () => {};
const buscaDaUrl = () => location.search;
function lerUrl(busca: string): { chave: Chave | null; media: Media | null; data: string | null } {
  const q = new URLSearchParams(busca);
  const h = q.get("hora") ?? "";
  const d = q.get("data") ?? "";
  const data = /^\d{4}-\d{2}-\d{2}$/.test(d) ? d : null;
  if (h === "terca" || h === "sexta" || h === "noa") return { chave: "hora_media", media: h, data };
  if (h === "oficio" || h === "laudes" || h === "vesperas" || h === "completas") return { chave: h, media: null, data };
  return { chave: null, media: null, data };
}

// Texto do Ofício Divino (tradução oficial da CNBB), servido por /api/liturgia-das-horas.

type Chave = "oficio" | "laudes" | "hora_media" | "vesperas" | "completas";
type Media = "terca" | "sexta" | "noa";

const HORAS: { chave: Chave; nome: string; quando: string; sobre: string; }[] = [
  {
    chave: "oficio",
    nome: "Ofício das Leituras",
    quando: "a qualquer hora do dia",
    sobre: "Uma pausa mais longa com a Palavra de Deus e com os escritos dos Padres e dos santos. Pode ser rezado em qualquer momento do dia.",
  },
  {
    chave: "laudes",
    nome: "Laudes",
    quando: "oração da manhã",
    sobre: "A oração da manhã: consagra a Deus o início do dia e recorda a Ressurreição do Senhor.",
  },
  {
    chave: "hora_media",
    nome: "Hora Média",
    quando: "Terça, Sexta ou Noa",
    sobre: "Uma breve parada no meio do trabalho. Reza-se uma das três: Terça (manhã), Sexta (meio-dia) ou Noa (tarde).",
  },
  {
    chave: "vesperas",
    nome: "Vésperas",
    quando: "oração da tarde",
    sobre: "A oração do entardecer: ação de graças pelo dia que passou, com o Cântico de Maria.",
  },
  {
    chave: "completas",
    nome: "Completas",
    quando: "antes do repouso noturno",
    sobre: "A última oração do dia, antes de dormir: exame de consciência, entrega confiante a Deus e saudação a Nossa Senhora.",
  },
];
const MEDIAS: { chave: Media; nome: string; quando: string }[] = [
  { chave: "terca", nome: "Terça", quando: "meio da manhã" },
  { chave: "sexta", nome: "Sexta", quando: "meio-dia" },
  { chave: "noa", nome: "Noa", quando: "meio da tarde" },
];

/** A Hora que corresponde ao relógio (mesmos horários do original). */
function horaDoRelogio(h: number): Chave {
  if (h >= 6 && h < 9) return "laudes";
  if (h >= 9 && h < 18) return "hora_media";
  if (h >= 18 && h < 21) return "vesperas";
  if (h >= 21 || h < 3) return "completas";
  return "oficio";
}
const mediaDoRelogio = (h: number): Media => (h < 12 ? "terca" : h < 15 ? "sexta" : "noa");

// Revisa a hora a cada minuto (só enquanto o leitor não escolher outra).
const aCadaMinuto = (avisar: () => void) => {
  const id = setInterval(avisar, 60_000);
  return () => clearInterval(id);
};
const agora = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}T${d.getHours()}`;
};

function formatarData(iso: string) {
  return new Date(`${iso}T12:00:00`).toLocaleDateString("pt-BR", { weekday: "long", day: "numeric", month: "long" });
}

export function OracaoDasHoras() {
  // Data e hora do relógio só no navegador (no servidor não há o horário do leitor).
  const relogio = useSyncExternalStore(aCadaMinuto, agora, () => null);
  const hoje = relogio?.slice(0, 10) ?? null;
  const hora = relogio ? Number(relogio.slice(11)) : null;
  const automatica = hora === null ? null : horaDoRelogio(hora);

  const [escolhida, setEscolhida] = useState<Chave | null>(null);
  const [media, setMedia] = useState<Media | null>(null);
  const [data, setData] = useState<string | null>(null);
  const [invitatorio, setInvitatorio] = useState<string | null>(null);
  const [semUrl, setSemUrl] = useState(false);
  const busca = useSyncExternalStore(nada, buscaDaUrl, () => "");
  const url = semUrl ? { chave: null, media: null, data: null } : lerUrl(busca);

  const escolhidaOuUrl = escolhida ?? url.chave;
  const ativa = escolhidaOuUrl ?? automatica;
  const info = HORAS.find((h) => h.chave === ativa);
  const chaveMedia = media ?? url.media ?? (hora === null ? "terca" : mediaDoRelogio(hora));
  const dia = data ?? url.data ?? hoje;
  const podeInvitatorio = ativa === "oficio" || ativa === "laudes";
  const chaveDaApi = ativa === "hora_media" ? chaveMedia : ativa;
  const pedido = dia && chaveDaApi ? `${dia}|${chaveDaApi}|${podeInvitatorio && invitatorio ? invitatorio : ""}` : null;
  const [resposta, setResposta] = useState<{ pedido: string; oficio: OficioDoDia | null } | null>(null);

  useEffect(() => {
    if (!pedido) return;
    const [d, h, inv] = pedido.split("|");
    const controle = new AbortController();
    fetch(`/api/liturgia-das-horas?data=${d}&hora=${h}${inv ? `&invitatorio=${inv}` : ""}`, { signal: controle.signal })
      .then((r) => (r.ok ? (r.json() as Promise<OficioDoDia>) : Promise.reject(new Error(String(r.status)))))
      .then((oficio) => setResposta({ pedido, oficio }))
      .catch(() => {
        if (!controle.signal.aborted) setResposta({ pedido, oficio: null });
      });
    return () => controle.abort();
  }, [pedido]);
  const atual = resposta && resposta.pedido === pedido ? resposta : null;
  const oficio = atual?.oficio;
  const nomeDaHora = ativa === "hora_media" ? MEDIAS.find((m) => m.chave === chaveMedia)?.nome : info?.nome;

  return (
    <div className="horas">
      <div className="horas__menu" role="tablist" aria-label="Horas do Ofício Divino">
        {HORAS.map((h) => (
          <button
            key={h.chave}
            type="button"
            role="tab"
            id={`hora-${h.chave}`}
            aria-controls="hora-texto"
            aria-selected={ativa === h.chave}
            onClick={() => setEscolhida(h.chave)}
          >
            <b>{h.nome}</b>
            <span>{h.quando}</span>
          </button>
        ))}
      </div>
      {escolhidaOuUrl && automatica && escolhidaOuUrl !== automatica ? (
        <p className="horas__aviso">
          Pelo horário, agora é a hora de <strong>{HORAS.find((h) => h.chave === automatica)?.nome}</strong>.{" "}
          <button
            type="button"
            onClick={() => {
              setEscolhida(null);
              setMedia(null);
              setSemUrl(true);
            }}
          >
            Voltar a seguir o relógio
          </button>
        </p>
      ) : null}
      {ativa === "hora_media" ? (
        <div className="horas__medias" role="group" aria-label="Hora menor">
          {MEDIAS.map((m) => (
            <button key={m.chave} type="button" aria-pressed={chaveMedia === m.chave} onClick={() => setMedia(m.chave)}>
              {m.nome} <small>{m.quando}</small>
            </button>
          ))}
        </div>
      ) : null}

      <section id="hora-texto" className="horas__texto" role="tabpanel" aria-labelledby={ativa ? `hora-${ativa}` : undefined} aria-busy={!info}>
        {!info || !dia ? (
          <p className="horas__estado">Sintonizando com o relógio…</p>
        ) : (
          <>
            <p className="horas__titulo">{formatarData(dia)}</p>
            <h2 className="horas__nome">{nomeDaHora}</h2>
            <p className="horas__sobre">{info.sobre}</p>
            {podeInvitatorio ? (
              <div className="horas__invitatorio">
                <p>Se esta for a primeira Hora rezada no dia, você pode começar pelo Invitatório.</p>
                <div className="horas__invitatorio-escolha">
                  <button type="button" aria-pressed={!!invitatorio} onClick={() => setInvitatorio(invitatorio ? null : "94")}>
                    {invitatorio ? "✓ Começando pelo Invitatório" : "Rezar com Invitatório"}
                  </button>
                  {invitatorio ? (
                    <label>
                      Salmo
                      <select value={invitatorio} onChange={(e) => setInvitatorio(e.target.value)}>
                        {SALMOS_INVITATORIO.map((x) => (
                          <option key={x.salmo} value={x.salmo}>
                            {x.nome}
                          </option>
                        ))}
                      </select>
                    </label>
                  ) : null}
                </div>
              </div>
            ) : null}
            <div className="horas__data">
              <label>
                Outro dia
                <input type="date" value={dia} onChange={(e) => e.target.value && setData(e.target.value)} />
              </label>
              {data && data !== hoje ? (
                <button type="button" onClick={() => setData(null)}>
                  Voltar para hoje
                </button>
              ) : null}
            </div>
            {!atual ? (
              <p className="horas__estado">Abrindo o Ofício…</p>
            ) : !oficio ? (
              <p className="horas__estado">
                <strong>O texto não pôde ser carregado agora.</strong> Verifique a conexão e tente de novo em instantes.
              </p>
            ) : !oficio.ok ? (
              <p className="horas__estado">{oficio.motivo}</p>
            ) : (
              <>
                <DiaDoOficio dia={oficio.dia} />
                {oficio.secoes.map((sec, i) => (
                  <SecaoDoTexto key={`${sec.parte}-${i}`} secao={sec} />
                ))}
                <p className="horas__fonte">Textos litúrgicos: tradução oficial da CNBB (Conferência Nacional dos Bispos do Brasil).</p>
              </>
            )}
          </>
        )}
      </section>
    </div>
  );
}

function DiaDoOficio({ dia }: { dia: Extract<OficioDoDia, { ok: true }>["dia"] }) {
  const partes = [dia.celebracao, dia.tempo && dia.semana && !dia.celebracao ? `${dia.semana} ${dia.tempo.startsWith("Tempo d") ? dia.tempo.replace(/^Tempo /, "") : `do ${dia.tempo}`}` : dia.tempo, dia.salterio].filter(Boolean);
  return partes.length ? <p className="horas__dia">{partes.join(" · ")}</p> : null;
}

// Marcas do breviário: V. e R. (versículo e resposta), * e † (pausas), números de versículo ("–2", "=12").
function marcar(linha: string): ReactNode[] {
  const nos: ReactNode[] = [];
  let resto = linha;
  const inicio = /^([–=-])(\d+(?:,\d+)?)\s+/.exec(resto);
  if (inicio) {
    nos.push(<sup key="n" className="horas__vers">{inicio[2]}</sup>);
    resto = resto.slice(inicio[0].length);
  } else if (/^– /.test(resto)) {
    nos.push(<span key="t" className="horas__pausa">– </span>);
    resto = resto.slice(2);
  }
  const papel = /^(V\.|R\.)\s*/.exec(resto);
  if (papel) {
    nos.push(<b key="p" className="horas__rubrica">{papel[1]} </b>);
    resto = resto.slice(papel[0].length);
  }
  resto.split(/([*†]|\(R\.\)|\bR\.$)/).forEach((pedaco, i) => {
    if (!pedaco) return;
    nos.push(/^([*†]|\(R\.\)|R\.)$/.test(pedaco) ? <span key={i} className="horas__pausa">{pedaco}</span> : <Fragment key={i}>{pedaco}</Fragment>);
  });
  return nos;
}

function Linhas({ texto }: { texto: string }) {
  return (
    <>
      {texto.split(/\n\s*\n/).map((bloco, b) => (
        <p key={b} className={/^\(.*\)$/.test(bloco.trim()) ? "horas__nota" : undefined}>
          {bloco.split("\n").map((linha, i) => (
            <Fragment key={i}>
              {i ? <br /> : null}
              {marcar(linha)}
            </Fragment>
          ))}
        </p>
      ))}
    </>
  );
}

function Antifona({ texto }: { texto: string }) {
  return (
    <p className="horas__antifona">
      <b className="horas__rubrica">Ant. </b>
      {texto}
    </p>
  );
}

function SecaoDoTexto({ secao }: { secao: SecaoDoOficio }) {
  const salmo = secao.parte.startsWith("psalmody") || secao.parte === "gospel_canticle" || secao.parte === "invitatory_psalm";
  return (
    <section className="horas__parte" data-parte={secao.parte}>
      {secao.titulo || secao.referencia ? (
        <h3 className="horas__secao">
          {secao.parte === "gospel_canticle" ? `Cântico evangélico · ${secao.referencia}` : salmo && secao.referencia ? secao.referencia : secao.titulo}
          {!salmo && secao.referencia ? <span className="horas__ref"> · {secao.referencia}</span> : null}
        </h3>
      ) : null}
      {salmo && secao.titulo ? <p className="horas__salmo-titulo">{secao.titulo}</p> : null}
      {secao.subtitulo ? <p className="horas__subtitulo">{secao.subtitulo}</p> : null}
      {secao.antifona ? <Antifona texto={secao.antifona} /> : null}
      {secao.texto ? <Linhas texto={secao.texto} /> : null}
      {secao.opcoes ? (
        <div className="horas__opcoes">
          {secao.opcoes.map((o, i) => (
            <details key={o.nome} open={i === 0}>
              <summary>{o.nome}</summary>
              <Linhas texto={o.texto} />
            </details>
          ))}
        </div>
      ) : null}
      {secao.antifona || secao.antifonaFinal ? <Antifona texto={secao.antifonaFinal || secao.antifona} /> : null}
    </section>
  );
}
