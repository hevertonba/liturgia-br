"use client";

import { useEffect, useRef } from "react";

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
      <div class="search-box"><i class="fas fa-search"></i><input autocomplete="off" id="searchBox" oninput="filtrarAcervo()" placeholder="Pesquisar no acervo e no site..." type="text" aria-label="Pesquisar"/></div>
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
  <noscript><p style="padding:16px;border:1px solid var(--borda);border-radius:12px;margin-bottom:20px">Ative o JavaScript para ver a liturgia de hoje. Enquanto isso, acesse a <a href="https://liturgia-br.blogspot.com/p/liturgia.html" style="color:var(--liturgica);font-weight:600">Liturgia Diária completa</a>.</p></noscript>

  <section class="hero" style="margin-bottom:20px">
    <div class="hero-date" id="card-tempo-liturgico">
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
      <div class="reading-row"><strong>Evangelho</strong><p id="todayGospel">Carregando...</p><div class="gospel-actions"><button type="button" class="gospel-toggle" id="gospelToggle" aria-expanded="false" aria-controls="gospelPanel" onclick="toggleGospel(event)" disabled>Ler o Evangelho</button><button type="button" class="share-image-btn" onclick="shareLiturgiaImage(event)"><i class="fas fa-image"></i> Compartilhar como imagem</button></div><div class="gospel-panel" id="gospelPanel" hidden></div></div>
      <div class="readings-foot"><small id="todayLiturgicalSource">Fonte: CNBB · Liturgia.br</small><span class="foot-actions"><button type="button" class="icon-btn" id="shareLiturgia" aria-label="Compartilhar a liturgia de hoje" title="Compartilhar" onclick="shareLiturgia()"><i class="fas fa-share-nodes"></i></button><a class="today-link" id="todayLiturgiaLink" href="https://liturgia-br.blogspot.com/p/liturgia.html">Liturgia Completa <i class="fas fa-arrow-right"></i></a></span></div>
    </div>
  </section>

  <nav class="quick hp" aria-label="Acesso rápido">
    <a href="https://liturgia-br.blogspot.com/p/liturgia.html"><i class="fas fa-book-bible"></i><div><b>Liturgia Diária</b><span>A Palavra de Deus para hoje</span></div></a>
    <a href="https://liturgia-br.blogspot.com/p/santo-do-dia.html"><i class="fas fa-hands-praying"></i><div><b>Santo do Dia</b><span>A vida dos intercessores</span></div></a>
    <a href="https://liturgia-br.blogspot.com/p/vela-virtual.html"><i class="fas fa-fire-flame-curved"></i><div><b>Vela Virtual</b><span>Acenda uma chama de fé</span></div></a>
    <a href="https://liturgia-br.blogspot.com/p/musicas-para-missa.html"><i class="fas fa-music"></i><div><b>Músicas para Missa</b><span>Cantos para a celebração</span></div></a>
  </nav>

  <section class="hp" aria-labelledby="hojeTitulo">
    <div class="section-header"><h2 class="section-title" id="hojeTitulo"><i class="fas fa-church"></i> Hoje na Igreja</h2></div>
    <div class="today-row">
      <a class="today-card" href="https://liturgia-br.blogspot.com/p/santo-do-dia.html"><img id="homeSantoImg" alt="" loading="lazy" hidden/><div><small>Santo do Dia</small><b id="homeSantoNome">Buscando…</b><span id="homeSantoHistoria"></span><span>Ler a história →</span></div></a>
      <a class="today-card" href="https://liturgia-br.blogspot.com/p/rosario.html"><i class="fas fa-circle-dot"></i><div><small>Santo Rosário</small><b id="homeRosarioNome">Mistérios de hoje</b><span id="homeRosarioDesc"></span></div></a>
    </div>
  </section>

  <section class="hp">
    <div class="section-header"><h2 class="section-title"><i class="fas fa-calendar-days"></i> Próximas Festas Litúrgicas</h2></div>
    <div class="feasts-strip" id="feastsStrip"></div>
  </section>

  <section class="hp">
    <div class="section-header">
      <h2 class="section-title"><i class="far fa-clock"></i> Liturgia das Horas</h2>
      <p class="section-description">As horas canônicas santificam o dia, unindo a Igreja em oração perpétua. A hora em destaque é a atual.</p>
    </div>
    <div class="clock-grid" id="clockGrid">
      <div class="hour-card" data-start="0" data-end="6"><span class="hour-latin">Vigílias</span><span class="hour-pt">Madrugada</span><span class="hour-range">00:00 — 06:00</span><div class="hour-progress"><div class="hour-progress-fill"></div></div></div>
      <div class="hour-card" data-start="6" data-end="9"><span class="hour-latin">Laudes</span><span class="hour-pt">Manhã</span><span class="hour-range">06:00 — 09:00</span><div class="hour-progress"><div class="hour-progress-fill"></div></div></div>
      <div class="hour-card" data-start="9" data-end="12"><span class="hour-latin">Tércia</span><span class="hour-pt">Hora Terça</span><span class="hour-range">09:00 — 12:00</span><div class="hour-progress"><div class="hour-progress-fill"></div></div></div>
      <div class="hour-card" data-start="12" data-end="15"><span class="hour-latin">Sexta</span><span class="hour-pt">Meio-Dia</span><span class="hour-range">12:00 — 15:00</span><div class="hour-progress"><div class="hour-progress-fill"></div></div></div>
      <div class="hour-card" data-start="15" data-end="18"><span class="hour-latin">Noa</span><span class="hour-pt">Hora Nona</span><span class="hour-range">15:00 — 18:00</span><div class="hour-progress"><div class="hour-progress-fill"></div></div></div>
      <div class="hour-card" data-start="18" data-end="21"><span class="hour-latin">Vésperas</span><span class="hour-pt">Entardecer</span><span class="hour-range">18:00 — 21:00</span><div class="hour-progress"><div class="hour-progress-fill"></div></div></div>
      <div class="hour-card" data-start="21" data-end="24"><span class="hour-latin">Completas</span><span class="hour-pt">Noite</span><span class="hour-range">21:00 — 00:00</span><div class="hour-progress"><div class="hour-progress-fill"></div></div></div>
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
      <div class="footer-column"><h4>Liturgia</h4><a href="https://liturgia-br.blogspot.com/p/liturgia.html">Liturgia Diária</a><a href="https://liturgia-br.blogspot.com/p/ano-liturgico.html">Ano Litúrgico</a><a href="https://liturgia-br.blogspot.com/p/santa-missa.html">Estrutura da Missa</a></div>
      <div class="footer-column"><h4>Espiritualidade</h4><a href="https://liturgia-br.blogspot.com/p/santo-do-dia.html">Santo do Dia</a><a href="https://liturgia-br.blogspot.com/p/oracoes_11.html">Orações</a><a href="https://liturgia-br.blogspot.com/p/vela-virtual.html">Vela Virtual</a></div>
      <div class="footer-column"><h4>Música</h4><a href="https://liturgia-br.blogspot.com/p/musicas-para-missa.html">Músicas para Missa</a><a href="https://liturgia-br.blogspot.com/p/musica-sacra.html">Música Sacra</a><a href="https://www.cnbb.org.br/liturgia-diaria/" target="_blank" rel="noopener">Fonte oficial CNBB</a></div>
    </div>
    <nav class="footer-nav"><a href="https://liturgia-br.blogspot.com/p/sobre-nos.html">Sobre Nós</a><a href="https://liturgia-br.blogspot.com/p/politica-de-privacidade.html">Política de Privacidade</a><a href="https://liturgia-br.blogspot.com/p/termos-e-condicoes-gerais-de-uso.html">Termos de Uso</a></nav>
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
    <div id="widget-data" style="display:none"><h4 class="widget-titulo" id="widget-dia">Liturgia do Dia</h4><div class="widget-texto" id="widget-ref">Buscando Evangelho…</div><a class="widget-btn" href="https://liturgia-br.blogspot.com/p/liturgia.html">Ler Completa</a></div>
  </div>
