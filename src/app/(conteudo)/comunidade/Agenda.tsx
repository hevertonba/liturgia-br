"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import type { Canal } from "@/lib/comunidade";
import { lerExtras, salvarExtras } from "@/lib/push-cliente";

// Agenda de encontros da Comunidade: lista, lembrete no celular e (para a equipe) criar e editar.

export type EventoDaAgenda = {
  id: string;
  titulo: string;
  descricao: string;
  canal: string | null;
  canalNome: string | null;
  canalVoz: boolean;
  inicio: number;
  proximo: number;
  duracao: number;
  repetir: "nao" | "semanal";
  agora: boolean;
};

const FUSO = "America/Sao_Paulo";
const DURACOES: Record<number, string> = { 15: "15 min", 30: "30 min", 45: "45 min", 60: "1 hora", 90: "1h30", 120: "2 horas" };
export function quandoDoEvento(ms: number, comDia = true) {
  const f = new Intl.DateTimeFormat("pt-BR", { timeZone: FUSO, weekday: comDia ? "long" : undefined, day: comDia ? "numeric" : undefined, month: comDia ? "short" : undefined, hour: "2-digit", minute: "2-digit" });
  return f.format(ms).replace(":00", "h").replace(/(\d\d):(\d\d)/, "$1h$2");
}
/** Data e hora de Brasília nos campos do formulário. */
function partesDe(ms: number) {
  const p = Object.fromEntries(new Intl.DateTimeFormat("en-CA", { timeZone: FUSO, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(ms).map((x) => [x.type, x.value]));
  return { data: `${p.year}-${p.month}-${p.day}`, hora: `${p.hour}:${p.minute}` };
}
const deBrasilia = (data: string, hora: string) => Date.parse(`${data}T${hora}:00-03:00`);

export async function carregarAgenda() {
  const r = await fetch("/api/comunidade/agenda", { cache: "no-store" });
  const j = (await r.json().catch(() => ({}))) as { eventos?: EventoDaAgenda[]; equipe?: boolean; erro?: string };
  if (!r.ok) throw new Error(j.erro ?? "Não foi possível carregar a agenda.");
  return { eventos: j.eventos ?? [], equipe: !!j.equipe };
}

export function Agenda({ idTitulo, canais, avisar, abrirCanal }: { idTitulo: string; canais: Canal[]; avisar: (m: string) => void; abrirCanal: (id: string) => void }) {
  const [dados, setDados] = useState<{ eventos: EventoDaAgenda[]; equipe: boolean } | null>(null);
  const [lembrar, setLembrar] = useState<string[]>([]);
  const [editando, setEditando] = useState<EventoDaAgenda | "novo" | null>(null);
  const [ocupado, setOcupado] = useState<string | null>(null);

  const recarregar = useCallback(() => {
    carregarAgenda()
      .then(setDados)
      .catch((e: Error) => avisar(e.message));
  }, [avisar]);
  useEffect(() => {
    recarregar();
    void lerExtras().then((x) => setLembrar(x.agenda));
  }, [recarregar]);

  async function alternarLembrete(e: EventoDaAgenda) {
    const ativo = !lembrar.includes(e.id);
    setOcupado(e.id);
    try {
      const x = await salvarExtras({ agenda: { id: e.id, ativo } });
      setLembrar(x.agenda);
      avisar(ativo ? "Você recebe um lembrete no celular pouco antes do encontro." : "Lembrete desligado.");
    } catch (err) {
      avisar((err as Error).message);
    } finally {
      setOcupado(null);
    }
  }
  async function apagar(e: EventoDaAgenda) {
    if (!confirm(`Apagar o encontro “${e.titulo}”?`)) return;
    const r = await fetch("/api/comunidade/agenda", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ acao: "apagar", id: e.id }) });
    if (!r.ok) return avisar(((await r.json().catch(() => ({}))) as { erro?: string }).erro ?? "Não foi possível apagar.");
    avisar("Encontro apagado.");
    recarregar();
  }

  if (editando)
    return (
      <FormularioEvento
        evento={editando === "novo" ? null : editando}
        canais={canais}
        cancelar={() => setEditando(null)}
        salvo={() => {
          setEditando(null);
          avisar("Agenda atualizada.");
          recarregar();
        }}
        avisar={avisar}
      />
    );

  return (
    <div className="cm-agenda">
      <h2 id={idTitulo}>📅 Agenda de encontros</h2>
      {dados?.equipe ? (
        <button type="button" className="ed-botao cm-agenda__novo" onClick={() => setEditando("novo")}>
          + Novo encontro
        </button>
      ) : null}
      {!dados ? (
        <p className="cm-carregando">Carregando…</p>
      ) : !dados.eventos.length ? (
        <p className="cm-lado__nota">Nenhum encontro marcado por enquanto.</p>
      ) : (
        <ul className="cm-agenda__lista">
          {dados.eventos.map((e) => (
            <li key={e.id} data-agora={e.agora || undefined}>
              <div className="cm-agenda__quando">
                {e.agora ? <span className="cm-agenda__ao-vivo">● Acontecendo agora</span> : <span>{quandoDoEvento(e.proximo)}</span>}
                {e.repetir === "semanal" ? <small>toda semana</small> : null}
              </div>
              <strong>{e.titulo}</strong>
              {e.descricao ? <p>{e.descricao}</p> : null}
              <div className="cm-linha">
                {e.canal ? (
                  <button type="button" className="cm-botao" onClick={() => abrirCanal(e.canal!)}>
                    {e.agora ? "Participar agora" : `Ir para ${e.canalNome}`}
                  </button>
                ) : null}
                {!e.agora ? (
                  <button type="button" className="cm-botao" aria-pressed={lembrar.includes(e.id)} disabled={ocupado === e.id} onClick={() => void alternarLembrete(e)}>
                    {lembrar.includes(e.id) ? "🔔 Lembrete ativo" : "🔕 Lembrar-me"}
                  </button>
                ) : null}
                {dados.equipe ? (
                  <>
                    <button type="button" className="cm-botao" onClick={() => setEditando(e)}>
                      Editar
                    </button>
                    <button type="button" className="cm-botao cm-botao--perigo" onClick={() => void apagar(e)}>
                      Apagar
                    </button>
                  </>
                ) : null}
              </div>
            </li>
          ))}
        </ul>
      )}
      <p className="cm-lado__nota">Horários de Brasília. O lembrete chega no celular uns 15 minutos antes.</p>
    </div>
  );
}

