"use client";

import { useSyncExternalStore } from "react";

// Mesma preferência do A−/A+ do cabeçalho (vale para o site todo). Fica também junto do texto
// porque no celular o cabeçalho não mostra esses botões.
const ESCALAS = [0.9, 1, 1.1, 1.2, 1.35];
function observar(aoMudar: () => void) {
  const obs = new MutationObserver(aoMudar);
  obs.observe(document.documentElement, { attributes: true, attributeFilter: ["data-escala"] });
  return () => obs.disconnect();
}

export function TamanhoDaLetra() {
  const escala = useSyncExternalStore(observar, () => Number(document.documentElement.dataset.escala) || 1, () => 1);
  function mudar(passo: number) {
    const nova = String(ESCALAS[Math.min(ESCALAS.length - 1, Math.max(0, ESCALAS.indexOf(escala) + passo))]);
    document.documentElement.dataset.escala = nova;
    document.documentElement.style.setProperty("--ed-escala", nova);
    try {
      localStorage.setItem("liturgia_escala_texto", nova);
    } catch {}
  }
  return (
    <span className="ld-letra" role="group" aria-label="Tamanho da letra">
      <button type="button" className="ld-redondo" aria-label="Diminuir a letra" disabled={escala <= ESCALAS[0]} onClick={() => mudar(-1)}>
        A−
      </button>
      <button type="button" className="ld-redondo" aria-label="Aumentar a letra" disabled={escala >= ESCALAS[ESCALAS.length - 1]} onClick={() => mudar(1)}>
        A+
      </button>
    </span>
  );
}
