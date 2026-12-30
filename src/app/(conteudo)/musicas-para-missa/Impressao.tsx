"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal, flushSync } from "react-dom";
import { ehLinhaDeAcordes, transpor, type Musica } from "./dados";

// Impressão dos cantos. A folha é montada fora da página (direto no <body>) só na hora de imprimir,
// e o CSS de impressão remove todo o resto: não sobra cabeçalho, menu nem espaço em branco do site.

export type PedidoDeImpressao = {
  titulo: string;
  sub?: string;
  grupos: { nome: string; musicas: Musica[] }[];
  /** Meios-tons por música (quando a pessoa já transpôs a cifra na tela). */
  tons?: Record<string, number>;
};
type Modo = "cifra" | "letra" | "lista";

const MODOS: [Modo, string, string][] = [
  ["cifra", "Letra com cifra", "Para os músicos. Sem cifra cadastrada, sai só a letra."],
  ["letra", "Só a letra", "Para o povo e o coral."],
  ["lista", "Só a lista de cantos", "Títulos e autores, na ordem da Missa."],
];
const cifraDe = (m: Musica) => m.cifra || m.cifraMelodica;
/** O que vai para o papel: a cifra já traz a letra junto. */
function conteudoDe(m: Musica, modo: Modo): { texto: string; cifra: boolean } {
  if (modo === "cifra" && cifraDe(m)) return { texto: cifraDe(m), cifra: true };
  return { texto: modo === "lista" ? "" : m.letra, cifra: false };
}
function situacaoDe(m: Musica, modo: Modo) {
  if (modo === "lista") return "";
  if (modo === "letra") return m.letra ? "" : "sem letra";
  if (cifraDe(m)) return "";
  return m.letra ? "só letra" : "sem letra e cifra";
}

export function JanelaDeImpressao({ pedido, fechar, cadastrar }: { pedido: PedidoDeImpressao; fechar: () => void; cadastrar?: (id: string) => void }) {
  const janela = useRef<HTMLDialogElement>(null);
  const [modo, setModo] = useState<Modo>("cifra");
  const [fora, setFora] = useState<string[]>([]);
  const [imprimindo, setImprimindo] = useState(false);
  useEffect(() => {
    if (!janela.current?.open) janela.current?.showModal();
  }, []);

  // A mesma música pode estar em mais de uma parte: a escolha é por parte + música.
  const chave = (g: string, id: string) => `${g}|${id}`;
  const grupos = pedido.grupos
    .map((g) => ({ ...g, musicas: g.musicas.filter((m) => !fora.includes(chave(g.nome, m.id))) }))
    .filter((g) => g.musicas.length);
  const todas = pedido.grupos.flatMap((g) => g.musicas.map((m) => ({ k: chave(g.nome, m.id), m })));
  const total = grupos.reduce((n, g) => n + g.musicas.length, 0);
  const incompletas = grupos.flatMap((g) => g.musicas).filter((m) => modo !== "lista" && !conteudoDe(m, modo).texto).length;

  function imprimir() {
    flushSync(() => setImprimindo(true));
    const raiz = document.documentElement;
    const tituloDaPagina = document.title;
    raiz.dataset.imprimir = "cantos";
    document.title = pedido.titulo; // nome sugerido ao salvar em PDF
    const limpar = () => {
      removeEventListener("afterprint", limpar);
      delete raiz.dataset.imprimir;
      document.title = tituloDaPagina;
      setImprimindo(false);
    };
    addEventListener("afterprint", limpar);
    print();
  }

  return (
    <>
      <dialog ref={janela} className="mm-janela mm-imprimir" aria-labelledby="mm-imprimir-titulo" onClose={fechar} onClick={(e) => e.target === e.currentTarget && e.currentTarget.close()}>
        <button type="button" className="mm-fechar" onClick={() => janela.current?.close()} aria-label="Fechar">
          ×
        </button>
        <h2 id="mm-imprimir-titulo">Imprimir cantos</h2>
        <p className="mm-sub">{pedido.titulo}</p>
        <fieldset className="mm-imprimir__modos">
          <legend>O que sai na folha</legend>
          {MODOS.map(([k, nome, ajuda]) => (
            <label key={k}>
              <input type="radio" name="mm-modo" checked={modo === k} onChange={() => setModo(k)} />
              <span>
                <strong>{nome}</strong>
                <small>{ajuda}</small>
              </span>
            </label>
          ))}
        </fieldset>
        <div className="mm-linha mm-imprimir__cabeca">
          <h3>Cantos</h3>
          <button type="button" className="mm-botao" onClick={() => setFora([])}>
            Marcar todos
          </button>
          <button type="button" className="mm-botao" onClick={() => setFora(todas.map((x) => x.k))}>
            Desmarcar todos
          </button>
          {modo !== "lista" ? (
            <button type="button" className="mm-botao" onClick={() => setFora(todas.filter((x) => !conteudoDe(x.m, modo).texto).map((x) => x.k))}>
              Só os completos
            </button>
          ) : null}
        </div>
        {pedido.grupos.map((g) => (
          <div key={g.nome} className="mm-imprimir__grupo">
            <h4>{g.nome}</h4>
            {g.musicas.map((m) => {
              const k = chave(g.nome, m.id);
              const falta = situacaoDe(m, modo);
              return (
                <div key={k} className="mm-imprimir__canto">
                  <label>
                    <input type="checkbox" checked={!fora.includes(k)} onChange={() => setFora((f) => (f.includes(k) ? f.filter((v) => v !== k) : [...f, k]))} />
                    <span>{m.titulo}</span>
                  </label>
                  {falta ? <small>{falta}</small> : null}
                  {falta && cadastrar ? (
                    <button type="button" className="mm-botao" aria-label={`Cadastrar letra e cifra de ${m.titulo}`} onClick={() => cadastrar(m.id)}>
                      Cadastrar
                    </button>
                  ) : null}
                </div>
              );
            })}
          </div>
        ))}
        <div className="mm-imprimir__rodape">
          {incompletas ? (
            <p role="status">
              {incompletas === 1 ? "1 canto marcado está" : `${incompletas} cantos marcados estão`} sem letra no acervo e {incompletas === 1 ? "sairá" : "sairão"} só com o título.
            </p>
          ) : null}
          <button type="button" className="ed-botao" disabled={!total} onClick={imprimir}>
            Imprimir {total} {total === 1 ? "canto" : "cantos"}
          </button>
        </div>
      </dialog>
      {imprimindo ? createPortal(<Folha titulo={pedido.titulo} sub={pedido.sub} grupos={grupos} modo={modo} tons={pedido.tons} />, document.body) : null}
    </>
  );
}

