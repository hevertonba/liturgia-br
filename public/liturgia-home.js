
const $=id=>document.getElementById(id);
function escapeHtml(s){const d=document.createElement('div');d.textContent=s;return d.innerHTML}

/* ===== PLAYER (YouTube) =====
   O que tocar vem de /api/player, configurado pela administração (aba "Página inicial" do painel
   de Músicas para Missa). Se a configuração não chegar, toca a playlist de sempre. */
const PLAYER_PADRAO={modo:'playlist',playlist:'PLjn8M2LjejNSNzb4-9wHXJnvDLikiTT_z',faixas:[{video:'j0DWl2D4fOc',titulo:'Canto Gregoriano'}],aleatorio:false,rotulo:'Canto Gregoriano'};
let ytPlayer,playerConfig=null,titulosDasFaixas={};
const configDoPlayer=fetch('/api/player').then(r=>r.ok?r.json():PLAYER_PADRAO).catch(()=>PLAYER_PADRAO);
function embaralhar(l){const a=[...l];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function onYouTubeIframeAPIReady(){
  configDoPlayer.then(cfg=>{
    playerConfig=cfg||PLAYER_PADRAO;
    const rotulo=playerConfig.rotulo||PLAYER_PADRAO.rotulo;
    tituloDoPlayer(rotulo);
    let videoId,playerVars={autoplay:0,loop:1,rel:0,playsinline:1};
    if(playerConfig.modo==='faixas'&&playerConfig.faixas&&playerConfig.faixas.length){
      const faixas=playerConfig.aleatorio?embaralhar(playerConfig.faixas):playerConfig.faixas;
      titulosDasFaixas=Object.fromEntries(faixas.filter(f=>f.titulo).map(f=>[f.video,f.titulo]));
      videoId=faixas[0].video;
      playerVars.playlist=faixas.map(f=>f.video).join(',');
    }else{
      /* Os Mix do YouTube (RD + vídeo) nascem de um vídeo e começam por ele; as playlists, pela primeira faixa. */
      videoId=(/^RD([\w-]{11})$/.exec(playerConfig.playlist||'')||[])[1];
      playerVars.listType='playlist';playerVars.list=playerConfig.playlist||PLAYER_PADRAO.playlist;
    }
    ytPlayer=new YT.Player('youtube-audio-engine',{height:'100%',width:'100%',videoId,playerVars,
      events:{onReady:()=>{if(playerConfig.aleatorio&&playerConfig.modo!=='faixas'&&ytPlayer.setShuffle)ytPlayer.setShuffle(true)},onStateChange:onPlayerStateChange}});
  });
}
function tituloDoPlayer(t){['playerTitle','nowTitle','videoTitle'].forEach(id=>{if($(id))$(id).textContent=t})}
/* O vídeo fica sempre no mesmo lugar da página: minimizar só o tira da tela, e a música continua.
   A escolha de minimizar vale para as próximas visitas. */
function mostrarVideo(abrir,lembrar=true){
  const foco=$('videoCard').contains(document.activeElement)||document.activeElement?.closest('.js-mostrar-video');
  $('videoCard').inert=!abrir;
  document.body.classList.toggle('video-aberto',abrir);
  if(lembrar)try{localStorage.setItem('liturgia:video',abrir?'1':'0')}catch(e){}
  if(foco)(abrir?$('videoMinimizar'):[...document.querySelectorAll('.js-mostrar-video')].find(b=>b.offsetParent)||$('main-play-btn')).focus();
}
function abrirNoYoutube(a){
  if(!ytPlayer||!ytPlayer.getVideoData)return;
  const id=(ytPlayer.getVideoData()||{}).video_id,s=Math.floor(ytPlayer.getCurrentTime()||0);
  if(!id)return;
  const lista=playerConfig.modo!=='faixas'&&playerConfig.playlist;
  a.href='https://www.youtube.com/watch?v='+id+(lista?'&list='+lista:'')+(s>5?'&t='+s+'s':'');
  ytPlayer.pauseVideo();
}
function togglePlayPause(){
  if(!ytPlayer||!ytPlayer.getPlayerState)return;
  if(ytPlayer.getPlayerState()===YT.PlayerState.PLAYING){ytPlayer.pauseVideo();return}
  let minimizado=false;try{minimizado=localStorage.getItem('liturgia:video')==='0'}catch(e){}
  if(!minimizado)mostrarVideo(true,false);
  ytPlayer.playVideo();
}
function nextVideo(){ytPlayer&&ytPlayer.nextVideo&&ytPlayer.nextVideo()}
function previousVideo(){ytPlayer&&ytPlayer.previousVideo&&ytPlayer.previousVideo()}
function onPlayerStateChange(e){
  const playing=e.data===YT.PlayerState.PLAYING;
  document.querySelectorAll('.js-play-icon').forEach(i=>{i.className=(playing?'fas fa-pause':'fas fa-play')+' js-play-icon'});
  $('liturgia-player').classList.toggle('playing',playing);
  document.body.classList.toggle('audio-on',playing||e.data===YT.PlayerState.PAUSED);
  if(playing){const v=ytPlayer.getVideoData();const t=v&&(titulosDasFaixas[v.video_id]||v.title);if(t)tituloDoPlayer(t)}
}
(function(){const t=document.createElement('script');t.src='https://www.youtube.com/iframe_api';document.head.appendChild(t)})();

/* ===== TEMA ===== */
function applyTheme(dark){
  document.documentElement.setAttribute('data-theme',dark?'dark':'light');
  $('darkIcon').className=dark?'fas fa-sun':'fas fa-moon';
  $('darkToggle').classList.toggle('active',dark);
  try{localStorage.setItem('liturgia_theme',dark?'dark':'light')}catch(e){}
}
function toggleDark(){applyTheme(document.documentElement.getAttribute('data-theme')!=='dark')}

/* ===== ACERVO ===== */
/* Para adicionar ou remover uma página, edite apenas esta lista: ['Nome', '/p/pagina.html'].
   Grupos sem links são ignorados automaticamente. */
const ACERVO=[
  {titulo:'Fundamentos',links:[
    ['Início','/'],['Publicações','/publicacoes'],['A Igreja Católica','/igreja-catolica'],['Os Sacramentos','/sacramentos'],
    ['Os Santos','/santo-do-dia'],['O Ano Litúrgico','/ano-liturgico'],['Doutrina Social da Igreja','/dsi'],
    ['Latim Litúrgico','/latim'],['Apologética','/apologetica']]},
  {titulo:'A Santa Missa',links:[
    ['A Eucaristia','/eucaristia'],['Estrutura da Missa','/santa-missa'],['Missal Romano','/missal-romano'],
    ['Livros Litúrgicos','/livros-liturgicos'],['Objetos Sagrados','/objetos-liturgicos'],['Vestes Litúrgicas','/vestes'],
    ['Posições e Gestos','/posicoes-liturgicas'],['Símbolos','/simbolos-liturgicos']]},
  {titulo:'Espiritualidade',links:[
    ['Bíblia','/biblia'],['Plano de Leitura','/plano-de-leitura'],['Liturgia Diária','/liturgia'],['Liturgia das Horas','/liturgia-das-horas'],['Ordinário das Horas','/liturgia-das-horas/ordinario'],['Guia de Confissão','/confissao'],
    ['Lectio Divina','/lectio-divina'],['Orações','/oracoes'],['O Santo Rosário','/rosario'],['Novenas','/novenas'],['Coroa do Advento','/coroa-do-advento'],['Indulgências','/indulgencias'],['Via Sacra','/via-sacra'],['Lembretes de Oração','/lembretes']]},
  {titulo:'Música',links:[['Músicas para Missa','/musicas-para-missa'],['Música Sacra','/musica-sacra']]},
  {titulo:'Comunidade',links:[['Comunidade','/comunidade'],['Vela Virtual','/vela-virtual'],['Intenções da Missa','/intencoes-da-missa'],['Apoie o site','/apoie']]},
  {titulo:'Governo da Igreja',links:[
    ['Ministério Petrino','/ministerio-petrino'],['O Conclave','/conclave'],['O Episcopado','/episcopado'],
    ['A Igreja Local','/igreja-local'],['Papa Leão XIV','/papa-leao-xiv']]}
];
function renderAcervo(){
  const box=$('linkContainer');box.innerHTML='';
  const st=document.createElement('div');st.id='searchStatus';st.className='search-status';box.appendChild(st);
  ACERVO.forEach(g=>{
    const links=(g.links||[]).filter(l=>l&&l[0]&&l[1]);
    if(!links.length)return;
    const grp=document.createElement('div');grp.className='cat-group';
    const h=document.createElement('h3');h.textContent=g.titulo;grp.appendChild(h);
    const ul=document.createElement('ul');
    links.forEach(([nome,href])=>{
      const li=document.createElement('li'),a=document.createElement('a');
      a.href=/^https?:/.test(href)?href:href;a.textContent=nome;li.appendChild(a);ul.appendChild(li);
    });
    grp.appendChild(ul);box.appendChild(grp);
  });
  const vz=document.createElement('p');vz.id='acervoVazio';vz.className='acervo-vazio';vz.hidden=true;box.appendChild(vz);
}
function toggleAcervo(force){
  const d=$('acervoDrawer'),open=typeof force==='boolean'?force:!d.classList.contains('is-open');
  d.classList.toggle('is-open',open);
  [$('btnAcervoMenu'),$('bbAcervo')].forEach(b=>{b.classList.toggle(b.id==='bbAcervo'?'on':'active',open);b.setAttribute('aria-expanded',String(open))});
}
/* Busca sem diferenciar acentos: "oracoes" encontra "Orações" */
const norm=s=>String(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
function filtrarAcervo(){
  const term=$('searchBox').value.trim(),f=norm(term);
  toggleAcervo(f.length>0);
  let total=0;
  document.querySelectorAll('.cat-group').forEach(g=>{
    let hit=false;
    g.querySelectorAll('li').forEach(li=>{const m=!f||norm(li.textContent).includes(f);li.style.display=m?'':'none';if(m){hit=true;total++}});
    g.style.display=hit?'':'none';
  });
  const siteUrl=`/busca?q=${encodeURIComponent(term)}`;
  $('searchStatus').innerHTML=term&&total?`Resultados do acervo para <strong>“${escapeHtml(term)}”</strong> · <a href="${siteUrl}">buscar em todo o site (orações, cantos, santos, Bíblia) →</a>`:'';
  const vz=$('acervoVazio');vz.hidden=!(term&&total===0);
  vz.innerHTML=term&&total===0?`Nenhuma página do acervo corresponde a “${escapeHtml(term)}”. <a href="${siteUrl}">Buscar em orações, cantos, santos e na Bíblia →</a>`:'';
}
/* Enter: abre a única página do acervo encontrada; senão, a busca em todo o site */
function setupBusca(){
  $('searchBox').addEventListener('keydown',e=>{
    if(e.key!=='Enter')return;
    const t=e.target.value.trim();if(!t)return;
    const vis=[...document.querySelectorAll('.cat-group li')].filter(li=>li.style.display!=='none');
    if(vis.length===1)location.href=vis[0].querySelector('a').href;
    else location.href=`/busca?q=${encodeURIComponent(t)}`;
  });
}
document.addEventListener('keydown',e=>{if(e.key==='Escape'){toggleAcervo(false);fecharModalOracao(true)}});
document.addEventListener('click',e=>{
  if(!$('acervoDrawer').contains(e.target)&&!e.target.closest('.js-acervo,.search-box'))toggleAcervo(false);
  ['widgetLiturgia','widgetSanto'].forEach(id=>{const w=$(id);if(w.classList.contains('aberto')&&!w.contains(e.target)&&!e.target.closest('.fab-btn,.bb-btn'))toggleWidget(id,false)});
});
function toggleWidget(id,force){
  const w=$(id),open=w.classList.toggle('aberto',typeof force==='boolean'?force:undefined);
  w.querySelector('.widget-header').setAttribute('aria-expanded',String(open));
}

/* ===== MODO ORAÇÃO & PWA ===== */
function togglePrayerMode(){
  mostrarVideo(false,false);
  const on=document.body.classList.toggle('prayer-mode'),b=$('prayerModeBtn');
  b.setAttribute('aria-pressed',String(on));
  b.setAttribute('aria-label',on?'Sair do modo oração':'Entrar no modo oração');
  b.title=on?'Sair do modo oração':'Modo oração';
  b.querySelector('i').className=on?'fas fa-arrow-left':'fas fa-hands-praying';
  try{localStorage.setItem('liturgia_prayer_mode',on?'1':'0')}catch(e){}
}
let deferredInstall=null;
function setupInstall(){
  window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();deferredInstall=e;$('installHomeBtn').hidden=false});
  $('installHomeBtn').onclick=async()=>{
    if(!deferredInstall){alert('Use o menu do navegador e escolha “Adicionar à tela inicial”.');return}
    deferredInstall.prompt();await deferredInstall.userChoice;deferredInstall=null;$('installHomeBtn').hidden=true;
  };
}

