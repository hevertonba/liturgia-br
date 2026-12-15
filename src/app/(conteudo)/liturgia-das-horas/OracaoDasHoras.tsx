"use client";

import { useState, useSyncExternalStore } from "react";

// O texto do Ofício (tradução oficial da CNBB) não é copiado para o site: a página escolhe a Hora
// e leva o leitor a ela no liturgiadashoras.online, que tem um endereço próprio para cada Hora.
const SITE = "https://liturgiadashoras.online";

type Chave = "oficio" | "laudes" | "hora_media" | "vesperas" | "completas";
type Media = "terce" | "sext" | "ninth_hour";

const HORAS: { chave: Chave; nome: string; quando: string; sobre: string; partes: string[] }[] = [
  {
    chave: "oficio",
    nome: "Ofício das Leituras",
    quando: "a qualquer hora do dia",
    sobre: "Uma pausa mais longa com a Palavra de Deus e com os escritos dos Padres e dos santos. Pode ser rezado em qualquer momento do dia.",
    partes: ["Introdução e hino", "Três salmos com antífonas", "Leitura bíblica e responsório", "Leitura patrística ou dos santos", "Oração conclusiva"],
  },
  {
    chave: "laudes",
    nome: "Laudes",
    quando: "oração da manhã",
    sobre: "A oração da manhã: consagra a Deus o início do dia e recorda a Ressurreição do Senhor.",
    partes: ["Introdução e hino", "Salmo, cântico do Antigo Testamento e salmo de louvor", "Leitura breve e responsório", "Cântico de Zacarias (Benedictus)", "Preces, Pai-Nosso e oração"],
  },
  {
    chave: "hora_media",
    nome: "Hora Média",
    quando: "Terça, Sexta ou Noa",
    sobre: "Uma breve parada no meio do trabalho. Reza-se uma das três: Terça (manhã), Sexta (meio-dia) ou Noa (tarde).",
    partes: ["Introdução e hino", "Três salmos com antífonas", "Leitura breve e versículo", "Oração"],
  },
  {
    chave: "vesperas",
    nome: "Vésperas",
    quando: "oração da tarde",
    sobre: "A oração do entardecer: ação de graças pelo dia que passou, com o Cântico de Maria.",
    partes: ["Introdução e hino", "Dois salmos e um cântico do Novo Testamento", "Leitura breve e responsório", "Cântico de Maria (Magnificat)", "Preces, Pai-Nosso e oração"],
  },
  {
    chave: "completas",
    nome: "Completas",
    quando: "antes do repouso noturno",
    sobre: "A última oração do dia, antes de dormir: exame de consciência, entrega confiante a Deus e saudação a Nossa Senhora.",
    partes: ["Introdução e exame de consciência", "Hino e salmodia", "Leitura breve e responsório", "Cântico de Simeão (Nunc dimittis)", "Oração e antífona a Nossa Senhora"],
  },
];
const MEDIAS: { chave: Media; nome: string; quando: string }[] = [
  { chave: "terce", nome: "Terça", quando: "meio da manhã" },
  { chave: "sext", nome: "Sexta", quando: "meio-dia" },
  { chave: "ninth_hour", nome: "Noa", quando: "meio da tarde" },
];
const NO_SITE: Record<Exclude<Chave, "hora_media">, string> = {
  oficio: "office_of_readings",
  laudes: "lauds",
  vesperas: "vespers",
  completas: "compline",
};

/** A Hora que corresponde ao relógio (mesmos horários do original). */
function horaDoRelogio(h: number): Chave {
  if (h >= 6 && h < 9) return "laudes";
  if (h >= 9 && h < 18) return "hora_media";
  if (h >= 18 && h < 21) return "vesperas";
  if (h >= 21 || h < 3) return "completas";
  return "oficio";
}
const mediaDoRelogio = (h: number): Media => (h < 12 ? "terce" : h < 15 ? "sext" : "ninth_hour");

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

  const ativa = escolhida ?? automatica;
  const info = HORAS.find((h) => h.chave === ativa);
  const chaveMedia = media ?? (hora === null ? "terce" : mediaDoRelogio(hora));
  const dia = data ?? hoje;
  const idNoSite = ativa === "hora_media" ? chaveMedia : ativa ? NO_SITE[ativa] : null;
  const link = dia && idNoSite ? `${SITE}/oracao/${dia}/${idNoSite}` : null;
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
      {escolhida && automatica && escolhida !== automatica ? (
        <p className="horas__aviso">
          Pelo horário, agora é a hora de <strong>{HORAS.find((h) => h.chave === automatica)?.nome}</strong>.{" "}
          <button type="button" onClick={() => setEscolhida(null)}>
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
            <ol className="horas__partes" aria-label="Como esta Hora se reza">
              {info.partes.map((p) => (
                <li key={p}>{p}</li>
              ))}
            </ol>
            {link ? (
              <a className="horas__rezar" href={link} target="_blank" rel="noopener">
                Rezar {nomeDaHora === "Laudes" || nomeDaHora === "Vésperas" || nomeDaHora === "Completas" ? "as" : nomeDaHora === "Ofício das Leituras" ? "o" : "a"} {nomeDaHora} agora
                <span aria-hidden="true"> ↗</span>
              </a>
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
            <p className="horas__fonte">
              O texto completo do Ofício, na tradução oficial da CNBB, abre no{" "}
              <a href={SITE} target="_blank" rel="noopener">
                liturgiadashoras.online
              </a>
              , já no dia e na Hora escolhidos.
            </p>
          </>
        )}
      </section>
    </div>
  );
}
