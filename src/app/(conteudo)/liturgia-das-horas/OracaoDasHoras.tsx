"use client";

import { Fragment, useEffect, useState, useSyncExternalStore, type ReactNode } from "react";

// Texto do dia publicado pelo robô do projeto liturgia-api (GitHub Pages), como no Blogger.
// O original montava o HTML com replace() + innerHTML; aqui o texto vira elementos React.
const FONTE = "https://hevertonba.github.io/liturgia-api/liturgia_hoje.json";

type Dados = { titulo?: string; ultima_atualizacao?: string; horas?: Record<string, string | undefined> };
type Chave = "oficio" | "laudes" | "hora_media" | "vesperas" | "completas";

const HORAS: { chave: Chave; nome: string; quando: string }[] = [
  { chave: "oficio", nome: "Ofício das Leituras", quando: "a qualquer hora do dia" },
  { chave: "laudes", nome: "Laudes", quando: "oração da manhã" },
  { chave: "hora_media", nome: "Hora Média", quando: "Terça, Sexta ou Noa" },
  { chave: "vesperas", nome: "Vésperas", quando: "oração da tarde" },
  { chave: "completas", nome: "Completas", quando: "antes do repouso noturno" },
];
const MEDIAS = [
  { chave: "terca", nome: "Terça" },
  { chave: "sexta", nome: "Sexta" },
  { chave: "nona", nome: "Noa" },
];

/** A Hora que corresponde ao relógio (mesmos horários do original). */
function horaDoRelogio(h: number): Chave {
  if (h >= 6 && h < 9) return "laudes";
  if (h >= 9 && h < 18) return "hora_media";
  if (h >= 18 && h < 21) return "vesperas";
  if (h >= 21 || h < 3) return "completas";
  return "oficio";
}
// Revisa a hora a cada minuto, como o setInterval do original (só enquanto o leitor não escolher outra).
const aCadaMinuto = (avisar: () => void) => {
  const id = setInterval(avisar, 60_000);
  return () => clearInterval(id);
};

type Estado = { tipo: "carregando" } | { tipo: "erro" } | { tipo: "pronto"; dados: Dados };

export function OracaoDasHoras() {
  // Hora do relógio só no navegador (no servidor não há o horário do leitor).
  const hora = useSyncExternalStore(aCadaMinuto, () => new Date().getHours(), () => null);
  const automatica = hora === null ? null : horaDoRelogio(hora);
  const [escolhida, setEscolhida] = useState<Chave | null>(null);
  const [media, setMedia] = useState<string | null>(null);
  const [estado, setEstado] = useState<Estado>({ tipo: "carregando" });

  useEffect(() => {
    const controle = new AbortController();
    fetch(`${FONTE}?v=${Date.now()}`, { signal: controle.signal, cache: "no-store" })
      .then((r) => (r.ok ? (r.json() as Promise<Dados>) : Promise.reject(new Error(String(r.status)))))
      .then((dados) => setEstado({ tipo: "pronto", dados }))
      .catch((e: unknown) => {
        if (!controle.signal.aborted) setEstado({ tipo: "erro" });
        return e;
      });
    return () => controle.abort();
  }, []);

  const ativa = escolhida ?? automatica;
  const horas = estado.tipo === "pronto" ? (estado.dados.horas ?? {}) : {};
  // O robô grava "hora_media" ou as três horas menores separadas (terca, sexta, nona).
  const mediasDisponiveis = MEDIAS.filter((m) => (horas[m.chave] ?? "").length > 20);
  const chaveMedia = media ?? ((hora ?? 9) < 12 ? "terca" : (hora ?? 9) < 15 ? "sexta" : "nona");
  const texto =
    ativa === "hora_media" && !(horas.hora_media && horas.hora_media.length > 20)
      ? (horas[mediasDisponiveis.find((m) => m.chave === chaveMedia)?.chave ?? mediasDisponiveis[0]?.chave ?? ""] ?? "")
      : ativa
        ? (horas[ativa] ?? "")
        : "";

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
      {escolhida && automatica && escolhida !== automatica ? (
        <p className="horas__aviso">
          Pelo horário, agora é a hora de <strong>{HORAS.find((h) => h.chave === automatica)?.nome}</strong>.{" "}
          <button type="button" onClick={() => setEscolhida(null)}>
            Voltar a seguir o relógio
          </button>
        </p>
      ) : null}
      {ativa === "hora_media" && mediasDisponiveis.length > 1 ? (
        <div className="horas__medias" role="group" aria-label="Hora menor">
          {mediasDisponiveis.map((m) => (
            <button key={m.chave} type="button" aria-pressed={chaveMedia === m.chave} onClick={() => setMedia(m.chave)}>
              {m.nome}
            </button>
          ))}
        </div>
      ) : null}

      <div id="hora-texto" className="horas__texto" role="tabpanel" aria-labelledby={ativa ? `hora-${ativa}` : undefined} aria-busy={estado.tipo === "carregando"}>
        {estado.tipo === "carregando" || !ativa ? (
          <p className="horas__estado">Sintonizando com o calendário litúrgico…</p>
        ) : estado.tipo === "erro" ? (
          <div className="horas__estado">
            <p>
              <strong>O texto de hoje ainda não está disponível.</strong>
            </p>
            <p>A oração do dia é publicada automaticamente todas as madrugadas. Tente novamente mais tarde.</p>
          </div>
        ) : texto.length < 20 ? (
          <p className="horas__estado">Conteúdo não disponível para esta hora no momento.</p>
        ) : (
          <>
            {estado.dados.titulo ? <p className="horas__titulo">{estado.dados.titulo}</p> : null}
            <TextoDoOficio texto={texto} />
          </>
        )}
      </div>
    </div>
  );
}

// Marcas do texto bruto: "### Título ###", "[ANTÍFONA]", "V." / "R.", "*" e "†" (pausas).
function inline(linha: string): ReactNode[] {
  return linha.split(/(\[ANTÍFONA\]|(?:^|(?<=\s))[VR]\.(?=\s|$)|\*|†)/u).map((p, i) => {
    if (p === "[ANTÍFONA]")
      return (
        <span key={i} className="horas__rubrica">
          Ant.
        </span>
      );
    if (p === "V." || p === "R.")
      return (
        <span key={i} className="horas__rubrica">
          {p === "V." ? "℣." : "℟."}
        </span>
      );
    if (p === "*" || p === "†")
      return (
        <span key={i} className="horas__pausa" aria-hidden="true">
          {p}
        </span>
      );
    return <Fragment key={i}>{p}</Fragment>;
  });
}

function TextoDoOficio({ texto }: { texto: string }) {
  const blocos = texto.replace(/\r/g, "").split(/\n{2,}/);
  return blocos.map((bloco, i) => {
    const titulo = bloco.trim().match(/^###\s*(.*?)\s*###$/);
    if (titulo)
      return (
        <h2 key={i} className="horas__secao">
          {titulo[1]}
        </h2>
      );
    const linhas = bloco.split("\n");
    const antifona = linhas[0].startsWith("[ANTÍFONA]");
    return (
      <p key={i} className={antifona ? "horas__antifona" : undefined}>
        {linhas.map((l, j) => {
          const t = l.match(/^###\s*(.*?)\s*###$/);
          return (
            <Fragment key={j}>
              {j ? <br /> : null}
              {t ? <strong className="horas__secao-inline">{t[1]}</strong> : inline(l)}
            </Fragment>
          );
        })}
      </p>
    );
  });
}