/* ===== ANO LITÚRGICO ===== */
function getEaster(y){
  const f=Math.floor,G=y%19,C=f(y/100),H=(C-f(C/4)-f((8*C+13)/25)+19*G+15)%30,
  I=H-f(H/28)*(1-f(29/(H+1))*f((21-G)/11)),J=(y+f(y/4)+I+2-C+f(C/4))%7,L=I-J,
  m=3+f((L+40)/44),d=L+28-31*f(m/4);
  return new Date(y,m-1,d);
}
function getAdventStart(y){
  const n=new Date(y,11,25),dow=n.getDay(),a=new Date(n);
  a.setDate(n.getDate()-(dow===0?28:dow+21));return a;
}
/* Brasil: Epifania no domingo entre 2 e 8 de janeiro; Batismo do Senhor encerra o Natal */
function getEpiphany(y){const d=new Date(y,0,2);d.setDate(2+((7-d.getDay())%7));return d}
function getBaptism(y){const e=getEpiphany(y),b=new Date(e);b.setDate(e.getDate()+(e.getDate()>=7?1:7));return b}
function getLiturgicalInfo(date){
  const y=date.getFullYear(),easter=getEaster(y),
  ash=new Date(easter);ash.setDate(easter.getDate()-46);
  const pent=new Date(easter);pent.setDate(easter.getDate()+49);
  const d=new Date(date);d.setHours(0,0,0,0);
  if(d<=getBaptism(y))return{season:'Tempo do Natal',color:'#b8860b',colorRgb:'184,134,11'};
  if(d>=ash&&d<easter)return{season:'Quaresma',color:'#6a0dad',colorRgb:'106,13,173'};
  if(d>=easter&&d<=pent)return{season:'Tempo Pascal',color:'#b8860b',colorRgb:'184,134,11'};
  if(d>=getAdventStart(y)&&d<new Date(y,11,25))return{season:'Advento',color:'#6a0dad',colorRgb:'106,13,173'};
  if(d>=new Date(y,11,25))return{season:'Tempo do Natal',color:'#b8860b',colorRgb:'184,134,11'};
  return{season:'Tempo Comum',color:'#2e7d32',colorRgb:'46,125,50'};
}
function setLitColor(c,rgb){
  const tm=document.querySelector('meta[name=theme-color]');if(tm)tm.setAttribute('content',c);
  document.documentElement.style.setProperty('--liturgica',c);
  document.documentElement.style.setProperty('--liturgica-rgb',rgb);
}

