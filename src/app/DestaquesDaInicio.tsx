"use client";

import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { useArmazenado } from "@/lib/armazenamento";
import { calendarioDeNovenas, novenaPorId } from "@/lib/novenas";
import { indulgenciasDeHoje, proximasIndulgencias } from "@/lib/indulgencias";
import { CHAVE_NOVENAS, VAZIO, diaDaMinhaNovena, hojeIso, type MinhasNovenas } from "./(conteudo)/novenas/progresso";

// Destaques da página inicial: novena em andamento (da Igreja ou do leitor) e o próximo encontro
// da Comunidade. Só aparece quando há algo para mostrar.

type Encontro = { id: string; titulo: string; canal: string | null; canalNome: string | null; proximo: number; agora: boolean };
const nada = () => () => {};
const dataCurta = (d: Date) => d.toLocaleDateString("pt-BR", { day: "numeric", month: "long" });
const quando = (ms: number) =>
  new Intl.DateTimeFormat("pt-BR", { timeZone: "America/Sao_Paulo", weekday: "long", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })
    .format(ms)
    .replace(/(\d\d):00/, "$1h")
    .replace(/(\d\d):(\d\d)/, "$1h$2");

type Cartao = { chave: string; icone: string; rotulo: string; titulo: string; texto: string; href: string; acao: string; vivo?: boolean };

export function DestaquesDaInicio() {
  const hoje = useSyncExternalStore(nada, hojeIso, () => null);
  const [minhas] = useArmazenado<MinhasNovenas>(CHAVE_NOVENAS, VAZIO);
  const [encontro, setEncontro] = useState<Encontro | null>(null);

  useEffect(() => {
    let vivo = true;
    fetch("/api/comunidade/agenda")
      .then((r) => (r.ok ? r.json() : { eventos: [] }))
      .then((j: { eventos?: Encontro[] }) => vivo && setEncontro(j.eventos?.find((e) => e.agora || e.proximo - Date.now() < 7 * 86_400_000) ?? null))
      .catch(() => {});
    return () => {
      vivo = false;
    };
  }, []);

  const cartoes = useMemo(() => {
    if (!hoje) return [];
    const lista: Cartao[] = [];
    const agora = new Date(`${hoje}T12:00`);
    // A novena pessoal em andamento vem primeiro.
    const minha = Object.entries(minhas)
      .map(([id, m]) => ({ n: novenaPorId(id), m, dia: diaDaMinhaNovena(m, hoje) }))
      .find((x) => x.n && x.m.feitos.length < 9 && x.dia <= 9);
    if (minha?.n)
      lista.push({
        chave: "minha",
        icone: "fa-hands-praying",
        rotulo: "Sua novena",
        titulo: minha.n.nome,
        texto: `Hoje é o ${minha.dia}º dia · ${minha.m.feitos.length} de 9 rezados.`,
        href: `/novenas/${minha.n.id}?dia=${minha.dia}`,
        acao: `Rezar o ${minha.dia}º dia`,
      });
    const calendario = calendarioDeNovenas(agora);
    const emCurso = calendario.find((c) => c.diaAtual !== null && c.novena.id !== minha?.n?.id);
    const proxima = calendario.find((c) => c.diaAtual === null && c.faltam <= 14);
    if (emCurso)
      lista.push({
        chave: "novena",
        icone: "fa-dove",
        rotulo: "Novena em andamento",
        titulo: emCurso.novena.nome,
        texto: `A Igreja reza hoje o ${emCurso.diaAtual}º dia, preparando ${emCurso.novena.festa.replace(/ \(.*\)$/, "")}.`,
        href: `/novenas/${emCurso.novena.id}?dia=${emCurso.diaAtual}`,
        acao: "Rezar com a Igreja",
      });
    else if (proxima && !minha)
      lista.push({
        chave: "novena",
        icone: "fa-dove",
        rotulo: proxima.faltam === 1 ? "Começa amanhã" : `Começa em ${proxima.faltam} dias`,
        titulo: proxima.novena.nome,
        texto: `De ${dataCurta(proxima.inicio)} a ${dataCurta(proxima.fim)}. Prepare-se e receba o lembrete no celular.`,
        href: `/novenas/${proxima.novena.id}`,
        acao: "Ver a novena",
      });
    if (encontro)
      lista.push({
        chave: "encontro",
        icone: encontro.agora ? "fa-tower-broadcast" : "fa-calendar-check",
        rotulo: encontro.agora ? "Acontecendo agora" : "Próximo encontro",
        titulo: encontro.titulo,
        texto: encontro.agora ? `${encontro.canalNome ?? "Comunidade"} · entre e reze junto.` : `${quando(encontro.proximo)}${encontro.canalNome ? ` · ${encontro.canalNome}` : ""}`,
        href: encontro.canal ? `/comunidade?local=${encodeURIComponent(`c:${encontro.canal}`)}` : "/comunidade",
        acao: encontro.agora ? "Participar" : "Ver na Comunidade",
        vivo: encontro.agora,
      });
    // Indulgência plenária de hoje ou de amanhã (datas especiais do calendário).
    const indulgenciaHoje = indulgenciasDeHoje(agora)[0];
    const indulgenciaAmanha = proximasIndulgencias(agora, 1).find((d) => Math.round((d.inicio.getTime() - agora.getTime()) / 86_400_000) <= 1);
    const indulgencia = indulgenciaHoje ?? indulgenciaAmanha;
    if (indulgencia)
      lista.push({
        chave: "indulgencia",
        icone: "fa-key",
        rotulo: indulgenciaHoje ? "Indulgência plenária hoje" : "Indulgência plenária amanhã",
        titulo: indulgencia.titulo,
        texto: indulgencia.obra,
        href: "/indulgencias",
        acao: "Ver as condições",
      });
    if (!lista.length && calendario[0])
      lista.push({
        chave: "novenas",
        icone: "fa-dove",
        rotulo: "Novenas",
        titulo: "Reze uma novena",
        texto: `Próxima: ${calendario[0].novena.nome}, a partir de ${dataCurta(calendario[0].inicio)}.`,
        href: "/novenas",
        acao: "Ver as novenas",
      });
    return lista;
  }, [hoje, minhas, encontro]);

  if (!cartoes.length) return null;
  return (
    <div className="destaques-grid" data-quantos={cartoes.length}>
      {cartoes.map((c) => (
        <a key={c.chave} className="destaque-card" href={c.href} data-vivo={c.vivo || undefined}>
          <span className="destaque-icone" aria-hidden="true">
            <i className={`fas ${c.icone}`} />
          </span>
          <span className="destaque-corpo">
            <small>
              {c.vivo ? <span className="destaque-ponto" aria-hidden="true" /> : null}
              {c.rotulo}
            </small>
            <b>{c.titulo}</b>
            <span>{c.texto}</span>
            <span className="destaque-acao">
              {c.acao} <i className="fas fa-arrow-right" aria-hidden="true" />
            </span>
          </span>
        </a>
      ))}
    </div>
  );
}
