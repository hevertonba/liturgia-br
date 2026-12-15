"use client";

import Link from "@/components/site/LinkInterno";
import { usePathname } from "next/navigation";
import { useEffect, useId, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { ACERVO } from "@/lib/acervo";

const normalizar = (s: string) =>
  s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

const ESCALAS = [0.9, 1, 1.1, 1.2, 1.35];

// Tema e tamanho de letra vivem como atributos do <html> (aplicados antes da pintura pelo
// script do layout raiz). O cabeçalho apenas os observa e altera.
function observarHtml(aoMudar: () => void) {
  const obs = new MutationObserver(aoMudar);
  obs.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme", "data-escala"] });
  return () => obs.disconnect();
}
const temaEscuro = () => document.documentElement.getAttribute("data-theme") === "dark";
const escalaAtual = () => Number(document.documentElement.dataset.escala) || 1;

/** Cabeçalho das páginas internas: acervo, busca no acervo, tamanho da letra e tema. */
export function SiteHeader() {
  const pathname = usePathname();
  const [aberto, setAberto] = useState(false);
  const [busca, setBusca] = useState("");
  const escuro = useSyncExternalStore(observarHtml, temaEscuro, () => false);
  const escala = useSyncExternalStore(observarHtml, escalaAtual, () => 1);
  const gavetaId = useId();
  const cabecalhoRef = useRef<HTMLElement>(null);

  // Fecha o menu ao trocar de página.
  const [rotaAnterior, setRotaAnterior] = useState(pathname);
  if (rotaAnterior !== pathname) {
    setRotaAnterior(pathname);
    setAberto(false);
    setBusca("");
  }

  useEffect(() => {
    if (!aberto) return;
    const aoTeclar = (e: KeyboardEvent) => e.key === "Escape" && setAberto(false);
    const aoClicar = (e: MouseEvent) => {
      if (!cabecalhoRef.current?.contains(e.target as Node)) setAberto(false);
    };
    document.addEventListener("keydown", aoTeclar);
    document.addEventListener("click", aoClicar);
    return () => {
      document.removeEventListener("keydown", aoTeclar);
      document.removeEventListener("click", aoClicar);
    };
  }, [aberto]);

  const termo = normalizar(busca.trim());
  const grupos = useMemo(
    () =>
      ACERVO.map((g) => ({
        ...g,
        links: g.links.filter(([rotulo]) => !termo || normalizar(rotulo).includes(termo)),
      })).filter((g) => g.links.length),
    [termo],
  );
  const total = grupos.reduce((n, g) => n + g.links.length, 0);

  function alternarTema() {
    const novo = !escuro;
    document.documentElement.setAttribute("data-theme", novo ? "dark" : "light");
    try {
      localStorage.setItem("liturgia_theme", novo ? "dark" : "light");
    } catch {}
  }

  function mudarEscala(passo: number) {
    const i = Math.min(ESCALAS.length - 1, Math.max(0, ESCALAS.indexOf(escala) + passo));
    const html = document.documentElement;
    html.dataset.escala = String(ESCALAS[i]);
    html.style.setProperty("--ed-escala", String(ESCALAS[i]));
    try {
      localStorage.setItem("liturgia_escala_texto", String(ESCALAS[i]));
    } catch {}
  }

  return (
    <header ref={cabecalhoRef} className="site-topo">
      <a className="skip-link" href="#conteudo">
        Pular para o conteúdo
      </a>
      <div className="top-bar">
        <div className="container navbar-content">
          <Link href="/" className="logo-area" aria-label="Liturgia.br — página inicial">
            <span className="logo-marca">
              Liturgia<span>.br</span>
            </span>
            <span className="logo-subtitle">Pax Vobiscum</span>
          </Link>
          <div className="navbar-controls">
            <button
              type="button"
              className={`btn-acervo${aberto ? " active" : ""}`}
              aria-controls={gavetaId}
              aria-expanded={aberto}
              onClick={() => setAberto((v) => !v)}
            >
              <span>Menu Acervo</span> <i className="fas fa-chevron-down" aria-hidden="true" />
            </button>
            <div className="search-box">
              <i className="fas fa-search" aria-hidden="true" />
              <input
                type="search"
                autoComplete="off"
                placeholder="Pesquisar no site..."
                aria-label="Pesquisar no acervo"
                value={busca}
                onChange={(e) => {
                  setBusca(e.target.value);
                  setAberto(e.target.value.trim().length > 0 || aberto);
                }}
                onFocus={() => busca && setAberto(true)}
                onKeyDown={(e) => {
                  if (e.key !== "Enter" || !busca.trim()) return;
                  window.location.assign(total === 1 ? grupos[0].links[0][1] : `/busca?q=${encodeURIComponent(busca.trim())}`);
                }}
              />
            </div>
            <div className="action-icons">
              <button
                type="button"
                className={`icon-btn menu-mobile${aberto ? " active" : ""}`}
                aria-label="Menu do acervo"
                aria-controls={gavetaId}
                aria-expanded={aberto}
                onClick={() => setAberto((v) => !v)}
              >
                <i className={aberto ? "fas fa-xmark" : "fas fa-bars"} aria-hidden="true" />
              </button>
              <button
                type="button"
                className="icon-btn ajuste-letra"
                aria-label="Diminuir letra"
                title="Diminuir letra"
                onClick={() => mudarEscala(-1)}
                disabled={escala === ESCALAS[0]}
              >
                <span aria-hidden="true">A−</span>
              </button>
              <button
                type="button"
                className="icon-btn ajuste-letra"
                aria-label="Aumentar letra"
                title="Aumentar letra"
                onClick={() => mudarEscala(1)}
                disabled={escala === ESCALAS.at(-1)}
              >
                <span aria-hidden="true">A+</span>
              </button>
              <button
                type="button"
                className={`icon-btn${escuro ? " active" : ""}`}
                aria-label={escuro ? "Usar tema claro" : "Usar tema escuro"}
                aria-pressed={escuro}
                title="Alternar tema"
                onClick={alternarTema}
              >
                <i className={escuro ? "fas fa-sun" : "fas fa-moon"} aria-hidden="true" />
              </button>
              <a
                aria-label="Instagram"
                className="icon-btn social"
                href="https://www.instagram.com/liturgia.br/"
                target="_blank"
                rel="noopener noreferrer"
              >
                <i className="fab fa-instagram" aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>
      </div>
      <nav id={gavetaId} className={`acervo-dropdown${aberto ? " is-open" : ""}`} aria-label="Acervo">
        <div className="container acervo-grid">
          {termo ? (
            <p className="search-status" role="status">
              {total
                ? <>Resultados do acervo para <strong>“{busca.trim()}”</strong> · </>
                : <>Nenhuma página do acervo corresponde a “{busca.trim()}”. </>}
              <a href={`/busca?q=${encodeURIComponent(busca.trim())}`}>Buscar em orações, cantos, santos e na Bíblia →</a>
            </p>
          ) : null}
          {grupos.map((g) => (
            <div className="cat-group" key={g.titulo}>
              <h2>{g.titulo}</h2>
              <ul>
                {g.links.map(([rotulo, href]) => (
                  <li key={href}>
                    <Link href={href} aria-current={pathname === href ? "page" : undefined}>
                      {rotulo}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </nav>
    </header>
  );
}