/* ===== FESTAS ===== */
function buildFeasts(y,easter){
  const add=(base,n)=>{const d=new Date(base);d.setDate(base.getDate()+n);return d};
  const e2=getEaster(y+1);
  return[
    {name:'Epifania',date:getEpiphany(y)},{name:'Batismo do Senhor',date:getBaptism(y)},
    {name:'Cinzas',date:add(easter,-46)},{name:'Domingo de Ramos',date:add(easter,-7)},
    {name:'Páscoa',date:easter},{name:'Ascensão do Senhor',date:add(easter,42)},
    {name:'Pentecostes',date:add(easter,49)},{name:'Santíssima Trindade',date:add(easter,56)},
    {name:'Corpus Christi',date:add(easter,60)},{name:'Sagrado Coração',date:add(easter,68)},
    {name:'Assunção de Nossa Senhora',date:new Date(y,7,15)},
    {name:'Nossa Sra. Aparecida',date:new Date(y,9,12)},{name:'Todos os Santos',date:new Date(y,10,1)},
    {name:'Cristo Rei',date:add(getAdventStart(y),-7)},{name:'Advento',date:getAdventStart(y)},
    {name:'Imaculada Conceição',date:new Date(y,11,8)},{name:'Natal',date:new Date(y,11,25)},
    {name:'Epifania',date:getEpiphany(y+1)},{name:'Batismo do Senhor',date:getBaptism(y+1)},
    {name:'Cinzas '+(y+1),date:add(e2,-46)},{name:'Páscoa '+(y+1),date:e2}
  ];
}
function renderFeasts(){
  const now=new Date();now.setHours(0,0,0,0);
  const up=buildFeasts(now.getFullYear(),getEaster(now.getFullYear())).filter(f=>f.date>=now).sort((a,b)=>a.date-b.date).slice(0,8);
  const strip=$('feastsStrip');strip.innerHTML='';
  up.forEach(f=>{
    const diff=Math.round((f.date-now)/864e5),label=diff===0?'Hoje!':diff===1?'Amanhã':diff+' dias';
    const el=document.createElement('a');el.className='feast-chip';el.href=liturgyDayUrl(f.date);el.setAttribute('aria-label',`${f.name}, ${f.date.toLocaleDateString('pt-BR')}: abrir liturgia do dia`);
    el.innerHTML=`<div class="feast-days">${diff===0?'✦':diff}</div><div class="feast-info"><span class="feast-name">${escapeHtml(f.name)}</span><span class="feast-date">${f.date.toLocaleDateString('pt-BR',{day:'2-digit',month:'short'})} · ${label}</span></div>`;
    strip.appendChild(el);
  });
  if(up.length){
    const n=up[0],diff=Math.round((n.date-now)/864e5);
    $('countdownMain').innerHTML=diff===0?`✦ Hoje: <strong>${n.name}</strong>`:`<strong>${diff}</strong> ${diff===1?"dia":"dias"} para <strong>${n.name}</strong>`;
  }
}

/* ===== HORAS ===== */
function updateClock(){
  const n=new Date(),m=n.getHours()*60+n.getMinutes(),g=$('clockGrid');
  document.querySelectorAll('.hour-card').forEach(c=>{
    const s=c.dataset.start*60,e=c.dataset.end*60,fill=c.querySelector('.hour-progress-fill'),on=m>=s&&m<e;
    c.classList.toggle('is-active',on);fill.style.width=on?((m-s)/(e-s)*100)+'%':'0%';
    if(on&&!c.dataset.seen&&g.scrollWidth>g.clientWidth){c.dataset.seen='1';g.scrollLeft=c.offsetLeft-(g.clientWidth-c.offsetWidth)/2}
  });
}