function FormularioEvento({ evento, canais, cancelar, salvo, avisar }: { evento: EventoDaAgenda | null; canais: Canal[]; cancelar: () => void; salvo: () => void; avisar: (m: string) => void }) {
  const base = evento ? partesDe(evento.inicio) : { data: "", hora: "20:00" };
  const [titulo, setTitulo] = useState(evento?.titulo ?? "");
  const [descricao, setDescricao] = useState(evento?.descricao ?? "");
  const [canal, setCanal] = useState(evento?.canal ?? canais.find((c) => c.tipo === "voz")?.id ?? "");
  const [data, setData] = useState(base.data);
  const [hora, setHora] = useState(base.hora);
  const [duracao, setDuracao] = useState(evento?.duracao ?? 60);
  const [repetir, setRepetir] = useState(evento?.repetir ?? "nao");
  const [ocupado, setOcupado] = useState(false);

  async function enviar(e: FormEvent) {
    e.preventDefault();
    const inicio = deBrasilia(data, hora);
    if (!Number.isFinite(inicio)) return avisar("Escolha a data e a hora.");
    setOcupado(true);
    try {
      const r = await fetch("/api/comunidade/agenda", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ acao: "salvar", id: evento?.id, titulo, descricao, canal: canal || null, inicio, duracao, repetir }),
      });
      const j = (await r.json().catch(() => ({}))) as { erro?: string };
      if (!r.ok) throw new Error(j.erro ?? "Não foi possível salvar.");
      salvo();
    } catch (err) {
      avisar((err as Error).message);
    } finally {
      setOcupado(false);
    }
  }
  return (
    <form className="cm-form cm-form--canal" onSubmit={enviar}>
      <h3>{evento ? "Editar encontro" : "Novo encontro"}</h3>
      <label>
        Título
        <input value={titulo} onChange={(e) => setTitulo(e.target.value)} required minLength={3} maxLength={80} placeholder="Ex.: Terço na Capela" />
      </label>
      <label>
        Descrição (opcional)
        <input value={descricao} onChange={(e) => setDescricao(e.target.value)} maxLength={300} placeholder="Ex.: Mistérios do dia, pelas famílias" />
      </label>
      <label>
        Onde
        <select value={canal} onChange={(e) => setCanal(e.target.value)}>
          <option value="">Sem canal (aviso geral)</option>
          {canais.map((c) => (
            <option key={c.id} value={c.id}>
              {c.emoji} {c.nome}
              {c.tipo === "voz" ? " (voz)" : ""}
            </option>
          ))}
        </select>
      </label>
      <div className="cm-form__linha cm-form__linha--meio">
        <label>
          Dia
          <input type="date" value={data} onChange={(e) => setData(e.target.value)} required />
        </label>
        <label>
          Hora (Brasília)
          <input type="time" value={hora} onChange={(e) => setHora(e.target.value)} required />
        </label>
      </div>
      <div className="cm-form__linha cm-form__linha--meio">
        <label>
          Duração
          <select value={duracao} onChange={(e) => setDuracao(Number(e.target.value))}>
            {[15, 30, 45, 60, 90, 120].map((m) => (
              <option key={m} value={m}>
                {DURACOES[m]}
              </option>
            ))}
          </select>
        </label>
        <label>
          Repetir
          <select value={repetir} onChange={(e) => setRepetir(e.target.value as "nao" | "semanal")}>
            <option value="nao">Só uma vez</option>
            <option value="semanal">Toda semana</option>
          </select>
        </label>
      </div>
      <div className="cm-linha">
        <button type="submit" className="ed-botao" disabled={ocupado}>
          {evento ? "Salvar" : "Marcar encontro"}
        </button>
        <button type="button" className="cm-botao" onClick={cancelar}>
          Cancelar
        </button>
      </div>
    </form>
  );
}