function Folha({ titulo, sub, grupos, modo, tons = {} }: { titulo: string; sub?: string; grupos: PedidoDeImpressao["grupos"]; modo: Modo; tons?: Record<string, number> }) {
  const umSo = grupos.length === 1 && grupos[0].musicas.length === 1 && grupos[0].musicas[0].titulo === titulo;
  return (
    // O cabeçalho e o rodapé vazios da tabela se repetem em cada página: são as margens da folha.
    <table className="mm-folha" role="presentation">
      <thead><tr><td /></tr></thead>
      <tfoot><tr><td /></tr></tfoot>
      <tbody>
        <tr>
          <td>
            {umSo ? null : (
              <header className="mm-folha__titulo">
                <h1>{titulo}</h1>
                {sub ? <p>{sub}</p> : null}
              </header>
            )}
            {grupos.map((g) => (
              <section key={g.nome}>
                {g.musicas.map((m, i) => (
                  <Canto key={m.id} m={m} parte={modo !== "lista" || i === 0 ? g.nome : ""} modo={modo} tom={tons[m.id] ?? 0} />
                ))}
              </section>
            ))}
          </td>
        </tr>
      </tbody>
    </table>
  );
}

function Canto({ m, parte, modo, tom }: { m: Musica; parte: string; modo: Modo; tom: number }) {
  const { texto, cifra } = conteudoDe(m, modo);
  const final = (cifra ? transpor(texto, tom) : texto).replace(/\r/g, "").trimEnd();
  const linhas = final.split("\n");
  // A cifra não pode quebrar linha, senão os acordes saem de cima das sílabas: linhas longas diminuem a letra.
  // 178 mm de papel ≈ 504 pt; cada caractere monoespaçado ocupa 0,6 do corpo.
  const maior = Math.max(1, ...linhas.map((l) => l.length));
  const corpo = Math.max(6.5, Math.min(11, Math.floor((504 / (maior * 0.6)) * 10) / 10));
  const estrofes = final.split(/\n[ \t]*\n+/).filter((e) => e.trim());
  return (
    <article className="mm-folha__canto" data-modo={modo}>
      <header>
        {parte ? <p className="mm-folha__parte">{parte}</p> : null}
        <h2>{m.titulo}</h2>
        <p className="mm-folha__autor">
          {[m.autor, m.subautor].filter(Boolean).join(" · ")}
          {cifra && tom ? ` · transposta ${tom > 0 ? "+" : ""}${tom}` : ""}
        </p>
      </header>
      {estrofes.map((e, i) => (
        <pre key={i} className={cifra ? "mm-folha__cifra" : "mm-folha__letra"} style={cifra ? { fontSize: `${corpo}pt` } : undefined}>
          {cifra
            ? e.split("\n").map((l, j) => (
                <span key={j} className={ehLinhaDeAcordes(l) ? "mm-folha__acordes" : undefined}>
                  {l || " "}
                </span>
              ))
            : e}
        </pre>
      ))}
      {modo !== "lista" && !estrofes.length ? <p className="mm-folha__falta">Letra não cadastrada.</p> : null}
    </article>
  );
}
