"use client";

import { useEffect, useRef, useState } from "react";
import "./liturgia.css";

function carregarScript(src: string) {
  return new Promise<void>((resolve, reject) => {
    const existente = document.querySelector(`script[data-liturgia-src="${src}"]`);
    if (existente) { resolve(); return; }
    const script = document.createElement("script");
    script.src = src;
    script.async = false;
    script.dataset.liturgiaSrc = src;
    script.onload = () => resolve();
    script.onerror = () => reject(new Error(`Não foi possível carregar ${src}`));
    document.body.appendChild(script);
  });
}

export default function LiturgiaDiariaPage() {
  const areaRef = useRef<HTMLDivElement>(null);
  const [erro, setErro] = useState("");

  useEffect(() => {
    // A versão Blogger carregava os ícones pelo Font Awesome no <head>.
    const fontAwesomeId = "liturgia-font-awesome";
    if (!document.getElementById(fontAwesomeId)) {
      const icons = document.createElement("link");
      icons.id = fontAwesomeId;
      icons.rel = "stylesheet";
      icons.href = "https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css";
      document.head.appendChild(icons);
    }

    let ativo = true;
    async function iniciar() {
      try {
        const resposta = await fetch("/liturgia-conteudo.html");
        if (!resposta.ok) throw new Error("Não foi possível carregar o conteúdo da Liturgia Diária.");
        const html = await resposta.text();
        if (!ativo || !areaRef.current) return;
        areaRef.current.innerHTML = html;
        await carregarScript("https://www.gstatic.com/firebasejs/8.10.1/firebase-app.js");
        await carregarScript("https://www.gstatic.com/firebasejs/8.10.1/firebase-database.js");
        await carregarScript("https://www.youtube.com/iframe_api").catch(() => undefined);
        await carregarScript("/liturgia.js");
      } catch (e) {
        if (ativo) setErro(e instanceof Error ? e.message : "Erro ao carregar a página.");
      }
    }
    iniciar();
    return () => { ativo = false; };
  }, []);

  return (
    <div className="liturgia-page">
      {erro ? <p role="alert" className="liturgia-load-error">{erro}</p> : null}
      <div ref={areaRef} />
    </div>
  );
}
