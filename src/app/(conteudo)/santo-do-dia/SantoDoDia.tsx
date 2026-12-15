"use client";

import { useCallback, useEffect, useRef, useState } from "react";

const CALENDAR_APP_URL =
  "https://script.google.com/macros/s/AKfycbzO-LkOGY9HSKTvEEZsQT-6kpo8Iz4ceADPiG7xbxf4b5DF8PYMAACI7aBl-a1RGR-Few/exec";
const VATICAN_NEWS_URL = "https://www.vaticannews.va/pt/santo-do-dia.html";

type HeightMessage = {
  type?: string;
  token?: string;
  height?: number;
  state?: string;
  images?: { failed?: number };
};

function toLocalIsoDate(date: Date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

function parseLocalIsoDate(value: string) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const utcDate = new Date(Date.UTC(year, month - 1, day));
  if (year < 1000 || utcDate.getUTCFullYear() !== year || utcDate.getUTCMonth() !== month - 1 || utcDate.getUTCDate() !== day) return null;
  return new Date(year, month - 1, day);
}

function displayDate(date: Date) {
  return new Intl.DateTimeFormat("pt-BR", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(date);
}

function officialDateUrl(date: Date | null) {
  if (!date) return VATICAN_NEWS_URL;
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${VATICAN_NEWS_URL.replace(/\.html$/, `/${month}/${day}.html`)}`;
}

function isTrustedCalendarOrigin(origin: string) {
  if (origin === "null") return true;
  try {
    const hostname = new URL(origin).hostname;
    return hostname === "script.google.com" || hostname === "script.googleusercontent.com" || hostname === "googleusercontent.com" || hostname.endsWith(".googleusercontent.com");
  } catch {
    return false;
  }
}

export default function SantoDoDia() {
  const [selectedDate, setSelectedDate] = useState("");
  const [frameUrl, setFrameUrl] = useState("");
  const [frameHeight, setFrameHeight] = useState(620);
  const [status, setStatus] = useState("Preparando a consulta do calendário oficial…");
  const [showFallback, setShowFallback] = useState(false);
  const tokenRef = useRef("");
  const timeoutRef = useRef<number | null>(null);

  const loadDate = useCallback((date: Date, updateHistory: boolean) => {
    const isoDate = toLocalIsoDate(date);
    const token = `${Date.now().toString(36)}${Math.random().toString(36).slice(2)}${Math.random().toString(36).slice(2)}`;
    tokenRef.current = token;
    setSelectedDate(isoDate);
    setFrameHeight(620);
    setShowFallback(false);
    setStatus("Carregando os santos e as imagens oficiais…");

    if (timeoutRef.current !== null) window.clearTimeout(timeoutRef.current);
    if (updateHistory) {
      const url = new URL(window.location.href);
      url.searchParams.set("data", isoDate);
      window.history.replaceState({}, "", `${url.pathname}${url.search}${url.hash}`);
    }

    const calendarUrl = new URL(CALENDAR_APP_URL);
    calendarUrl.searchParams.set("date", isoDate);
    calendarUrl.searchParams.set("heightToken", token);
    setFrameUrl(calendarUrl.toString());

    timeoutRef.current = window.setTimeout(() => {
      if (tokenRef.current !== token) return;
      setStatus("Os santos ainda não foram carregados. Tente novamente ou consulte o Vatican News.");
      setShowFallback(true);
    }, 20_000);
  }, []);

  useEffect(() => {
    const initialLoad = window.setTimeout(() => {
      const queryDate = new URLSearchParams(window.location.search).get("data");
      loadDate(parseLocalIsoDate(queryDate || "") || new Date(), false);
    }, 0);
    return () => {
      window.clearTimeout(initialLoad);
      if (timeoutRef.current !== null) window.clearTimeout(timeoutRef.current);
    };
  }, [loadDate]);

  useEffect(() => {
    function receiveHeight(event: MessageEvent<unknown>) {
      if (!isTrustedCalendarOrigin(event.origin) || !event.data || typeof event.data !== "object") return;
      const message = event.data as HeightMessage;
      if (message.type !== "liturgia-santo-height" || message.token !== tokenRef.current) return;

      const receivedHeight = Number(message.height);
      if (!Number.isFinite(receivedHeight)) return;
      setFrameHeight(Math.max(320, Math.min(6400, Math.ceil(receivedHeight + 8))));
      if (timeoutRef.current !== null) window.clearTimeout(timeoutRef.current);
      setShowFallback(message.state === "error");

      const failedImages = Number(message.images?.failed || 0);
      if (message.state === "error") setStatus("O Vatican News não pôde confirmar os dados desta data. Abra a página oficial para consultar.");
      else if (message.state === "empty") setStatus("A fonte oficial não retornou santos para esta data.");
      else if (failedImages > 0) setStatus(`Santos carregados. ${failedImages} imagem(ns) oficial(is) não carregou(aram); o texto permanece disponível.`);
      else setStatus("Santos e imagens oficiais carregados para esta data.");
    }

    window.addEventListener("message", receiveHeight);
    return () => window.removeEventListener("message", receiveHeight);
  }, []);

  const chosenDate = parseLocalIsoDate(selectedDate);
  const officialUrl = officialDateUrl(chosenDate);

  function changeDate(value: string) {
    const date = parseLocalIsoDate(value);
    if (date) loadDate(date, true);
    else setStatus("Escolha uma data válida.");
  }

  function shiftDate(days: number) {
    const date = chosenDate || new Date();
    date.setDate(date.getDate() + days);
    loadDate(date, true);
  }

  return (
    <div className="sd-page">
      <header className="sd-hero">
        <div className="sd-hero-inner">
          <p className="sd-eyebrow">Memória · testemunho · oração</p>
          <h1>Santo do Dia</h1>
          <p className="sd-lede">
            Conheça os santos lembrados hoje e consulte outras datas. Os nomes, as histórias e as imagens são carregados do calendário oficial do Vatican News.
          </p>
        </div>
      </header>

      <section className="sd-panel" aria-labelledby="sd-date-heading">
        <p className="sd-eyebrow">Calendário oficial</p>
        <h2 id="sd-date-heading">Santos lembrados nesta data</h2>

        <div className="sd-datebar">
          <label className="sd-field" htmlFor="sd-date">
            <span>Escolha uma data</span>
            <input
              id="sd-date"
              type="date"
              value={selectedDate}
              onChange={(event) => changeDate(event.target.value)}
              aria-describedby="sd-date-note"
            />
          </label>
          <button className="sd-button sd-button-primary" type="button" onClick={() => loadDate(new Date(), true)}>
            Hoje
          </button>
          <button className="sd-button sd-button-secondary" type="button" onClick={() => shiftDate(-1)} disabled={!selectedDate} aria-label="Consultar dia anterior">
            ‹ Anterior
          </button>
          <button className="sd-button sd-button-secondary" type="button" onClick={() => shiftDate(1)} disabled={!selectedDate} aria-label="Consultar dia seguinte">
            Próximo ›
          </button>
        </div>

        <p className="sd-selected" aria-live="polite">
          {chosenDate ? `Data escolhida: ${displayDate(chosenDate)}.` : "Carregando a data de hoje…"}
        </p>

        {frameUrl ? (
          <div className="sd-result">
            <iframe
              title="Santos do dia segundo o calendário do Vatican News"
              src={frameUrl}
              loading="eager"
              referrerPolicy="strict-origin-when-cross-origin"
              style={{ height: `${frameHeight}px` }}
            />
          </div>
        ) : null}

        <p className="sd-status" role="status" aria-live="polite">{status}</p>

        {showFallback ? (
          <div className="sd-setup" role="status">
            <p>Não foi possível carregar os dados nesta tentativa. Confira sua conexão e tente novamente; se preferir, consulte a página oficial do Vatican News.</p>
            <a className="sd-button sd-button-secondary" href={officialUrl} target="_blank" rel="noopener noreferrer">
              Abrir no Vatican News ↗
            </a>
          </div>
        ) : (
          <div className="sd-fallback">
            <p>Se os santos e as imagens não aparecerem, consulte a lista oficial do Vatican News para a data escolhida.</p>
            <a className="sd-button sd-button-secondary" href={officialUrl} target="_blank" rel="noopener noreferrer">
              Abrir no Vatican News ↗
            </a>
          </div>
        )}

        <p className="sd-note" id="sd-date-note">
          O calendário oficial usa o dia e o mês na consulta. O ano serve para navegar entre datas, mas não altera a página consultada.
        </p>
        <p className="sd-source">
          Fonte: <a href={VATICAN_NEWS_URL} target="_blank" rel="noopener noreferrer">Vatican News · Santo do Dia</a>. Histórias, imagens e respectivos direitos pertencem à fonte original.
        </p>
      </section>
    </div>
  );
}