</div>
<div class="widget-base widget-santo-lateral" id="widgetSanto">
  <button type="button" class="widget-header" aria-expanded="false" onclick="toggleWidget('widgetSanto')"><h4>Santo do Dia</h4><i class="fas fa-times"></i></button>
  <div class="widget-conteudo">
    <div id="widget-santo-loading" style="color:var(--texto-sub);font-size:.88rem;font-style:italic">Buscando Hagiografia…</div>
    <div id="widget-santo-data" style="display:none"><img alt="Santo do Dia" class="widget-santo-img" id="widget-santo-img" src=""/><h4 class="widget-titulo" id="widget-santo-nome" style="color:var(--texto)">Carregando…</h4><a class="widget-btn ouro" href="https://liturgia-br.blogspot.com/p/santo-do-dia.html">Ler História</a></div>
  </div>
</div>

<div class="yt-wrap" aria-hidden="true"><div id="youtube-audio-engine"></div></div>

<div class="now-strip" id="nowStrip" role="group" aria-label="Música sacra">
  <button class="btn-ctrl" aria-label="Anterior" onclick="previousVideo()"><i class="fas fa-backward-step"></i></button>
  <span id="nowTitle">Música sacra</span>
  <button class="btn-ctrl" aria-label="Próxima" onclick="nextVideo()"><i class="fas fa-forward-step"></i></button>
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
  </div>
</div>


`;

export default function Home() {
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!root.current) return;
    root.current.innerHTML = homepageMarkup;
    const script = document.createElement("script");
    script.src = "/liturgia-home.js";
    script.async = false;
    document.body.appendChild(script);
    return () => { script.remove(); };
  }, []);
  return <div ref={root} />;
}