/* ===== LITURGIA DE HOJE (API) ===== */
const LIT_API='https://liturgia.up.railway.app/v2/',LIT_CK='liturgia_home_cache_v1';
const litUrl=d=>`${LIT_API}?dia=${d.getDate()}&mes=${d.getMonth()+1}&ano=${d.getFullYear()}`;
const dayKey=d=>`${d.getFullYear()}-${d.getMonth()+1}-${d.getDate()}`;
const isoDay=d=>{const z=n=>String(n).padStart(2,'0');return `${d.getFullYear()}-${z(d.getMonth()+1)}-${z(d.getDate())}`};
const liturgyDayUrl=d=>`/liturgia?data=${isoDay(d)}`;
let litNow=null,litPromise=null;

/* Remove tags e decodifica entidades (&#8212; &amp; &nbsp; ...) sem executar HTML */
function cleanText(s){
  const dec=x=>{const t=document.createElement('textarea');t.innerHTML=x;return t.value};
  let v=String(s==null?'':s).replace(/<br\s*\/?>/gi,' ').replace(/<[^>]*>/g,' ');
  v=dec(v);
  if(/&(#\d+|#x[0-9a-f]+|[a-z]+);/i.test(v))v=dec(v);
  return v.replace(/\u00a0/g,' ').replace(/\s+/g,' ').trim();
}
function readingItems(data,keys){
  const L=data&&data.leituras;if(!L)return[];
  for(const k of [].concat(keys)){const v=L[k];if(Array.isArray(v)&&v.length)return v;if(v&&!Array.isArray(v))return[v]}
  return[];
}
function setReading(id,data,keys,withRefrao){
  const el=$(id),row=el.closest('.reading-row'),items=readingItems(data,keys);
  if(!items.length){
    if(row.dataset.optional){row.hidden=true;return}
    el.textContent='Não informado.';return;
  }
  row.hidden=false;el.textContent='';
  const refs=items.map(i=>cleanText(i.referencia)).filter(Boolean);
  const ref=document.createElement('span');ref.className='ref';ref.textContent=refs.join(' · ')||'Não informado.';el.appendChild(ref);
  if(withRefrao){
    const rf=cleanText(items[0].refrao);
    if(rf){const r=document.createElement('span');r.className='refrao';r.textContent=rf;el.appendChild(r)}
  }
}
function apiColor(name){
  const n=(name||'').toLowerCase();
  if(n.includes('vermelho'))return['#a52a2a','165,42,42'];
  if(n.includes('roxo')||n.includes('violeta'))return['#70439a','112,67,154'];
  if(n.includes('rosa'))return['#b96d83','185,109,131'];
  if(n.includes('branco')||n.includes('dourado'))return['#b8860b','184,134,11'];
  if(n.includes('preto'))return['#343434','52,52,52'];
  return['#2e7d32','46,125,50'];
}
/* 24 de dezembro: até as Vésperas (18h) ainda é Advento (roxo). A v2 só devolve a Missa da Noite,
   por isso a Missa da manhã vem da v3, convertida para o mesmo formato da v2. */
const MISSA_MANHA_24='missa-da-manha-natal-do-senhor';
const ehManhaDe24=d=>d.getMonth()===11&&d.getDate()===24&&d.getHours()<18;
const litKey=d=>dayKey(d)+(ehManhaDe24(d)?'-manha':'');
function missaDaManhaDe24(resposta){
  const c=((resposta&&resposta.celebracoes)||[]).find(x=>x.id===MISSA_MANHA_24);
  if(!c)throw new Error('Missa da manhã indisponível');
  const de=tipo=>(c.leituras||[]).filter(l=>l.tipo===tipo).flatMap(l=>l.opcoes||[]);
  return{liturgia:'Missa da manhã (Advento — 24 de dezembro)',cor:c.cor||'Roxo',celebracao:c.id,
    leituras:{primeiraLeitura:de('leitura'),salmo:de('salmo'),segundaLeitura:[],evangelho:de('evangelho')}};
}
/* Uma única consulta por dia, compartilhada entre a home e o widget */
function getLiturgy(){
  const now=new Date(),key=litKey(now),manha=ehManhaDe24(now);
  if(litPromise&&litPromise.key===key)return litPromise.p;
  const p=(async()=>{
    let c=null;try{c=JSON.parse(localStorage.getItem(LIT_CK)||'null')}catch(e){}
    if(c&&c.key===key&&c.data)return{data:c.data,at:c.at,stale:false};
    try{
      const ctl=new AbortController(),to=setTimeout(()=>ctl.abort(),12000);
      const r=await fetch(manha?litUrl(now).replace('/v2/','/v3/'):litUrl(now),{signal:ctl.signal});clearTimeout(to);
      if(!r.ok)throw new Error('API');
      const bruto=await r.json(),data=manha?missaDaManhaDe24(bruto):bruto;
      try{localStorage.setItem(LIT_CK,JSON.stringify({key,data,at:Date.now()}))}catch(e){}
      return{data,at:Date.now(),stale:false};
    }catch(e){
      if(c&&c.data&&!(manha&&c.key===dayKey(now)))return{data:c.data,at:c.at,stale:true};
      throw e;
    }
  })();
  litPromise={key,p};p.catch(()=>{litPromise=null});
  return p;
}
function renderHomeLiturgy(data,at,stale){
  litNow=data;
  const cel=cleanText(data.liturgia)||'Celebração do dia',color=cleanText(data.cor)||'Verde',p=apiColor(color);
  setLitColor(p[0],p[1]);
  $('homeCelebration').textContent=cel;
  $('homeCelebrationMeta').textContent=`Cor litúrgica: ${color}`;
  $('litSeason').textContent=cel.includes('Advento')?'Advento':cel.includes('Páscoa')?'Tempo Pascal':cel.includes('Natal')?'Tempo do Natal':getLiturgicalInfo(new Date()).season;
  $('todayLiturgicalColor').innerHTML=`<i class="fas fa-circle"></i> ${escapeHtml(color)}`;
  setReading('todayFirstReading',data,'primeiraLeitura',false);
  setReading('todayPsalm',data,'salmo',true);
  setReading('todaySecondReading',data,['segundaLeitura','segunda_leitura'],false);
  setReading('todayGospel',data,'evangelho',false);
  const gospel=readingItems(data,'evangelho')[0],toggle=$('gospelToggle'),panel=$('gospelPanel');
  toggle.disabled=!gospel||!cleanText(gospel.texto);
  const ouvir=$('gospelListen');if(ouvir){ouvir.hidden=!('speechSynthesis' in window);ouvir.disabled=toggle.disabled}
  panel.textContent=gospel?`${cleanText(gospel.titulo)}\n\n${cleanText(gospel.texto)}`:'';
  panel.hidden=true;toggle.setAttribute('aria-expanded','false');toggle.textContent='Ler o Evangelho';
  const dayUrl=liturgyDayUrl(new Date())+(data.celebracao?'&celebracao='+encodeURIComponent(data.celebracao):'');$('todayLiturgiaLink').href=dayUrl;
  $('todayLiturgia').dataset.dayLink=dayUrl;
  const dt=new Date(at||Date.now());
  $('todayLiturgicalSource').textContent=stale?`Sem conexão — último dado salvo em ${dt.toLocaleDateString('pt-BR')}.`:`Fonte: CNBB · atualizado em ${dt.toLocaleDateString('pt-BR')} às ${dt.toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'})}`;
  document.querySelector('.hero-readings').classList.toggle('is-stale',!!stale);
  $('todayLiturgia').setAttribute('aria-busy','false');
}
function loadHomeLiturgy(){
  return getLiturgy().then(r=>renderHomeLiturgy(r.data,r.at,r.stale)).catch(()=>{
    $('todayLiturgicalColor').textContent='Indisponível agora';
    $('todayFirstReading').textContent='Consulte a Liturgia Diária completa.';
    $('todayPsalm').textContent='—';$('todayGospel').textContent='—';
    $('todayLiturgicalSource').textContent='Não foi possível consultar a liturgia agora. Tentaremos de novo ao reconectar.';
    $('todayLiturgia').setAttribute('aria-busy','false');
  });
}
function shareLiturgia(){
  const ev=readingItems(litNow,'evangelho')[0],d=new Date();
  const txt=`Liturgia de hoje — ${d.toLocaleDateString('pt-BR',{weekday:'long',day:'numeric',month:'long'})}\n${cleanText(litNow&&litNow.liturgia)||'Liturgia Diária'}${ev?'\nEvangelho: '+cleanText(ev.referencia):''}`;
  const url=window.location.origin+'/liturgia';
  if(navigator.share){navigator.share({title:'Liturgia.br',text:txt,url}).catch(()=>{});return}
  window.open('https://wa.me/?text='+encodeURIComponent(txt+'\n'+url),'_blank','noopener');
}
/* Evangelho em voz alta, com a voz do próprio aparelho (nada é enviado a servidores). */
let falandoEvangelho=0;
function estadoOuvir(on){const b=$('gospelListen');if(!b)return;b.setAttribute('aria-pressed',String(on));b.classList.toggle('on',on);b.querySelector('span').textContent=on?'Parar':'Ouvir';b.querySelector('i').className=on?'fas fa-stop':'fas fa-headphones'}
function frasesParaFala(t){const out=[];String(t).replace(/\s+/g,' ').split(/(?<=[.!?;:])\s+/).forEach(f=>{while(f.length>220){const i=Math.max(f.lastIndexOf(', ',220),f.lastIndexOf(' ',200))+1||220;out.push(f.slice(0,i));f=f.slice(i)}if(f.trim())out.push(f.trim())});return out}
function ouvirEvangelho(e){
  if(e)e.stopPropagation();
  if(!('speechSynthesis' in window))return;
  if(falandoEvangelho){falandoEvangelho=0;speechSynthesis.cancel();estadoOuvir(false);return}
  const ev=readingItems(litNow,'evangelho')[0];if(!ev||!cleanText(ev.texto))return;
  if(ytPlayer&&ytPlayer.getPlayerState&&ytPlayer.getPlayerState()===YT.PlayerState.PLAYING)ytPlayer.pauseVideo();
  const vozes=speechSynthesis.getVoices().filter(v=>/^pt[-_]BR/i.test(v.lang));
  const voz=vozes.find(v=>/google|francisca|luciana|thalita|natural|online/i.test(v.name))||vozes[0]||null;
  const id=++falandoEvangelho;
  const frases=frasesParaFala(`${cleanText(ev.titulo)||'Evangelho'}. ${cleanText(ev.referencia)}. ${cleanText(ev.texto)} Palavra da Salvação.`);
  let i=0;
  const prox=()=>{if(id!==falandoEvangelho)return;if(i>=frases.length){falandoEvangelho=0;estadoOuvir(false);return}
    const u=new SpeechSynthesisUtterance(frases[i++]);u.lang='pt-BR';if(voz)u.voice=voz;u.rate=Number(localStorage.getItem('liturgia:voz:velocidade'))||1;
    u.onend=prox;u.onerror=ev2=>{if(ev2.error!=='interrupted'&&ev2.error!=='canceled')prox()};speechSynthesis.speak(u)};
  speechSynthesis.cancel();estadoOuvir(true);prox();
}
if('speechSynthesis' in window){speechSynthesis.getVoices();window.addEventListener('pagehide',()=>speechSynthesis.cancel())}
function toggleGospel(e){if(e)e.stopPropagation();const p=$('gospelPanel'),b=$('gospelToggle');if(!p.textContent)return;p.hidden=!p.hidden;b.setAttribute('aria-expanded',String(!p.hidden));b.textContent=p.hidden?'Ler o Evangelho':'Fechar Evangelho'}
$('todayLiturgia').addEventListener('click',e=>{if(e.target.closest('button,a'))return;location.href=$('todayLiturgia').dataset.dayLink||liturgyDayUrl(new Date())});
$('todayLiturgia').addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&!e.target.closest('button,a')){e.preventDefault();location.href=$('todayLiturgia').dataset.dayLink||liturgyDayUrl(new Date())}});
$('todayLiturgia').setAttribute('tabindex','0');$('todayLiturgia').setAttribute('role','link');
async function shareLiturgiaImage(e){if(e)e.stopPropagation();const ev=readingItems(litNow,'evangelho')[0],d=new Date();if(!ev){alert('Aguarde o carregamento da liturgia para criar o cartão.');return}
 const W=1080,H=1350,c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d'),color=getComputedStyle(document.documentElement).getPropertyValue('--liturgica').trim()||'#2e7d32';
 x.fillStyle='#f7f5f0';x.fillRect(0,0,W,H);x.fillStyle=color;x.fillRect(0,0,W,28);x.strokeStyle='#e2ddd6';x.lineWidth=3;x.strokeRect(42,52,W-84,H-104);
 x.textAlign='center';x.fillStyle='#8a6d1f';x.font='600 34px Georgia';x.fillText('LITURGIA.BR',W/2,150);
 x.fillStyle='#1a1714';x.font='500 58px Georgia';x.fillText(d.toLocaleDateString('pt-BR',{weekday:'long'}),W/2,275);x.fillStyle=color;x.font='700 48px Arial';x.fillText(d.toLocaleDateString('pt-BR',{day:'numeric',month:'long',year:'numeric'}),W/2,355);
 x.fillStyle='#6b6560';x.font='600 30px Arial';x.fillText('COR LITÚRGICA',W/2,490);x.fillStyle=color;x.font='700 46px Georgia';x.fillText(cleanText(litNow&&litNow.cor)||'Litúrgica',W/2,555);
 x.fillStyle='#8a6d1f';x.font='600 30px Arial';x.fillText('EVANGELHO',W/2,700);x.fillStyle='#1a1714';x.font='700 52px Georgia';const ref=cleanText(ev.referencia)||'Evangelho do dia';const words=ref.split(' ');let lines=[''];for(const word of words){const i=lines.length-1,test=lines[i]?lines[i]+' '+word:word;if(x.measureText(test).width>850)lines.push(word);else lines[i]=test}lines.forEach((line,i)=>x.fillText(line,W/2,790+i*65));
 x.fillStyle='#6b6560';x.font='italic 30px Georgia';x.fillText('“A tua palavra é lâmpada para os meus pés.”',W/2,1030);x.font='500 24px Arial';x.fillText('liturgia.br',W/2,1160);
 const blob=await new Promise(resolve=>c.toBlob(resolve,'image/png'));if(!blob){alert('Não foi possível gerar a imagem.');return}const file=new File([blob],`liturgia-${isoDay(d)}.png`,{type:'image/png'});const shareData={title:'Liturgia do dia · Liturgia.br',text:`Evangelho: ${ref}`,files:[file]};
 if(navigator.canShare&&navigator.canShare({files:[file]})){try{await navigator.share(shareData);return}catch(err){if(err.name==='AbortError')return}}
 const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=file.name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);alert('Cartão baixado. Agora você pode publicá-lo no Instagram ou no status.');
}

