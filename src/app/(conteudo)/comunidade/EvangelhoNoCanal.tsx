"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

// Topo do canal "Liturgia do Dia": o Evangelho de hoje, para a conversa partir da Palavra.

type Evangelho = { data: string; dia: string; cor: string; referencia: string; titulo: string; texto: string };
const semNumeros = (s: string) => s.replace(/(^|[\s.,;:!?”’"'])\d{1,3}(?=[“"‘'(A-Za-zÀ-ú])/g, "$1");

export function EvangelhoNoCanal() {
  const [ev, setEv] = useState<Evangelho | null | "erro">(null);
  const [aberto, setAberto] = useState(false);
  useEffect(() => {
    let vivo = true;
    fetch("/api/evangelho-do-dia")
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error())))
      .then((j: Evangelho) => vivo && setEv(j))
      .catch(() => vivo && setEv("erro"));
    return () => {
      vivo = false;
    };
  }, []);
  if (ev === "erro") return null;
  if (!ev) return <div className="cm-evangelho cm-evangelho--carregando">Carregando o Evangelho de hoje…</div>;
  const texto = semNumeros(ev.texto);
  return (
    <section className="cm-evangelho" aria-label="Evangelho de hoje">
      <div className="cm-evangelho__cabeca">
        <span aria-hidden="true">✠</span>
        <div>
          <small>{ev.dia}</small>
          <strong>Evangelho · {ev.referencia}</strong>
        </div>
        <button type="button" className="cm-botao" aria-expanded={aberto} onClick={() => setAberto((a) => !a)}>
          {aberto ? "Recolher" : "Ler"}
        </button>
      </div>
      {aberto ? (
        <div className="cm-evangelho__texto">
          <p className="cm-evangelho__titulo">{ev.titulo}</p>
          <p>{texto}</p>
          <p className="cm-evangelho__fim">— Palavra da Salvação.</p>
          <Link href={`/liturgia?data=${ev.data}`}>Ver a liturgia completa de hoje →</Link>
        </div>
      ) : (
        <p className="cm-evangelho__previa">{texto.slice(0, 150)}…</p>
      )}
    </section>
  );
}
