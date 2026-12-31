"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { DestaquesDaInicio } from "./DestaquesDaInicio";
import { CoroaDaInicio } from "@/components/advento/CoroaDaInicio";
import { AdministracaoDaInicio } from "@/components/administracao/AdministracaoDaInicio";

const homepageMarkup = `

<a class="skip-link" href="#conteudo">Pular para o conteúdo</a>

<div id="banner-oracao" style="display:none">
  <div class="banner-content">
    <div class="banner-info"><i class="fas fa-bell"></i><div><strong id="titulo-oracao">Ângelus</strong><p id="subtitulo-oracao">Hora da Oração</p></div></div>
    <button class="btn-orar" onclick="abrirModalOracao()">Rezar Agora</button>
    <button aria-label="Fechar" class="btn-fechar-banner" onclick="fecharBanner()">×</button>
  </div>
</div>
<div class="modal-liturgico" id="modal-oracao" role="dialog" aria-modal="true" aria-labelledby="modal-titulo">
  <div class="modal-body"><h2 id="modal-titulo">Ângelus</h2><div class="oracao-texto" id="modal-texto"></div><button class="btn-amem" onclick="fecharModalOracao()">Amém</button></div>
</div>

<header class="top-bar">
  <div class="container navbar-content">
    <div class="logo-area"><h1>Liturgia<span>.br</span></h1><div class="logo-subtitle" id="lat-greet">Pax Vobiscum</div></div>
    <div class="navbar-controls">
      <button class="btn-acervo js-acervo" id="btnAcervoMenu" onclick="toggleAcervo()" aria-controls="acervoDrawer" aria-expanded="false"><span>Menu Acervo</span> <i class="fas fa-chevron-down"></i></button>
      <div class="search-box"><i class="fas fa-search"></i><input autocomplete="off" id="searchBox" oninput="filtrarAcervo()" placeholder="Pesquisar orações, cantos, santos, Bíblia..." type="text" aria-label="Pesquisar"/></div>
      <div class="action-icons">
        <button aria-label="Diminuir letra" class="icon-btn font-ctrl" id="fontDown" onclick="adjustFont(-1)" title="Diminuir letra"><i class="fas fa-minus"></i></button>
        <button aria-label="Aumentar letra" class="icon-btn font-ctrl" id="fontUp" onclick="adjustFont(1)" title="Aumentar letra"><i class="fas fa-plus"></i></button>
        <button aria-label="Entrar no modo oração" class="icon-btn" id="prayerModeBtn" onclick="togglePrayerMode()" title="Modo oração"><i class="fas fa-hands-praying"></i><span class="lbl">Sair do modo oração</span></button>
        <button aria-label="Instalar Liturgia.br" class="icon-btn install-home-btn" id="installHomeBtn" title="Adicionar à tela inicial" hidden><i class="fas fa-mobile-screen-button"></i></button>
        <button aria-label="Alternar tema" class="icon-btn" id="darkToggle" onclick="toggleDark()" title="Alternar tema"><i class="fas fa-moon" id="darkIcon"></i></button>
        <a aria-label="Instagram" class="icon-btn social" href="https://www.instagram.com/liturgia.br/" target="_blank" rel="noopener"><i class="fab fa-instagram"></i></a>
        <a aria-label="TikTok" class="icon-btn social" href="https://www.tiktok.com/@liturgia.br" target="_blank" rel="noopener"><i class="fab fa-tiktok"></i></a>
      </div>
    </div>
  </div>
</header>

<nav class="acervo-dropdown" id="acervoDrawer" aria-label="Acervo">
  <div class="container acervo-grid" id="linkContainer"></div>
</nav>

<main class="container main-content" id="conteudo" tabindex="-1">
  <noscript><p style="padding:16px;border:1px solid var(--borda);border-radius:12px;margin-bottom:20px">Ative o JavaScript para ver a liturgia de hoje. Enquanto isso, acesse a <a href="/liturgia" style="color:var(--liturgica);font-weight:600">Liturgia Diária completa</a>.</p></noscript>

  <section class="hero" style="margin-bottom:20px">
    <div class="hero-date" id="card-tempo-liturgico">
      <div id="coroa-inicio"></div>
      <div class="weekday-text" id="weekD">...</div>
      <div class="date-row"><span class="day-text" id="dayN">--</span><span class="month-text" id="monthS">---</span></div>
      <span class="season-chip" id="seasonChip"><span id="litSeason">Calculando...</span></span>
      <div class="celebration-name" id="homeCelebration">Liturgia do dia</div>
      <div class="celebration-meta" id="homeCelebrationMeta">Consultando a celebração...</div>
      <div class="countdown-row" id="countdownMain"></div>
    </div>
    <div class="hero-readings" id="todayLiturgia" aria-live="polite" aria-busy="true">
      <div class="readings-head"><h2>A Liturgia de Hoje</h2><span class="today-color" id="todayLiturgicalColor"><i class="fas fa-circle"></i> Consultando</span></div>
      <div class="reading-row"><strong>Primeira leitura</strong><p id="todayFirstReading">Carregando...</p></div>
      <div class="reading-row"><strong>Salmo Responsorial</strong><p id="todayPsalm">Carregando...</p></div>
      <div class="reading-row" id="rowSecond" data-optional="1" hidden><strong>Segunda leitura</strong><p id="todaySecondReading"></p></div>
      <div class="reading-row"><strong>Evangelho</strong><p id="todayGospel">Carregando...</p><div class="gospel-actions"><button type="button" class="gospel-toggle" id="gospelToggle" aria-expanded="false" aria-controls="gospelPanel" onclick="toggleGospel(event)" disabled>Ler o Evangelho</button><button type="button" class="gospel-listen" id="gospelListen" onclick="ouvirEvangelho(event)" aria-pressed="false" disabled hidden><i class="fas fa-headphones"></i> <span>Ouvir</span></button><button type="button" class="share-image-btn" onclick="shareLiturgiaImage(event)"><i class="fas fa-image"></i> Compartilhar como imagem</button><a class="share-image-btn gospel-remind" href="/lembretes" onclick="event.stopPropagation()"><i class="fas fa-bell"></i> Receber todo dia</a></div><div class="gospel-panel" id="gospelPanel" hidden></div></div>
      <div class="readings-foot"><small id="todayLiturgicalSource">Fonte: CNBB · Liturgia.br</small><span class="foot-actions"><button type="button" class="icon-btn" id="shareLiturgia" aria-label="Compartilhar a liturgia de hoje" title="Compartilhar" onclick="shareLiturgia()"><i class="fas fa-share-nodes"></i></button><a class="today-link" id="todayLiturgiaLink" href="/liturgia">Liturgia Completa <i class="fas fa-arrow-right"></i></a></span></div>
    </div>
  </section>

  <nav class="quick hp" aria-label="Acesso rápido">
    <a href="/liturgia"><i class="fas fa-book-bible"></i><div><b>Liturgia Diária</b><span>A Palavra de Deus para hoje</span></div></a>
    <a href="/santo-do-dia"><i class="fas fa-hands-praying"></i><div><b>Santo do Dia</b><span>A vida dos intercessores</span></div></a>
    <a href="/vela-virtual"><i class="fas fa-fire-flame-curved"></i><div><b>Vela Virtual</b><span>Acenda uma chama de fé</span></div></a>
    <a href="/musicas-para-missa"><i class="fas fa-music"></i><div><b>Músicas para Missa</b><span>Cantos para a celebração</span></div></a>
  </nav>

  <section class="hp" aria-labelledby="hojeTitulo">
    <div class="section-header"><h2 class="section-title" id="hojeTitulo"><i class="fas fa-church"></i> Hoje na Igreja</h2></div>
    <div class="today-row">
      <a class="today-card" href="/santo-do-dia"><img id="homeSantoImg" alt="" loading="lazy" hidden/><div><small>Santo do Dia</small><b id="homeSantoNome">Buscando…</b><span id="homeSantoHistoria"></span><span>Ler a história →</span></div></a>
      <a class="today-card" href="/rosario"><i class="fas fa-circle-dot"></i><div><small>Santo Rosário</small><b id="homeRosarioNome">Mistérios de hoje</b><span id="homeRosarioDesc"></span></div></a>
    </div>
  </section>

  <section class="hp destaques" aria-label="Destaques de oração"><div id="destaques-inicio"></div></section>

  <section class="hp" aria-labelledby="comunidadeTitulo">
    <a class="community-card" href="/comunidade">
      <span class="community-icon" aria-hidden="true"><i class="fas fa-people-group"></i></span>
      <span class="community-body">
        <small>Comunidade Liturgia.br</small>
        <b id="comunidadeTitulo">Reze junto com outros fiéis</b>
        <span class="community-text">Partilhe intenções de oração, converse sobre o Evangelho do dia e acompanhe os avisos, num espaço com moderação e conta protegida.</span>
        <span class="community-tags"><span>🙏 Intenções e Orações</span><span>📖 Liturgia do Dia</span><span>🏛️ Praça Global</span></span>
      </span>
      <span class="community-cta">Entrar na comunidade <i class="fas fa-arrow-right"></i></span>
    </a>
  </section>

  <section class="hp">
    <div class="section-header"><h2 class="section-title"><i class="fas fa-calendar-days"></i> Próximas Festas Litúrgicas</h2></div>
    <div class="feasts-strip" id="feastsStrip"></div>
  </section>

  <section class="hp">
    <div class="section-header">
      <h2 class="section-title"><i class="far fa-clock"></i> Liturgia das Horas</h2>
      <p class="section-description">As horas canônicas santificam o dia, unindo a Igreja em oração perpétua. A hora em destaque é a atual; toque numa delas para rezar.</p>
    </div>
    <div class="clock-grid" id="clockGrid">
      <a class="hour-card" href="/liturgia-das-horas?hora=oficio" data-start="0" data-end="6"><span class="hour-latin">Vigílias</span><span class="hour-pt">Madrugada</span><span class="hour-range">00:00 — 06:00</span><div class="hour-progress"><div class="hour-progress-fill"></div></div></a>
      <a class="hour-card" href="/liturgia-das-horas?hora=laudes" data-start="6" data-end="9"><span class="hour-latin">Laudes</span><span class="hour-pt">Manhã</span><span class="hour-range">06:00 — 09:00</span><div class="hour-progress"><div class="hour-progress-fill"></div></div></a>
      <a class="hour-card" href="/liturgia-das-horas?hora=terca" data-start="9" data-end="12"><span class="hour-latin">Tércia</span><span class="hour-pt">Hora Terça</span><span class="hour-range">09:00 — 12:00</span><div class="hour-progress"><div class="hour-progress-fill"></div></div></a>
      <a class="hour-card" href="/liturgia-das-horas?hora=sexta" data-start="12" data-end="15"><span class="hour-latin">Sexta</span><span class="hour-pt">Meio-Dia</span><span class="hour-range">12:00 — 15:00</span><div class="hour-progress"><div class="hour-progress-fill"></div></div></a>
      <a class="hour-card" href="/liturgia-das-horas?hora=noa" data-start="15" data-end="18"><span class="hour-latin">Noa</span><span class="hour-pt">Hora Nona</span><span class="hour-range">15:00 — 18:00</span><div class="hour-progress"><div class="hour-progress-fill"></div></div></a>
      <a class="hour-card" href="/liturgia-das-horas?hora=vesperas" data-start="18" data-end="21"><span class="hour-latin">Vésperas</span><span class="hour-pt">Entardecer</span><span class="hour-range">18:00 — 21:00</span><div class="hour-progress"><div class="hour-progress-fill"></div></div></a>
      <a class="hour-card" href="/liturgia-das-horas?hora=completas" data-start="21" data-end="24"><span class="hour-latin">Completas</span><span class="hour-pt">Noite</span><span class="hour-range">21:00 — 00:00</span><div class="hour-progress"><div class="hour-progress-fill"></div></div></a>
    </div>
  </section>

  <section class="hp">
    <div class="feed-top">
      <div class="section-header">
        <h2 class="section-title"><i class="far fa-newspaper"></i> Últimas Publicações</h2>
        <p class="section-description">Aprofundamos a Sagrada Liturgia, a Tradição Apostólica e o Magistério da Santa Igreja para nutrir a fé do cristão contemporâneo.</p>
      </div>
      <div class="feed-arrows"><button aria-label="Anterior" class="arrow-btn" onclick="scrollFeed(-1)"><i class="fas fa-chevron-left"></i></button><button aria-label="Próximo" class="arrow-btn" onclick="scrollFeed(1)"><i class="fas fa-chevron-right"></i></button></div>
    </div>
    <div class="feed-grid" id="latestPostsFeed">
      <div class="feed-card-skeleton skeleton"></div><div class="feed-card-skeleton skeleton"></div><div class="feed-card-skeleton skeleton"></div><div class="feed-card-skeleton skeleton"></div>
    </div>
  </section>
</main>

<footer class="site-footer">
  <div class="container">
    <div class="motto">Ad Maiorem Dei Gloriam</div>
    <div class="footer-columns">
      <div class="footer-column"><h4>Liturgia</h4><a href="/liturgia">Liturgia Diária</a><a href="/ano-liturgico">Ano Litúrgico</a><a href="/santa-missa">Estrutura da Missa</a></div>
          <div class="footer-column"><h4>Espiritualidade</h4><a href="/santo-do-dia">Santo do Dia</a><a href="/oracoes">Orações</a><a href="/novenas">Novenas</a><a href="/indulgencias">Indulgências</a><a href="/vela-virtual">Vela Virtual</a><a href="/comunidade">Comunidade</a></div>
          <div class="footer-column"><h4>Música</h4><a href="/musicas-para-missa">Músicas para Missa</a><a href="/musica-sacra">Música Sacra</a><a href="https://www.cnbb.org.br/liturgia-diaria/" target="_blank" rel="noopener">Fonte oficial CNBB</a></div>
    </div>
    <a class="footer-apoio" href="/apoie"><i class="fas fa-heart" aria-hidden="true"></i> Apoie o Liturgia.br</a>
    <nav class="footer-nav"><a href="/sobre-nos">Sobre Nós</a><a href="/politica-de-privacidade">Política de Privacidade</a><a href="/termos-e-condicoes-gerais-de-uso">Termos de Uso</a><span id="administracao-inicio"></span></nav>
    <div class="social-row"><a aria-label="Instagram" class="icon-btn" href="https://www.instagram.com/liturgia.br/" target="_blank" rel="noopener"><i class="fab fa-instagram"></i></a><a aria-label="TikTok" class="icon-btn" href="https://www.tiktok.com/@liturgia.br" target="_blank" rel="noopener"><i class="fab fa-tiktok"></i></a></div>
    <div class="footer-source">© 2026 Liturgia.br — Conteúdo para oração, formação e serviço à Igreja.</div>
  </div>
</footer>

<div class="fab-group right"><button aria-label="Liturgia Diária" title="Liturgia Diária" class="fab-btn" onclick="toggleWidget('widgetLiturgia')"><i class="fas fa-book-open"></i></button></div>
<div class="fab-group left"><button aria-label="Santo do Dia" title="Santo do Dia" class="fab-btn" onclick="toggleWidget('widgetSanto')"><i class="fas fa-cross"></i></button></div>

<div class="widget-base widget-liturgia-lateral" id="widgetLiturgia">
  <button type="button" class="widget-header" aria-expanded="false" onclick="toggleWidget('widgetLiturgia')"><h4>Liturgia Diária</h4><i class="fas fa-times"></i></button>
  <div class="widget-conteudo">
    <div id="widget-loading" style="color:var(--texto-sub);font-size:.88rem;font-style:italic">Abrindo Lecionário…</div>
    <div id="widget-data" style="display:none"><h4 class="widget-titulo" id="widget-dia">Liturgia do Dia</h4><div class="widget-texto" id="widget-ref">Buscando Evangelho…</div><a class="widget-btn" href="/liturgia">Ler Completa</a></div>
  </div>
</div>
<div class="widget-base widget-santo-lateral" id="widgetSanto">
  <button type="button" class="widget-header" aria-expanded="false" onclick="toggleWidget('widgetSanto')"><h4>Santo do Dia</h4><i class="fas fa-times"></i></button>
  <div class="widget-conteudo">
    <div id="widget-santo-loading" style="color:var(--texto-sub);font-size:.88rem;font-style:italic">Buscando Hagiografia…</div>
    <div id="widget-santo-data" style="display:none"><img alt="Santo do Dia" class="widget-santo-img" id="widget-santo-img" src=""/><h4 class="widget-titulo" id="widget-santo-nome" style="color:var(--texto)">Carregando…</h4><a class="widget-btn ouro" href="/santo-do-dia">Ler História</a></div>
  </div>
</div>

<section class="video-card" id="videoCard" aria-label="Vídeo da música sacra" inert>
  <div class="video-topo">
    <span class="video-titulo" id="videoTitle">Música sacra</span>
    <button class="btn-ctrl" id="videoMinimizar" aria-label="Minimizar o vídeo" title="Minimizar (a música continua)" onclick="mostrarVideo(false)"><i class="fas fa-chevron-down"></i></button>
  </div>
  <div class="video-tela"><div id="youtube-audio-engine"></div></div>
  <div class="video-acoes">
    <button class="btn-ctrl" aria-label="Anterior" onclick="previousVideo()"><i class="fas fa-backward-step"></i></button>
    <button class="btn-ctrl main-play" aria-label="Tocar ou pausar música sacra" onclick="togglePlayPause()"><i class="fas fa-play js-play-icon"></i></button>
    <button class="btn-ctrl" aria-label="Próxima" onclick="nextVideo()"><i class="fas fa-forward-step"></i></button>
    <a class="video-youtube" id="videoYoutube" href="https://www.youtube.com/" target="_blank" rel="noopener" onclick="abrirNoYoutube(this)"><i class="fab fa-youtube"></i> Abrir no YouTube</a>
  </div>
</section>

<div class="now-strip" id="nowStrip" role="group" aria-label="Música sacra">
  <button class="btn-ctrl" aria-label="Anterior" onclick="previousVideo()"><i class="fas fa-backward-step"></i></button>
  <span id="nowTitle">Música sacra</span>
  <button class="btn-ctrl" aria-label="Próxima" onclick="nextVideo()"><i class="fas fa-forward-step"></i></button>
  <button class="btn-ctrl js-mostrar-video" aria-label="Mostrar o vídeo" title="Mostrar o vídeo" onclick="mostrarVideo(true)"><i class="fas fa-up-right-and-down-left-from-center"></i></button>
</div>
<nav class="bottom-bar" aria-label="Atalhos">
  <button class="bb-btn" onclick="toggleWidget('widgetLiturgia')" aria-label="Liturgia diária"><i class="fas fa-book-open"></i><span>Liturgia</span></button>
  <button class="bb-btn" onclick="toggleWidget('widgetSanto')" aria-label="Santo do dia"><i class="fas fa-cross"></i><span>Santo</span></button>
  <button class="bb-btn bb-play" onclick="togglePlayPause()" aria-label="Tocar ou pausar música sacra"><i class="fas fa-play js-play-icon"></i><span>Música</span></button>
  <button class="bb-btn js-acervo" id="bbAcervo" aria-expanded="false" onclick="abrirAcervoMobile()" aria-label="Menu do acervo"><i class="fas fa-bars"></i><span>Acervo</span></button>
  <button class="bb-btn" onclick="togglePrayerMode()" aria-label="Modo oração"><i class="fas fa-hands-praying"></i><span>Oração</span></button>
</nav>

<div class="player" id="liturgia-player" role="group" aria-label="Música sacra">
  <button class="btn-ctrl main-play" id="main-play-btn" aria-label="Tocar ou pausar música sacra" onclick="togglePlayPause()"><i class="fas fa-play js-play-icon"></i></button>
  <div class="player-more">
    <div class="player-info"><span class="player-status">Música sacra</span><span class="player-title" id="playerTitle">Canto Gregoriano</span></div>
    <button class="btn-ctrl" aria-label="Anterior" onclick="previousVideo()"><i class="fas fa-backward-step"></i></button>
    <button class="btn-ctrl" aria-label="Próxima" onclick="nextVideo()"><i class="fas fa-forward-step"></i></button>
    <button class="btn-ctrl js-mostrar-video" aria-label="Mostrar o vídeo" title="Mostrar o vídeo" onclick="mostrarVideo(true)"><i class="fas fa-up-right-and-down-left-from-center"></i></button>
  </div>
</div>


`;

export default function Home() {
  const root = useRef<HTMLDivElement>(null);
  const [destaques, setDestaques] = useState<Element | null>(null);
  const [coroa, setCoroa] = useState<Element | null>(null);
  const [administracao, setAdministracao] = useState<Element | null>(null);
  useEffect(() => {
    if (!root.current) return;
    root.current.innerHTML = homepageMarkup;
    // Os destaques (novena e encontros) são React, montados dentro da marcação da página.
    setDestaques(root.current.querySelector("#destaques-inicio"));
    setCoroa(root.current.querySelector("#coroa-inicio"));
    setAdministracao(root.current.querySelector("#administracao-inicio"));
    const script = document.createElement("script");
    script.src = "/liturgia-home.js";
    script.async = false;
    document.body.appendChild(script);
    return () => { script.remove(); };
  }, []);
  return (
    <>
      <div ref={root} />
      {destaques ? createPortal(<DestaquesDaInicio />, destaques) : null}
      {coroa ? createPortal(<CoroaDaInicio />, coroa) : null}
      {administracao ? createPortal(<AdministracaoDaInicio />, administracao) : null}
    </>
  );
}
