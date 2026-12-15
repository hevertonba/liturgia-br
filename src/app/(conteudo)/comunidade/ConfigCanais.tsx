"use client";

import { useState, type FormEvent } from "react";
import type { Canal, ConfigCanal, Permissao } from "@/lib/comunidade";

// Gestão de canais (só administração): criar, configurar permissões, reordenar e apagar.

const PERMISSOES: [Permissao, string][] = [
  ["todos", "Todos os membros"],
  ["moderacao", "Moderação e administração"],
  ["admins", "Só a administração"],
];
const INTERVALOS: [number, string][] = [
  [0, "Desligado"],
  [5, "5 segundos"],
  [10, "10 segundos"],
  [30, "30 segundos"],
  [60, "1 minuto"],
  [300, "5 minutos"],
];
const NOVO: ConfigCanal = { nome: "", descricao: "", emoji: "💬", tipo: "texto", quemVe: "todos", quemEscreve: "todos", imagens: true, intervalo: 0, limite: 6, quemTransmite: "todos" };

export function ConfigCanais({
  canais, pedir, avisar, aoMudar,
}: {
  canais: Canal[];
  pedir: (url: string, corpo?: Record<string, unknown>) => Promise<unknown>;
  avisar: (m: string) => void;
  aoMudar: () => void;
}) {
  const [editando, setEditando] = useState<Canal | "novo" | null>(null);
  const [ocupado, setOcupado] = useState(false);

  async function acao(corpo: Record<string, unknown>, sucesso: string, url = "/api/comunidade") {
    setOcupado(true);
    try {
      await pedir(url, corpo);
      avisar(sucesso);
      aoMudar();
      return true;
    } catch (e) {
      avisar((e as Error).message);
      return false;
    } finally {
      setOcupado(false);
    }
  }

  if (editando)
    return (
      <FormularioCanal
        key={editando === "novo" ? "novo" : editando.id}
        canal={editando === "novo" ? null : editando}
        ocupado={ocupado}
        cancelar={() => setEditando(null)}
        salvar={async (cfg) => {
          const ok =
            editando === "novo"
              ? await acao({ acao: "criarCanal", ...cfg }, "Canal criado.")
              : await acao({ acao: "editarCanal", canal: editando.id, ...cfg }, "Canal atualizado.");
          if (ok) setEditando(null);
        }}
      />
    );

  return (
    <>
      <button type="button" className="ed-botao cm-canais__novo" onClick={() => setEditando("novo")}>
        + Novo canal
      </button>
      <ul className="cm-mod-lista cm-canais">
        {canais.map((c, i) => (
          <li key={c.id}>
            <div>
              <strong>
                {c.emoji} {c.nome}
              </strong>
              <small>
                {c.tipo === "voz" ? `Voz · até ${c.limite} pessoas` : "Texto"}
                {c.quemVe === "moderacao" ? " · só a equipe vê" : ""}
                {c.quemEscreve !== "todos" ? ` · ${c.tipo === "voz" ? "falam" : "escrevem"}: ${c.quemEscreve === "admins" ? "administração" : "equipe"}` : ""}
                {c.tipo === "texto" && !c.imagens ? " · sem imagens" : ""}
                {c.intervalo ? ` · modo lento ${c.intervalo}s` : ""}
                {c.fixo ? " · padrão" : ""}
              </small>
            </div>
            <div className="cm-linha">
              <button type="button" className="cm-botao" disabled={ocupado || i === 0} onClick={() => void acao({ acao: "moverCanal", canal: c.id, direcao: -1 }, "Ordem atualizada.")} aria-label={`Subir ${c.nome}`}>
                ↑
              </button>
              <button type="button" className="cm-botao" disabled={ocupado || i === canais.length - 1} onClick={() => void acao({ acao: "moverCanal", canal: c.id, direcao: 1 }, "Ordem atualizada.")} aria-label={`Descer ${c.nome}`}>
                ↓
              </button>
              <button type="button" className="cm-botao" disabled={ocupado} onClick={() => setEditando(c)}>
                ⚙ Configurar
              </button>
              {!c.fixo ? (
                <button
                  type="button"
                  className="cm-botao cm-botao--perigo"
                  disabled={ocupado}
                  onClick={() => confirm(`Apagar o canal “${c.nome}”${c.tipo === "texto" ? " e todas as mensagens dele" : ""}?`) && void acao({ acao: "apagarCanal", canal: c.id }, "Canal apagado.", "/api/comunidade/moderacao")}
                >
                  Apagar
                </button>
              ) : null}
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}

function FormularioCanal({ canal, ocupado, salvar, cancelar }: { canal: Canal | null; ocupado: boolean; salvar: (c: ConfigCanal) => void; cancelar: () => void }) {
  const [c, setC] = useState<ConfigCanal>(canal ? { ...canal } : NOVO);
  const mudar = <K extends keyof ConfigCanal>(k: K, v: ConfigCanal[K]) => setC((x) => ({ ...x, [k]: v }));
  const voz = c.tipo === "voz";
  function enviar(e: FormEvent) {
    e.preventDefault();
    salvar(c);
  }
  return (
    <form className="cm-form cm-form--canal" onSubmit={enviar}>
      <h3>{canal ? `Configurar “${canal.nome}”` : "Novo canal"}</h3>
      {!canal ? (
        <fieldset className="cm-tipo">
          <legend>Tipo</legend>
          <label>
            <input type="radio" name="tipo" checked={!voz} onChange={() => mudar("tipo", "texto")} /> 💬 Texto
          </label>
          <label>
            <input type="radio" name="tipo" checked={voz} onChange={() => setC((x) => ({ ...x, tipo: "voz", emoji: x.emoji === "💬" ? "🔊" : x.emoji }))} /> 🔊 Voz (com transmissão de tela)
          </label>
        </fieldset>
      ) : null}
      <div className="cm-form__linha">
        <label className="cm-form__emoji">
          Emoji
          <input value={c.emoji} onChange={(e) => mudar("emoji", e.target.value)} maxLength={4} />
        </label>
        <label>
          Nome
          <input value={c.nome} onChange={(e) => mudar("nome", e.target.value)} required minLength={2} maxLength={40} placeholder={voz ? "Ex.: Terço das 20h" : "Ex.: Pastoral da Juventude"} />
        </label>
      </div>
      <label>
        Descrição
        <input value={c.descricao} onChange={(e) => mudar("descricao", e.target.value)} maxLength={120} placeholder="Sobre o que é este canal?" />
      </label>
      <label>
        Quem vê o canal
        <select value={c.quemVe} onChange={(e) => mudar("quemVe", e.target.value as ConfigCanal["quemVe"])}>
          <option value="todos">Todos os membros</option>
          <option value="moderacao">Só a equipe (moderação e administração)</option>
        </select>
      </label>
      <label>
        {voz ? "Quem pode falar" : "Quem pode escrever"}
        <select value={c.quemEscreve} onChange={(e) => mudar("quemEscreve", e.target.value as Permissao)}>
          {PERMISSOES.map(([v, t]) => (
            <option key={v} value={v}>
              {t}
            </option>
          ))}
        </select>
        {voz ? <small>Os demais entram como ouvintes.</small> : null}
      </label>
      {voz ? (
        <>
          <label>
            Quem pode transmitir a tela
            <select value={c.quemTransmite} onChange={(e) => mudar("quemTransmite", e.target.value as Permissao)}>
              {PERMISSOES.map(([v, t]) => (
                <option key={v} value={v}>
                  {t}
                </option>
              ))}
            </select>
          </label>
          <label>
            Máximo de pessoas na sala
            <select value={c.limite} onChange={(e) => mudar("limite", Number(e.target.value))}>
              {[2, 3, 4, 5, 6, 8, 10].map((n) => (
                <option key={n} value={n}>
                  {n}
                </option>
              ))}
            </select>
            <small>As conexões são diretas entre os aparelhos: acima de 6 pessoas, celulares e internet lenta podem engasgar.</small>
          </label>
        </>
      ) : (
        <>
          <label>
            Modo lento (espera entre mensagens de cada membro)
            <select value={c.intervalo} onChange={(e) => mudar("intervalo", Number(e.target.value))}>
              {INTERVALOS.map(([v, t]) => (
                <option key={v} value={v}>
                  {t}
                </option>
              ))}
            </select>
          </label>
          <label className="cm-marca">
            <input type="checkbox" checked={c.imagens} onChange={(e) => mudar("imagens", e.target.checked)} /> Permitir imagens nas mensagens
          </label>
        </>
      )}
      <div className="cm-linha">
        <button type="submit" className="ed-botao" disabled={ocupado}>
          {canal ? "Salvar" : "Criar canal"}
        </button>
        <button type="button" className="cm-botao" onClick={cancelar}>
          Cancelar
        </button>
      </div>
    </form>
  );
}