/* ===== ÚLTIMAS PUBLICAÇÕES (sistema próprio, /api/publicacoes) ===== */
function optimizeImageUrl(u){
  if(!u)return 'https://dummyimage.com/800x500/e2ddd6/888&text=Artigo';
  return /blogspot|blogger|ggpht|googleusercontent/.test(u)?u.replace(/\/s\d+(-c)?\//,'/w800-h500-c/').replace(/=[swh]\d+[^/]*$/,'=w800-h500-c'):u;
}
const MAX_POSTS=12;
function renderPosts(posts){
  const box=$('latestPostsFeed');box.innerHTML='';
  if(!posts.length){box.innerHTML='<div style="color:var(--texto-sub);font-style:italic;padding:40px;text-align:center;width:100%">Em breve, novas publicações.</div>';return}
  posts.slice(0,MAX_POSTS).forEach(p=>{
    const link=new URL(p.url,location.origin).href;
    const date=new Date(p.data).toLocaleDateString('pt-BR',{day:'2-digit',month:'short',year:'numeric'});
    const card=document.createElement('article');card.className='feed-card';
    card.innerHTML=`<a class="feed-link"></a><img class="feed-img" alt="" loading="lazy" width="800" height="500"/><div class="feed-conteudo"><div class="feed-meta"><span class="feed-tag"></span><span></span></div><h3 class="feed-title"></h3><p class="feed-snippet"></p><div class="feed-footer"><span class="feed-readmore">Ler artigo →</span><span class="share"><button type="button" data-share="wpp" aria-label="Compartilhar no WhatsApp"><i class="fab fa-whatsapp"></i></button><button type="button" data-share="copy" aria-label="Copiar link"><i class="fas fa-link"></i></button></span></div></div>`;
    const a=card.querySelector('.feed-link');a.href=p.url;a.setAttribute('aria-label',p.titulo);
    card.querySelector('.feed-img').src=optimizeImageUrl(p.capa);
    card.querySelector('.feed-tag').textContent=p.marcador||'Artigo';
    card.querySelector('.feed-meta span:last-child').textContent=date;
    card.querySelector('.feed-title').textContent=p.titulo;
    card.querySelector('.feed-snippet').textContent=(p.resumo||'').substring(0,120)+'…';
    card.dataset.url=link;card.dataset.title=p.titulo;
    box.appendChild(card);
  });
}
$('latestPostsFeed').addEventListener('click',e=>{
  const b=e.target.closest('[data-share]');if(!b)return;
  const c=b.closest('.feed-card'),url=c.dataset.url,title=c.dataset.title;
  if(b.dataset.share==='wpp'){window.open('https://wa.me/?text='+encodeURIComponent(title+'\n'+url),'_blank','noopener')}
  else if(navigator.clipboard){navigator.clipboard.writeText(url).then(()=>{const i=b.querySelector('i');i.className='fas fa-check';setTimeout(()=>i.className='fas fa-link',2000)})}
});
function loadLatestPosts(){
  fetch('/api/publicacoes?limite=12').then(r=>{if(!r.ok)throw new Error('publicações');return r.json()})
    .then(j=>renderPosts(j.publicacoes||[]))
    .catch(()=>{$('latestPostsFeed').innerHTML='<div style="color:var(--texto-sub);font-style:italic;padding:40px;text-align:center;width:100%">Não foi possível carregar os artigos no momento.</div>'});
}
/* Acesso discreto ao painel: 5 toques seguidos no lema do rodapé. */
(function(){const m=document.querySelector('.site-footer .motto, footer .motto');if(!m)return;let n=0,t=0;m.addEventListener('click',()=>{const a=Date.now();n=a-t<700?n+1:1;t=a;if(n>=5){n=0;location.href='/painel/publicacoes'}})})();
function scrollFeed(dir){$('latestPostsFeed').scrollBy({left:dir*600,behavior:'smooth'})}

/* ===== WIDGETS ===== */
function carregarWidgetLiturgia(){
  return getLiturgy().then(({data})=>{
    $('widget-loading').style.display='none';$('widget-data').style.display='block';
    const cel=cleanText(data.liturgia);if(cel)$('widget-dia').textContent=cel;
    const ev=readingItems(data,'evangelho')[0],ref=ev&&cleanText(ev.referencia);
    document.querySelector('#widget-data .widget-btn').href=data.celebracao?liturgyDayUrl(new Date())+'&celebracao='+encodeURIComponent(data.celebracao):'/liturgia';
    $('widget-ref').textContent=ref?'Evangelho: '+ref:'Textos oficiais disponíveis';
  }).catch(()=>{$('widget-loading').style.display='block';$('widget-loading').textContent='Erro ao conectar.'});
}
function parseCSV(t){
  const rows=[];let row=[],v='',q=false;
  for(let i=0;i<t.length;i++){
    const c=t[i],n=t[i+1];
    if(!q&&c==='"')q=true;
    else if(q&&c==='"'&&n==='"'){v+='"';i++}
    else if(q&&c==='"')q=false;
    else if(!q&&c===','){row.push(v);v=''}
    else if(!q&&(c==='\n'||c==='\r')){if(c==='\r'&&n==='\n')i++;row.push(v);rows.push(row);row=[];v=''}
    else v+=c;
  }
  if(v||row.length)rows.push([...row,v]);
  return rows;
}
async function carregarWidgetSanto(){
  const url='https://docs.google.com/spreadsheets/d/e/2PACX-1vRKl_ZlxOrwI3ee7nbknIujIF-68aZlzxLGHGSu8PO41AcT5o3pRdC-eY2Y--KbZz5oVFNIu5jwdb81/pub?gid=0&single=true&output=csv';
  try{
    const rows=parseCSV(await fetchCached('liturgia_santos_csv',url,864e5)),h=rows[0].map(x=>x.trim());
    const santos=rows.slice(1).map(r=>{const o={};h.forEach((k,i)=>o[k]=(r[i]||'').trim());return o}).filter(s=>s.Nome);
    const hj=new Date(),s=santos.find(x=>parseInt(x.Dia)===hj.getDate()&&parseInt(x.Mes)===hj.getMonth()+1)||santos[0];
    if(!s)return;
    $('widget-santo-loading').style.display='none';$('widget-santo-data').style.display='block';
    $('widget-santo-nome').innerText=s.Nome;
    $('homeSantoNome').textContent=s.Nome;
    const historia=cleanText(s.Historia||'');$('homeSantoHistoria').textContent=historia; $('homeSantoHistoria').hidden=!historia;
    if(s.Imagem?.startsWith('http')){const hi=$('homeSantoImg');hi.src=s.Imagem;hi.hidden=false}
    const img=$('widget-santo-img');
    if(s.Imagem?.startsWith('http')){img.src=s.Imagem;img.style.display='block'}else img.style.display='none';
  }catch(e){$('widget-santo-loading').innerText='Não localizado.';$('homeSantoNome').textContent='Ver o Santo do Dia'}
}

/* ===== ORAÇÕES (Manhã / Ângelus / Regina Caeli / Noite) ===== */
const ORACAO_ANGELUS=`<p><b>V.</b> O Anjo do Senhor anunciou a Maria.<br><b>R.</b> E Ela concebeu do Espírito Santo.</p><p><i>Ave Maria...</i></p><p><b>V.</b> Eis aqui a escrava do Senhor.<br><b>R.</b> Faça-se em mim segundo a vossa palavra.</p><p><i>Ave Maria...</i></p><p><b>V.</b> E o Verbo se fez homem.<br><b>R.</b> E habitou entre nós.</p><p><i>Ave Maria...</i></p><p><b>V.</b> Rogai por nós, Santa Mãe de Deus.<br><b>R.</b> Para que sejamos dignos das promessas de Cristo.</p>`;
const ORACAO_REGINA=`<p>Rainha do Céu, alegrai-vos, aleluia!<br>Porque Aquele que merecestes trazer em vosso seio, aleluia!<br>Ressuscitou como disse, aleluia!<br>Rogai por nós a Deus, aleluia!</p>`;
const ORACAO_MANHA=`<p><b>Oferecimento do Dia:</b><br>Senhor, eu Vos ofereço todas as minhas orações, trabalhos, alegrias e sofrimentos deste dia, em união com o Coração Eucarístico de Jesus, por todas as intenções pelas quais Ele Se oferece no Altar.</p><p>Santo Anjo do Senhor, meu zeloso guardador, se a ti me confiou a piedade divina, sempre me rege, me guarde, me governe e me ilumine. Amém.</p>`;
const ORACAO_NOITE=`<p><b>Exame de Consciência:</b><br><i>(Momento de silêncio para recordar o dia...)</i></p><p>Meu Deus, porque sois infinitamente bom e Vos amo de todo o meu coração, pesa-me de Vos ter ofendido. Com o auxílio da vossa graça, proponho firmemente não mais pecar. Amém.</p><p>Visitai, Senhor, esta nossa morada e afastai dela as ciladas do inimigo; habitem nela os vossos santos Anjos, que nos guardem em paz. Amém.</p>`;
function gerenciarLembreteOracao(){
  const agora=new Date(),h=agora.getHours(),banner=$('banner-oracao'),icone=banner.querySelector('i');
  const pascoa=getLiturgicalInfo(agora).season==='Tempo Pascal';
  let nome='',sub='',txt='',ic='';
  if(h>=5&&h<6){nome='Oração da Manhã';sub='Oferecimento do dia ao Senhor';txt=ORACAO_MANHA;ic='fas fa-sun'}
  else if([6,12,18].includes(h)){nome=pascoa?'Regina Caeli':'Ângelus';sub='Hora da Saudação Angélica';txt=pascoa?ORACAO_REGINA:ORACAO_ANGELUS;ic='fas fa-bell'}
  else if(h>=21||h<5){nome='Oração da Noite';sub='Exame de consciência e repouso';txt=ORACAO_NOITE;ic='fas fa-moon'}
  if(!nome){banner.style.display='none';return}
  banner.style.display='block';icone.className=ic;
  $('titulo-oracao').textContent=nome;$('subtitulo-oracao').textContent=sub;
  $('modal-titulo').textContent=nome;$('modal-texto').innerHTML=txt;
  const noite=h>=21||h<5;
  banner.style.background=noite?'#0f172a':'var(--superficie)';
  banner.style.borderBottomColor=noite?'#94a3b8':'var(--ouro)';
  banner.style.color=noite?'#f0ede8':'';
}
let focoAnterior=null;
function abrirModalOracao(){focoAnterior=document.activeElement;$('modal-oracao').style.display='block';document.querySelector('.btn-amem').focus()}
$('modal-oracao').addEventListener('keydown',e=>{if(e.key==='Tab'){e.preventDefault();document.querySelector('.btn-amem').focus()}});
function fecharModalOracao(soModal){$('modal-oracao').style.display='none';if(soModal!==true)fecharBanner();if(focoAnterior&&document.contains(focoAnterior))focoAnterior.focus();focoAnterior=null}
function fecharBanner(){$('banner-oracao').style.display='none'}

/* ===== CACHE GENÉRICO (feed, santos) ===== */
async function fetchCached(key,url,ttl){
  let c=null;try{c=JSON.parse(localStorage.getItem(key)||'null')}catch(e){}
  if(c&&Date.now()-c.t<ttl)return c.txt;
  try{
    const r=await fetch(url);if(!r.ok)throw 0;const txt=await r.text();
    try{localStorage.setItem(key,JSON.stringify({t:Date.now(),txt}))}catch(e){}
    return txt;
  }catch(e){if(c)return c.txt;throw e}
}

/* ===== MISTÉRIOS DO ROSÁRIO DE HOJE ===== */
function renderRosario(){
  const n=new Date(),dow=n.getDay(),season=getLiturgicalInfo(n).season;
  let m=['Gloriosos','Gozosos','Dolorosos','Gloriosos','Luminosos','Dolorosos','Gozosos'][dow];
  if(dow===0&&(season==='Advento'||season==='Tempo do Natal'))m='Gozosos';
  if(dow===0&&season==='Quaresma')m='Dolorosos';
  const d={
    Gozosos:'Anunciação, Visitação, Natividade, Apresentação e Encontro no Templo',
    Dolorosos:'Agonia no Horto, Flagelação, Coroação de Espinhos, Caminho do Calvário e Crucifixão',
    Gloriosos:'Ressurreição, Ascensão, Pentecostes, Assunção e Coroação de Nossa Senhora',
    Luminosos:'Batismo no Jordão, Bodas de Caná, Anúncio do Reino, Transfiguração e Eucaristia'
  };
  $('homeRosarioNome').textContent='Mistérios '+m;
  $('homeRosarioDesc').textContent=d[m];
}

/* ===== TAMANHO DA LETRA (modo oração) ===== */
function adjustFont(d){
  const c=parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--fs'))||1,
  v=Math.min(1.6,Math.max(.9,Math.round((c+d*.1)*10)/10));
  document.documentElement.style.setProperty('--fs',v);
  try{localStorage.setItem('liturgia_fs',v)}catch(e){}
}
function initFont(){try{const f=localStorage.getItem('liturgia_fs');if(f)document.documentElement.style.setProperty('--fs',f)}catch(e){}}

/* ===== INICIALIZAÇÃO ===== */
let diaAtual=new Date().getDate();
function paintGreet(){const hr=new Date().getHours();$('lat-greet').textContent=hr<12?'IN AURORA':hr<18?'IN MERIDIE':'IN VESPERA'}
function paintDate(){
  const now=new Date(),info=getLiturgicalInfo(now);
  setLitColor(info.color,info.colorRgb);
  $('dayN').textContent=now.getDate();
  $('monthS').textContent=now.toLocaleString('pt-BR',{month:'long'});
  $('weekD').textContent=now.toLocaleString('pt-BR',{weekday:'long'}).toUpperCase();
  $('litSeason').textContent=info.season;
  paintGreet();
}
/* Virada do dia com a página aberta: atualiza tudo sem recarregar */
function atualizarDia(){
  diaAtual=new Date().getDate();litPromise=null;
  paintDate();renderFeasts();renderRosario();
  loadHomeLiturgy();carregarWidgetLiturgia();carregarWidgetSanto();
}
function abrirAcervoMobile(){
  if($('acervoDrawer').classList.contains('is-open')){toggleAcervo(false);return}
  window.scrollTo({top:0,behavior:'smooth'});toggleAcervo(true);
}
function setupReveal(){
  const els=document.querySelectorAll('.main-content>.hp');
  if(!('IntersectionObserver' in window)||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:.06});
  els.forEach(el=>{el.classList.add('rv');io.observe(el)});
  setTimeout(()=>els.forEach(el=>el.classList.add('in')),4000);
}
(function init(){
  try{
    const s=localStorage.getItem('liturgia_theme');
    if(s==='dark'||(!s&&window.matchMedia&&matchMedia('(prefers-color-scheme: dark)').matches))applyTheme(true);
  }catch(e){}
  renderAcervo();setupBusca();
  paintDate();loadHomeLiturgy();setupInstall();
  const q=new URLSearchParams(location.search).get('q');
  if(q){$('searchBox').value=q;filtrarAcervo()}
  try{if(localStorage.getItem('liturgia_prayer_mode')==='1')togglePrayerMode()}catch(e){}
  updateClock();
  setInterval(()=>{updateClock();paintGreet();if(new Date().getDate()!==diaAtual)atualizarDia();else if(litPromise&&litPromise.key!==litKey(new Date())){loadHomeLiturgy();carregarWidgetLiturgia()}},30000);
  renderFeasts();renderRosario();initFont();loadLatestPosts();carregarWidgetLiturgia();carregarWidgetSanto();setupReveal();
  window.addEventListener('online',()=>{litPromise=null;loadHomeLiturgy();carregarWidgetLiturgia();loadLatestPosts()});
  gerenciarLembreteOracao();setInterval(gerenciarLembreteOracao,300000);
})();
