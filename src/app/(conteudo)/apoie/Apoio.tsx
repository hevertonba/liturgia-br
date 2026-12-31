"use client";

import { useId, useRef, useState } from "react";

export type OpcaoDeApoio = { rotulo: string; reais: number | null; codigo: string; lado: number; desenho: string };

/** Para navegadores que bloqueiam a área de transferência, como os de dentro de aplicativos. */
function copiarPorSelecao(texto: string) {
  const t = document.createElement("textarea");
  t.value = texto;
  t.readOnly = true;
  t.style.cssText = "position:fixed;top:0;left:0;opacity:0";
  document.body.append(t);
  t.select();
  t.setSelectionRange(0, texto.length);
  const ok = document.execCommand("copy");
  t.remove();
  return ok;
}

export function Apoio({ opcoes, chave }: { opcoes: OpcaoDeApoio[]; chave: string }) {
  const ids = useId();
  const [i, setI] = useState(0);
  const [aviso, setAviso] = useState("");
  const campo = useRef<HTMLTextAreaElement>(null);
  const o = opcoes[i];

  async function copiar(texto: string, ok: string) {
    try {
      await navigator.clipboard.writeText(texto);
      setAviso(ok);
    } catch {
      if (copiarPorSelecao(texto)) return setAviso(ok);
      campo.current?.select();
      setAviso("O navegador não deixou copiar. Segure o dedo sobre o código e escolha Copiar.");
    }
  }

  return (
    <section className="ap-cartao" aria-label="Contribuir por Pix">
      <fieldset className="ap-valores">
        <legend>Escolha o valor</legend>
        {opcoes.map((x, n) => (
          <label key={x.rotulo}>
            <input type="radio" name={`${ids}-valor`} checked={n === i} onChange={() => { setI(n); setAviso(""); }} />
            <span>{x.rotulo}</span>
          </label>
        ))}
      </fieldset>
      <div className="ap-pix">
        <svg className="ap-qr" viewBox={`0 0 ${o.lado} ${o.lado}`} role="img" aria-label={`QR Code do Pix, ${o.rotulo.toLowerCase()}`} shapeRendering="crispEdges">
          <rect width={o.lado} height={o.lado} fill="#fff" />
          <path d={o.desenho} fill="#000" />
        </svg>
        <div className="ap-copia">
          <p>
            <strong>No celular:</strong> copie o código e, no aplicativo do banco, escolha <em>Pix copia e cola</em>.
          </p>
          <p>
            <strong>No computador:</strong> aponte a câmera do aplicativo do banco para o QR Code.
          </p>
          <label htmlFor={`${ids}-codigo`}>Código Pix</label>
          <textarea id={`${ids}-codigo`} ref={campo} readOnly rows={3} value={o.codigo} onFocus={(e) => e.currentTarget.select()} />
          <button type="button" className="ed-botao" onClick={() => void copiar(o.codigo, "Código copiado. Agora cole no aplicativo do banco.")}>
            Copiar código Pix
          </button>
          <p className="ap-aviso" role="status">{aviso}</p>
        </div>
      </div>
      <p className="ap-nota">
        Chave Pix (e-mail): <strong>{chave}</strong>{" "}
        <button type="button" className="ap-chave" onClick={() => void copiar(chave, "Chave copiada.")}>
          Copiar chave
        </button>
      </p>
    </section>
  );
}
