"use client";

import Link from "next/link";
import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { useArmazenado } from "@/lib/armazenamento";
import { linkDaLeitura, novenaPorId, proximaJanela } from "@/lib/novenas";
import { lerExtras, salvarExtras, type Extras } from "@/lib/push-cliente";
import { ORACOES } from "../../rosario/dados";
import { CHAVE_NOVENAS, VAZIO, diaDaMinhaNovena, diasEntreIso, hojeIso, isoDe, type MinhasNovenas } from "../progresso";

const nada = () => () => {};
const lerDiaDoEndereco = () => {
  const n = Number(new URLSearchParams(location.search).get("dia"));
  return n >= 1 && n <= 9 ? n : 0;
};
const HORAS = [6, 7, 8, 9, 12, 15, 18, 19, 20, 21, 22];

export function RezarNovena({ id }: { id: string }) {
  const novena = novenaPorId(id)!;
  const hoje = useSyncExternalStore(nada, hojeIso, () => null);
  const diaDoEndereco = useSyncExternalStore(nada, lerDiaDoEndereco, () => 0);
  const [minhas, setMinhas] = useArmazenado<MinhasNovenas>(CHAVE_NOVENAS, VAZIO);
  const minha = minhas[id] ?? null;
  const [escolhido, setEscolhido] = useState<number | null>(null);

  const oficial = useMemo(() => {
    if (!hoje) return null;
    const j = proximaJanela(novena, new Date(`${hoje}T12:00`));
    const inicio = isoDe(j.inicio);
    const n = diasEntreIso(inicio, hoje) + 1;
    return { inicio, diaHoje: n >= 1 && n <= 9 ? n : null, faltam: 1 - n, festa: j.festa };
  }, [hoje, novena]);

  if (!hoje || !oficial) return <p className="nv-estado">Carregando…</p>;

  const meuDia = minha ? Math.min(9, diaDaMinhaNovena(minha, hoje)) : null;
  const primeiroPendente = minha ? [1, 2, 3, 4, 5, 6, 7, 8, 9].find((d) => !minha.feitos.includes(d)) ?? 9 : 1;
  const dia = escolhido ?? (diaDoEndereco || (minha ? Math.min(meuDia ?? 1, primeiroPendente) : oficial.diaHoje ?? 1));
  const concluida = !!minha && minha.feitos.length >= 9;

  function comecar(inicio: string) {
    setMinhas((m) => ({ ...m, [id]: { inicio, feitos: [] } }));
    setEscolhido(null);
  }
  function marcar(d: number) {
    setMinhas((m) => {
      const atual = m[id] ?? { inicio: hoje!, feitos: [] };
      const feitos = atual.feitos.includes(d) ? atual.feitos.filter((x) => x !== d) : [...atual.feitos, d].sort((a, b) => a - b);
      return { ...m, [id]: { ...atual, feitos } };
    });
    if (d < 9 && !minha?.feitos.includes(d)) window.scrollTo({ top: 0, behavior: "smooth" });
  }
  function encerrar() {
    if (!confirm("Encerrar esta novena e apagar o progresso guardado neste aparelho?")) return;
    setMinhas((m) => {
      const n = { ...m };
      delete n[id];
      return n;
    });
  }

  const d = novena.dias[dia - 1];
  return (
    <div className="nv-rezar">
      {!minha ? (
        <section className="nv-comecar" aria-label="Começar a novena">
          {oficial.diaHoje ? (
            <>
              <p>
                A Igreja reza esta novena agora: <strong>hoje é o {oficial.diaHoje}º dia</strong>.
              </p>
              <div className="nv-linha">
                <button type="button" className="ed-botao" onClick={() => comecar(oficial.inicio)}>
                  Rezar junto com a Igreja
                </button>
                <button type="button" className="nv-botao" onClick={() => comecar(hoje)}>
                  Começar do 1º dia hoje
                </button>
              </div>
            </>
          ) : (
            <>
              <p>
                Próxima data: de <strong>{new Date(`${oficial.inicio}T12:00`).toLocaleDateString("pt-BR", { day: "numeric", month: "long" })}</strong> até a véspera da festa
                {oficial.faltam > 0 ? ` (começa em ${oficial.faltam} ${oficial.faltam === 1 ? "dia" : "dias"})` : ""}. Você também pode rezá-la agora, por uma intenção sua.
              </p>
              <button type="button" className="ed-botao" onClick={() => comecar(hoje)}>
                Começar hoje
              </button>
            </>
          )}
          <p className="nv-nota">O progresso fica guardado só neste aparelho.</p>
        </section>
      ) : (
        <section className="nv-andamento" aria-label="Sua novena">
          <p>
            {concluida ? (
              <strong>Novena concluída. Deus seja louvado! 🙏</strong>
            ) : (
              <>
                Sua novena: <strong>{minha.feitos.length} de 9 dias rezados</strong>
                {meuDia && diaDaMinhaNovena(minha, hoje) <= 9 ? ` · hoje é o ${meuDia}º dia` : " · o prazo dos nove dias já passou, mas você pode continuar"}
              </>
            )}
          </p>
          <LembreteDaNovena id={id} inicio={minha.inicio} />
          <button type="button" className="nv-link" onClick={encerrar}>
            {concluida ? "Recomeçar outra vez" : "Encerrar esta novena"}
          </button>
        </section>
      )}

      <nav className="nv-dias" aria-label="Dias da novena">
        {novena.dias.map((x, i) => {
          const n = i + 1;
          return (
            <button
              key={n}
              type="button"
              aria-current={n === dia ? "step" : undefined}
              data-feito={minha?.feitos.includes(n) || undefined}
              data-hoje={(minha ? meuDia === n : oficial.diaHoje === n) || undefined}
              onClick={() => setEscolhido(n)}
              title={x.tema}
            >
              <span>{minha?.feitos.includes(n) ? "✓" : n}</span>
              <small>{n}º dia</small>
            </button>
          );
        })}
      </nav>

      <article className="nv-dia" aria-labelledby="nv-dia-titulo">
        <p className="nv-dia__rubrica">{dia}º dia</p>
        <h2 id="nv-dia-titulo">{d.tema}</h2>

        <Parte titulo="Sinal da Cruz">{ORACOES.sinalDaCruz}</Parte>
        {novena.inicial ? <Parte titulo="Oração inicial">{novena.inicial}</Parte> : null}
        <section className="nv-parte">
          <h3>Palavra de Deus</h3>
          <p>
            <Link href={linkDaLeitura(d.leitura)} className="nv-leitura">
              📖 {d.leitura}
            </Link>{" "}
            <small>Leia o trecho com calma na Bíblia do site e volte aqui.</small>
          </p>
        </section>
        <Parte titulo="Meditação">{d.meditacao}</Parte>
        <section className="nv-parte nv-parte--pedido">
          <h3>Pedido do dia</h3>
          <p>{d.pedido}</p>
          <p className="nv-rubrica">Em silêncio, apresente também a sua intenção particular.</p>
        </section>
        <Parte titulo="Oração da novena">{novena.oracao}</Parte>
        <details className="nv-comuns">
          <summary>Pai-Nosso, Ave-Maria e Glória</summary>
          <p>{ORACOES.paiNosso}</p>
          <p>{ORACOES.aveMaria}</p>
          <p>{ORACOES.gloria}</p>
        </details>
        <Parte titulo="Conclusão">Em nome do Pai, e do Filho, e do Espírito Santo. Amém.</Parte>

        <div className="nv-fim">
          <button type="button" className={minha?.feitos.includes(dia) ? "nv-botao" : "ed-botao"} onClick={() => marcar(dia)}>
            {minha?.feitos.includes(dia) ? `✓ ${dia}º dia rezado (desmarcar)` : `Rezei o ${dia}º dia`}
          </button>
          {dia < 9 ? (
            <button type="button" className="nv-link" onClick={() => setEscolhido(dia + 1)}>
              Ver o {dia + 1}º dia →
            </button>
          ) : null}
        </div>
      </article>
    </div>
  );
}

