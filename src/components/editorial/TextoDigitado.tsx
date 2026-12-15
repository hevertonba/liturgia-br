"use client";

import { useEffect, useState } from "react";

// Frases "digitadas" uma após a outra (hero do Credo na Apologética). Substitui o laço de
// setTimeout + innerHTML do Blogger. Leitores de tela recebem o texto completo; quem pede
// menos movimento vê as frases trocarem sem a animação letra a letra.

export function TextoDigitado({ frases, className }: { frases: string[]; className?: string }) {
  const [estado, setEstado] = useState({ frase: 0, letras: 0, apagando: false });

  useEffect(() => {
    const calmo = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const { frase, letras, apagando } = estado;
    const alvo = frases[frase];
    let espera: number;
    let proximo: typeof estado;
    if (calmo) {
      espera = letras ? 5000 : 0;
      proximo = letras ? { frase: (frase + 1) % frases.length, letras: frases[(frase + 1) % frases.length].length, apagando: false } : { frase, letras: alvo.length, apagando: false };
    } else if (!apagando) {
      espera = letras >= alvo.length ? 2600 : letras === 0 ? 400 : 40;
      proximo = letras >= alvo.length ? { frase, letras, apagando: true } : { frase, letras: letras + 1, apagando };
    } else {
      espera = 18;
      proximo = letras <= 0 ? { frase: (frase + 1) % frases.length, letras: 0, apagando: false } : { frase, letras: letras - 1, apagando };
    }
    const t = window.setTimeout(() => setEstado(proximo), espera);
    return () => window.clearTimeout(t);
  }, [estado, frases]);

  return (
    <div className={className}>
      <span className="sr-only">{frases.join(" ")}</span>
      <span aria-hidden="true">
        {frases[estado.frase].slice(0, estado.letras)}
        <span className="texto-digitado__cursor" />
      </span>
    </div>
  );
}