function Parte({ titulo, children }: { titulo: string; children: string }) {
  return (
    <section className="nv-parte">
      <h3>{titulo}</h3>
      <p>{children}</p>
    </section>
  );
}

function LembreteDaNovena({ id, inicio }: { id: string; inicio: string }) {
  const [extras, setExtras] = useState<Extras | null>(null);
  const [hora, setHora] = useState(20);
  const [ocupado, setOcupado] = useState(false);
  const [msg, setMsg] = useState("");
  useEffect(() => {
    let vivo = true;
    void lerExtras().then((x) => vivo && setExtras(x));
    return () => {
      vivo = false;
    };
  }, []);
  const ativo = extras?.novena?.id === id ? extras.novena : null;
  async function mudar(novena: Extras["novena"]) {
    setOcupado(true);
    setMsg("");
    try {
      setExtras(await salvarExtras({ novena }));
      setMsg(novena ? `Pronto! Você recebe o lembrete todo dia às ${novena.hora}h, até o 9º dia.` : "Lembrete desligado.");
    } catch (e) {
      setMsg((e as Error).message);
    } finally {
      setOcupado(false);
    }
  }
  return (
    <div className="nv-lembrete">
      {ativo ? (
        <p>
          🔔 Lembrete no celular todo dia às <strong>{ativo.hora}h</strong>.{" "}
          <button type="button" className="nv-link" disabled={ocupado} onClick={() => void mudar(null)}>
            Desligar
          </button>
        </p>
      ) : (
        <p className="nv-linha">
          <label>
            🔔 Lembrar no celular todo dia às{" "}
            <select value={hora} onChange={(e) => setHora(Number(e.target.value))}>
              {HORAS.map((h) => (
                <option key={h} value={h}>
                  {h}h
                </option>
              ))}
            </select>
          </label>
          <button type="button" className="nv-botao" disabled={ocupado} onClick={() => void mudar({ id, inicio, hora })}>
            {ocupado ? "Ativando…" : "Ativar lembrete"}
          </button>
        </p>
      )}
      {extras?.novena && extras.novena.id !== id ? <p className="nv-nota">Ativar aqui substitui o lembrete de outra novena neste aparelho.</p> : null}
      {msg ? (
        <p className="nv-nota" role="status">
          {msg}
        </p>
      ) : null}
    </div>
  );
}
