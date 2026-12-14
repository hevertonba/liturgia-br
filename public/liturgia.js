
// =========================================================
// VARIÁVEIS GLOBAIS DE ESTADO E UI
// =========================================================
let fonteAtual = 1.2;
let dadosLiturgia = null;
let celebracoesDia = [];
let celebracaoAtualId = null;
let celebracaoUrlInicial = null;
let dataUrlInicial = null;
const cacheCelebracoesV3 = new Map();
let tlAtual = null;
let liturgiaAtual = "";
let corLiturgicaAtualApi = null;
let dataAtualObj = null;
const cacheLiturgia = new Map();
const cacheAclamacaoCNBB = new Map();
let cacheSemana = null;
let filaAudio = [];
let filaAudioIdx = -1;
let modoFilaAtivo = false;

// =========================================================
// FIREBASE CONFIG & AUDIO ENGINE (INTEGRAÇÃO YOUTUBE)
// =========================================================
const firebaseConfig = {
    apiKey: "AIzaSyAeJrBDFj7et1gRYheS2lLZQYqdc_USjiw",
    authDomain: "decide-brasil.firebaseapp.com",
    databaseURL: "https://decide-brasil-default-rtdb.firebaseio.com",
    projectId: "decide-brasil",
    storageBucket: "decide-brasil.firebasestorage.app",
    messagingSenderId: "985799420045",
    appId: "1:985799420045:web:a97d04c75014d070915ac4"
};

if (!firebase.apps.length) firebase.initializeApp(firebaseConfig);
const dbLiturgia = firebase.database();
const audioRef = dbLiturgia.ref('liturgia_diaria_audios');

let audiosDoDia = {};
let ytVoicePlayer;
let trechoAtual = null;
let isPlayingGlobal = false;

// Monitorar alterações no Firebase em tempo real
audioRef.on('value', (snapshot) => {
    audiosDoDia = snapshot.val() || {};
    // Preencher campos do modal admin, se existirem
    ['l1','slm','l2','ev','ae','ac'].forEach(id => {
        const el = document.getElementById(`adm-${id}`);
        if(el) el.value = audiosDoDia[id] || "";
    });
    atualizarBotoesAudio();
    atualizarBotaoOuvirTudo();
});

function salvarAudios() {
    if(true) {
        alert("A administração de áudios ficará indisponível até configurarmos autenticação segura no servidor.");
        return;
    }
    if(false) { 
        alert("Senha incorreta! Acesso negado."); 
        return;
    }
 
    const btn = document.querySelector('.btn-salvar');
    const originalText = btn.innerHTML;
    btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Salvando...';
    btn.disabled = true;

    audioRef.set({
        l1: document.getElementById('adm-l1').value.trim(),
        slm: document.getElementById('adm-slm').value.trim(),
        l2: document.getElementById('adm-l2').value.trim(),
        ev: document.getElementById('adm-ev').value.trim(),
        ae: document.getElementById('adm-ae').value.trim(),
        ac: document.getElementById('adm-ac').value.trim()
    }).then(() => {
        btn.innerHTML = '<i class="fas fa-check"></i> Salvo com sucesso!';
        setTimeout(() => {
            btn.innerHTML = originalText;
            btn.disabled = false;
            fecharModalAdmin();
        }, 1500);
    }).catch(err => {
        alert("Erro ao salvar: " + err.message);
        btn.innerHTML = originalText;
        btn.disabled = false;
    });
}

// Inicialização da API do YouTube
function onYouTubeIframeAPIReady() {
    ytVoicePlayer = new YT.Player('yt-voice-engine', {
        height: '0', width: '0',
        playerVars: { 'autoplay': 0, 'controls': 0, 'rel': 0, 'playsinline': 1 },
        events: { 'onStateChange': onVoiceStateChange }
    });
}

function onVoiceStateChange(event) {
    isPlayingGlobal = (event.data === YT.PlayerState.PLAYING);
    atualizarBotoesAudio();
 
    const fp = document.getElementById('player-flutuante');
    if (isPlayingGlobal || event.data === YT.PlayerState.PAUSED) {
        fp.classList.add('ativo');
        document.getElementById('fp-status').innerHTML = isPlayingGlobal ? 'Reproduzindo Agora' : '<span style="color:var(--cor-secundario)">Pausado</span>';
        document.getElementById('fp-btn-icon').className = isPlayingGlobal ? 'fas fa-pause' : 'fas fa-play';
    }

    // Modo fila: avança automaticamente para o próximo trecho ao terminar
    if (event.data === YT.PlayerState.ENDED && modoFilaAtivo) {
        avancarFila();
    }
}

function tocarTrecho(tipo, viaFila) {
    modoFilaAtivo = !!viaFila;
    const link = audiosDoDia[tipo];
    if (!link) { if (viaFila) avancarFila(); return; }

    if (trechoAtual === tipo && !viaFila) {
        if (isPlayingGlobal) ytVoicePlayer.pauseVideo();
        else ytVoicePlayer.playVideo();
    } else {
        const match = link.match(/(?:v=|\/embed\/|youtu\.be\/)([^&?#]+)/);
        if (match) {
            trechoAtual = tipo;
            ytVoicePlayer.loadVideoById(match[1]);
 
            const nomes = {
                'l1':'Primeira Leitura', 'slm':'Salmo Responsorial', 'l2':'Segunda Leitura',
                'ev':'Santo Evangelho', 'ae':'Antífona de Entrada', 'ac':'Antífona de Comunhão'
            };
            document.getElementById('fp-titulo').innerText = (viaFila ? '&#9654; Missa Completa &#8212; ' : '') + (nomes[tipo] || 'Áudio Litúrgico');
        } else if (viaFila) {
            avancarFila();
        }
    }
}

function ouvirTudoToggle() {
    const ordem = ['ae','l1','slm','l2','ev','ac'];
    filaAudio = ordem.filter(t => !!audiosDoDia[t]);
    if (!filaAudio.length) return;
    filaAudioIdx = -1;
    avancarFila();
}

function avancarFila() {
    filaAudioIdx++;
    if (filaAudioIdx >= filaAudio.length) {
        modoFilaAtivo = false;
        document.getElementById('fp-status').innerHTML = '<span style="color:var(--cor-secundario)">Fim da celebração</span>';
        return;
    }
    tocarTrecho(filaAudio[filaAudioIdx], true);
}

function atualizarBotaoOuvirTudo() {
    const btn = document.getElementById('btn-ouvir-tudo');
    if (!btn) return;
    const disponiveis = ['l1','slm','l2','ev'].some(t => !!audiosDoDia[t]);
    btn.style.display = disponiveis ? 'inline-flex' : 'none';
}

function toggleAudioGlobal() {
    if(ytVoicePlayer && typeof ytVoicePlayer.getPlayerState === 'function') {
        if(isPlayingGlobal) ytVoicePlayer.pauseVideo();
        else ytVoicePlayer.playVideo();
    }
}

function fecharPlayer() {
    document.getElementById('player-flutuante').classList.remove('ativo'); 
    modoFilaAtivo = false;
    if(ytVoicePlayer) ytVoicePlayer.pauseVideo();
}

function gerarBtnOuvir(tipo) {
    const link = audiosDoDia[tipo];
    if (!link) return `<button class="btn-ouvir indisponivel" title="Áudio não cadastrado para hoje"><i class="fas fa-volume-mute"></i> <span>Indisponível</span></button>`;
 
    const isActive = (trechoAtual === tipo && isPlayingGlobal);
    const icone = isActive ? 'fa-pause' : 'fa-play';
    const texto = isActive ? 'Pausar' : 'Ouvir';
    const classe = isActive ? 'btn-ouvir tocando' : 'btn-ouvir';
    return `<button class="btn-ouvir ${classe}" id="btn-audio-${tipo}" onclick="tocarTrecho('${tipo}')"><i class="fas ${icone}"></i> <span>${texto}</span></button>`;
}

function atualizarBotoesAudio() {
    if(dadosLiturgia) renderizarTelasConteudo(dadosLiturgia);
}

// Carrega Script do YT Assincronamente
(function() {
    var tag = document.createElement('script'); 
    tag.src = "https://www.youtube.com/iframe_api";
    var fst = document.getElementsByTagName('script')[0]; 
    fst.parentNode.insertBefore(tag, fst);
})();

// =========================================================
// UTILITÁRIOS DE DATA E CÁLCULO
// =========================================================
const addDays = (d, n) => { const r = new Date(d); r.setDate(r.getDate() + n); return r; };
const mkDate = (y, m, d) => new Date(y, m - 1, d);
const strip = d => new Date(d.getFullYear(), d.getMonth(), d.getDate());
const sameDay = (a, b) => a.getFullYear()===b.getFullYear()&&a.getMonth()===b.getMonth()&&a.getDate()===b.getDate();
const diffDays = (a, b) => Math.round((b - a) / 86400000);
const isoDoDia = d => { const y=d.getFullYear(), m=String(d.getMonth()+1).padStart(2,'0'), dd=String(d.getDate()).padStart(2,'0'); return `${y}-${m}-${dd}`; };

const CORES_HEX = {
    "Branco":"#b5973a", "Vermelho":"#9b2020", "Roxo":"#5c3d8a",
    "Verde":"#1a6b3a", "Rosa":"#c0507a", "Preto":"#2c2c2c"
};
function corParaHex(corNome) {
    const s = (corNome||"").toLowerCase();
    if (s.includes("branco")) return CORES_HEX["Branco"];
    if (s.includes("vermelho")) return CORES_HEX["Vermelho"];
    if (s.includes("roxo")) return CORES_HEX["Roxo"];
    if (s.includes("rosa")) return CORES_HEX["Rosa"];
    if (s.includes("preto")) return CORES_HEX["Preto"];
    return CORES_HEX["Verde"];
}

// =========================================================
// MOTOR LITÚRGICO PRINCIPAL
// =========================================================
function getEaster(Y) {
    const a=Y%19, b=Math.floor(Y/100), c=Y%100, d=Math.floor(b/4), e=b%4,
          f=Math.floor((b+8)/25), g=Math.floor((b-f+1)/3),
          h=(19*a+b-d-g+15)%30, i=Math.floor(c/4), k=c%4,
          l=(32+2*e+2*i-h-k)%7, m=Math.floor((a+11*h+22*l)/451),
          mo=Math.floor((h+l-7*m+114)/31)-1, da=((h+l-7*m+114)%31)+1;
    return new Date(Y,mo,da);
}

function calcMoveis(ano) {
    const pascoa = getEaster(ano);
    const natal = mkDate(ano,12,25);
    const n30 = mkDate(ano,11,30);
    const adventoStart = addDays(n30,-n30.getDay());
    return {
        adventoStart, natal, pascoa,
        cinzas: addDays(pascoa,-46),
        pentecostes: addDays(pascoa,49),
        corpusChristi: addDays(pascoa,60),
        ascensao: addDays(pascoa,39),
        sagradoCoracao: addDays(pascoa,68),
        cristoRei: addDays(adventoStart,-7)
    };
}

function calcTempo(hoje) {
    const ano = hoje.getFullYear();
    const M = calcMoveis(ano);
    let tempo, corNome, semanaNum, maxSemanas;
    let gloria=false, credo=false, prefacio="Comum";

    if (hoje>=M.adventoStart && hoje<M.natal) {
        tempo="Advento"; corNome="Roxo";
        semanaNum=Math.floor(diffDays(M.adventoStart,hoje)/7)+1;
        maxSemanas=4; prefacio="Advento";
        if (semanaNum===3 && hoje.getDay()===0) corNome="Rosa";
        if (hoje.getDay()===0) credo=true;
    } else if (sameDay(hoje,M.natal)||(hoje>M.natal&&hoje.getFullYear()===ano)||(hoje.getFullYear()===ano&&hoje.getMonth()===0&&hoje<=addDays(mkDate(ano,1,6),7))) {
        tempo="Natal"; corNome="Branco"; semanaNum=1; maxSemanas=2;
        gloria=true; prefacio="Natal do Senhor";
        if (hoje.getDay()===0) credo=true;
    } else if (hoje>=M.cinzas&&hoje<M.pascoa) {
        tempo="Quaresma"; corNome="Roxo"; maxSemanas=6; prefacio="Quaresma";
        const dom1=addDays(M.cinzas,7-M.cinzas.getDay());
        semanaNum=hoje<dom1?0:Math.floor(diffDays(dom1,hoje)/7)+1;
        if (hoje.getDay()===0) credo=true;
        if (diffDays(hoje,M.pascoa)<=7) prefacio="Paixão do Senhor";
        if (sameDay(hoje,M.cinzas)) prefacio="Quaresma &#8212; Quarta-feira de Cinzas";
    } else if (hoje>=M.pascoa&&hoje<=M.pentecostes) {
        tempo="Páscoa"; corNome="Branco";
        semanaNum=Math.floor(diffDays(M.pascoa,hoje)/7)+1;
        maxSemanas=7; gloria=true; prefacio="Páscoa";
        if (hoje.getDay()===0) credo=true;
        if (sameDay(hoje,M.pentecostes)) { corNome="Vermelho"; prefacio="Pentecostes"; }
        if (sameDay(hoje,M.ascensao)) prefacio="Ascensão do Senhor";
    } else {
        tempo="Tempo Comum"; corNome="Verde"; maxSemanas=34;
        prefacio=hoje.getDay()===0?"Dominical":"Comum";
        semanaNum=hoje<M.cinzas
            ?Math.floor(diffDays(mkDate(ano,1,13),hoje)/7)+2
            :34-Math.floor(diffDays(hoje,addDays(M.adventoStart,-7))/7);
        semanaNum=Math.max(1,Math.min(34,semanaNum));
        if (hoje.getDay()===0){gloria=true;credo=true;}
        if (sameDay(hoje,M.corpusChristi)) prefacio="Santíssimo Corpo e Sangue de Cristo";
        if (sameDay(hoje,M.sagradoCoracao)) prefacio="Sagrado Coração de Jesus";
        if (sameDay(hoje,M.cristoRei)) prefacio="Cristo Rei do Universo";
    }

    const salIdx=semanaNum===0?0:((semanaNum-1)%4);
    const sal=["I","II","III","IV"][salIdx];
    const progress=Math.min(100,Math.round(Math.max(semanaNum,0)/maxSemanas*100));
    return {tempo,corNome,semanaNum,salterio:sal,gloria,credo,prefacio,progress,maxSemanas};
}

// =========================================================
// MOTOR DE SUGESTÃO &#8212; ORAÇÃO EUCARÍSTICA
// =========================================================
const OE_DADOS = [
    {
        id:"OE1",nome:"Oração Eucarística I",subtitulo:"Cânon Romano",
        uso:"Domingos, solenidades, festas do Senhor e dos Apóstolos",
        desc:"O mais antigo dos cânones, com raízes nos primeiros séculos do cristianismo. Sua solenidade e amplitude a tornam própria dos grandes dias litúrgicos. Contém intercesões próprias para festas específicas e o longo díptico dos santos do calendário romano.",
        caracteristicas:["A mais solene","Variações para festas","Rica referência ao santoral"],
        quando:"Solenidades e festas maiores", tempos:["Natal","Páscoa","Solenidades"]
    },
    {
        id:"OE2",nome:"Oração Eucarística II",subtitulo:"Baseada em Hipólito de Roma",
        uso:"Dias feriais, missas cotidianas e grupos menores",
        desc:"A mais breve das orações eucarísticas e uma das mais antigas. Sua concisão a torna indicada para dias feriais ou grupos pequenos. Possui prefácio próprio que pode ser substituído por prefácios do Tempo.",
        caracteristicas:["A mais breve","Tom íntimo","Excelente para feriais"],
        quando:"Feriais e dias comuns", tempos:["Tempo Comum ferial"]
    },
    {
        id:"OE3",nome:"Oração Eucarística III",subtitulo:"Equilíbrio pastoral",
        uso:"Qualquer dia, especialmente domingos do Tempo Comum",
        desc:"Composta após o Vaticano II, combina solenidade e fluidez. Não tem prefácio próprio, sendo altamente adaptável. É a escolha padrão mais equilibrada para o domingo.",
        caracteristicas:["Extensão moderada","Alta adaptabilidade","Ideal para domingos"],
        quando:"Domingos e festas", tempos:["Tempo Comum","Advento"]
    },
    {
        id:"OE4",nome:"Oração Eucarística IV",subtitulo:"Síntese da história da salvação",
        uso:"Missas catequéticas e aprofundamento teológico",
        desc:"A mais extensa e doutrinalmente rica. Narra toda a história da salvação. Exige prefácio próprio inseparável. Própria para celebrações catequéticas e retiros.",
        caracteristicas:["História da salvação","Prefácio obrigatório","Tom contemplativo"],
        quando:"Celebrações catequéticas", tempos:["catequese"]
    },
    {
        id:"OEMC1",nome:"OE da Reconciliação I",subtitulo:"Para celebrações penitenciais",
        uso:"Quaresma, Missas penitenciais, retiros",
        desc:"Centra-se no perdão e reconciliação. Muito indicada para a Quaresma, Sextas-Feiras e celebrações com tonalidade penitencial.",
        caracteristicas:["Foco na reconciliação","Tom penitencial","Indicada na Quaresma"],
        quando:"Quaresma e Missas penitenciais", tempos:["Quaresma"]
    },
    {
        id:"OEMC2",nome:"OE da Reconciliação II",subtitulo:"Unidade e fraternidade",
        uso:"Missas pela paz e reconciliação social",
        desc:"Ênfase na unidade dos cristãos e na paz social. Adequada para encontros ecuménicos e pastoral social.",
        caracteristicas:["Foco na unidade","Tom fraterno","Vocabulário eclesial"],
        quando:"Missas pela paz", tempos:["unidade cristã"]
    },
    {
        id:"OEMV",nome:"OE para Várias Necessidades",subtitulo:"Variantes pastorais (I&#8211;IV)",
        uso:"Necessidades pastorais específicas",
        desc:"Oferece quatro variantes temáticas: I - A Igreja em caminho; II - Deus guia a humanidade; III - pela unidade dos cristãos; IV - a Igreja no mundo.",
        caracteristicas:["Quatro variantes","Adaptabilidade pastoral"],
        quando:"Missas temáticas", tempos:["situações especiais"]
    }
];

const CATALOGO_PREFACIOS = {
    comum: [
        "Comum I &#8212; A restauração universal em Cristo",
        "Comum II &#8212; A salvação por Cristo",
        "Comum III &#8212; Louvor a Deus pela criação e salvação do gênero humano",
        "Comum IV &#8212; O louvor, dom de Deus",
        "Comum V &#8212; Proclamação do mistério de Cristo",
        "Comum VI &#8212; O mistério da salvação em Cristo",
        "Comum VII &#8212; Cristo, hóspede e peregrino no meio de nós",
        "Comum VIII &#8212; Jesus, o bom samaritano",
        "Comum IX &#8212; A glória de Deus é o homem vivo"
    ],
    advento: ["Do Advento I &#8212; As duas vindas de Cristo", "Do Advento II &#8212; A dupla espera de Cristo"],
    adventoDomingo: ["Do Advento IA &#8212; Cristo, Senhor e Juiz da História", "Do Advento IIA &#8212; Maria, a nova Eva"],
    natal: [
        "Do Natal do Senhor I &#8212; Cristo Luz",
        "Do Natal do Senhor II &#8212; A restauração universal na Encarnação",
        "Do Natal do Senhor III &#8212; Intercâmbio no mistério da Encarnação do Verbo"
    ],
    epifania: ["Da Epifania do Senhor &#8212; Cristo, luz dos povos"],
    quaresma: [
        "Da Quaresma I &#8212; O sentido espiritual da Quaresma",
        "Da Quaresma II &#8212; A penitência espiritual",
        "Da Quaresma III &#8212; Os frutos da abstinência",
        "Da Quaresma IV &#8212; Os frutos do jejum",
        "Da Quaresma V &#8212; O êxodo no deserto quaresmal"
    ],
    paixao: ["Da Paixão do Senhor I &#8212; O poder da Cruz", "Da Paixão do Senhor II &#8212; A vitória da Paixão"],
    pascoa: [
        "Da Páscoa I &#8212; O mistério pascal",
        "Da Páscoa II &#8212; A vida nova em Cristo",
        "Da Páscoa III &#8212; O Cristo vivo, que sempre intercede por nós",
        "Da Páscoa IV &#8212; A restauração do universo pelo mistério pascal",
        "Da Páscoa V &#8212; O Cristo sacerdote e vítima"
    ],
    ascensao: ["Da Ascensão do Senhor I &#8212; O mistério da Ascensão", "Da Ascensão do Senhor II &#8212; O mistério da Ascensão"],
    depoisAscensao: ["Depois da Ascensão do Senhor &#8212; Na espera da vinda do Espírito"],
    domingosComuns: [
        "Dos Domingos do Tempo Comum I &#8212; O mistério pascal e o povo de Deus",
        "Dos Domingos do Tempo Comum II &#8212; O mistério da salvação",
        "Dos Domingos do Tempo Comum III &#8212; A salvação da humanidade por Jesus Cristo feito homem",
        "Dos Domingos do Tempo Comum IV &#8212; A história da salvação",
        "Dos Domingos do Tempo Comum V &#8212; A criação",
        "Dos Domingos do Tempo Comum VI &#8212; O penhor da Páscoa eterna",
        "Dos Domingos do Tempo Comum VII &#8212; A salvação pela obediência de Cristo",
        "Dos Domingos do Tempo Comum VIII &#8212; A Igreja reunida na unidade da Santíssima Trindade",
        "Dos Domingos do Tempo Comum IX &#8212; O Dia do Senhor",
        "Dos Domingos do Tempo Comum X &#8212; A ação do Espírito Santo na Igreja"
    ],
    maria: [
        "Da Bem-Aventurada Virgem Maria I &#8212; A Maternidade da Bem-aventurada Virgem Maria",
        "Da Bem-Aventurada Virgem Maria II &#8212; A Igreja louva a Deus com as palavras de Maria",
        "Da Bem-Aventurada Virgem Maria III &#8212; Maria, imagem e Mãe da Igreja",
        "Da Bem-Aventurada Virgem Maria IV &#8212; Maria, sinal de consolação e esperança",
        "Da Bem-Aventurada Virgem Maria V &#8212; Maria, imagem da nova humanidade",
        "Da Assunção da Bem-Aventurada Virgem Maria &#8212; A glória de Maria"
    ],
    batismo: ["Do Sacramento do Batismo &#8212; Batismo, começo da vida nova"],
    crisma: ["Do Sacramento da Crisma &#8212; Confirmados com o selo do Espírito"],
    eucaristia: ["Da Santíssima Eucaristia I &#8212; Sacrifício e sacramento de Cristo", "Da Santíssima Eucaristia II &#8212; Os frutos da Santíssima Eucaristia", "Da Santíssima Eucaristia III &#8212; A Eucaristia, viático para a Páscoa eterna"],
    reconciliacao: ["Da Reconciliação &#8212; A Reconciliação no Espírito"],
    uncao: ["Do Sacramento da Unção dos Enfermos &#8212; O sofrimento, participação na Páscoa de Cristo"],
    ordem: ["Do Sacramento da Ordem &#8212; Cristo, fonte dos ministérios da Igreja"],
    matrimonio: ["Do Sacramento do Matrimônio &#8212; A dignidade da Aliança matrimonial"],
    apostolos: ["Dos Apóstolos I &#8212; Os Apóstolos, pastores do povo de Deus", "Dos Apóstolos II &#8212; A Igreja fundada sobre os Apóstolos e seu testemunho"],
    santos: ["Dos Santos I &#8212; A glória dos Santos", "Dos Santos II &#8212; O exemplo e a intercessão dos Santos"],
    martires: ["Dos Santos Mártires I &#8212; O testemunho do martírio", "Dos Santos Mártires II &#8212; As maravilhas de Deus na vida dos Mártires"],
    pastores: ["Dos Santos Pastores I &#8212; A presença dos Santos Pastores na Igreja", "Dos Santos Pastores II &#8212; Os pastores da Igreja, imagem de Cristo, o Bom Pastor"],
    doutores: ["Dos Santos Doutores da Igreja I &#8212; Os Doutores da Igreja, reflexo da Sabedoria", "Dos Santos Doutores da Igreja II &#8212; Os Doutores da Igreja, profetas da sublime beleza de Deus"],
    virgens: ["Das Santas Virgens e Religiosos &#8212; O sinal da vida consagrada a Deus"],
    defuntos: ["Dos Defuntos I &#8212; A esperança da ressurreição em Cristo", "Dos Defuntos II &#8212; Morte de Cristo, vida do cristão", "Dos Defuntos III &#8212; Cristo, salvação e vida", "Dos Defuntos IV &#8212; Da vida terrena à glória do céu", "Dos Defuntos V &#8212; A nossa ressurreição pela vitória de Cristo"]
};

function normalizarLiturgia(valor) {
    return (valor || "").toString().normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
}
function escolherDaLista(lista, data, rotacao) {
    if (!lista || !lista.length) return "";
    const dia = data instanceof Date && !isNaN(data) ? data : new Date();
    const base = rotacao === "dia" ? dia.getDate() : Math.floor((dia - new Date(dia.getFullYear(), 0, 1)) / 86400000);
    return lista[((base % lista.length) + lista.length) % lista.length];
}
function sugerirPrefacio(tl, liturgia, corDia, dataObj) {
    const data = dataObj instanceof Date && !isNaN(dataObj) ? strip(dataObj) : strip(new Date());
    const lit = normalizarLiturgia(liturgia);
    const tempo = tl && tl.tempo ? tl.tempo : "Tempo Comum";
    const domingo = data.getDay() === 0;
    let prefacio = "";
    let motivo = "";
    let categoria = "";
    const M = calcMoveis(data.getFullYear());
    const escolher = (key, why, cat) => {
        prefacio = escolherDaLista(CATALOGO_PREFACIOS[key], data, key === "comum" ? "dia" : "ano");
        motivo = why;
        categoria = cat;
    };

    // Solenidades do Senhor e dias próprios têm precedência sobre a cor sazonal.
    const ascensaoTransferidaNoBrasil = addDays(M.ascensao, 3);
    if (lit.includes("epifania")) {
        escolher("epifania", "Celebração da Epifania: o prefácio próprio proclama Cristo como luz dos povos.", "Epifania");
    } else if (lit.includes("ascensao") || sameDay(data, ascensaoTransferidaNoBrasil)) {
        escolher("ascensao", "Celebração da Ascensão do Senhor: usar uma das opções próprias da Ascensão.", "Ascensão");
    } else if (lit.includes("pentecostes") || sameDay(data, M.pentecostes)) {
        prefacio = "Prefácio próprio de Pentecostes &#8212; confirmar no Missal";
        motivo = "A lista anexada não inclui um prefácio próprio de Pentecostes. Confirme a redação e a opção no Missal usado na comunidade antes de adotar esta indicação.";
        categoria = "Pentecostes &#8212; conferência necessária";
    } else if (lit.includes("paixao do senhor") || lit.includes("domingo de ramos") || lit.includes("sexta-feira santa") || lit.includes("sexta feira santa") || (tempo === "Quaresma" && (tl.semanaNum >= 6 || lit.includes("paixao")))) {
        escolher("paixao", "A celebração está ligada à Paixão do Senhor; o Missal prevê prefácios próprios da Paixão.", "Paixão do Senhor");
    } else if (lit.includes("natal do senhor") || (data.getMonth() === 11 && data.getDate() === 25)) {
        escolher("natal", "Celebração do Natal: selecionar entre os prefácios próprios do mistério da Encarnação.", "Natal do Senhor");
    } else if (lit.includes("assuncao") && (lit.includes("virgem") || lit.includes("maria"))) {
        escolher("maria", "Solenidade da Assunção: selecionar o prefácio próprio da Assunção da Bem-Aventurada Virgem Maria.", "Assunção de Maria");
        prefacio = CATALOGO_PREFACIOS.maria[5];
    } else if (lit.includes("martir")) {
        escolher("martires", "A celebração identifica mártir ou mártires; a sugestão usa um dos prefácios próprios dos Santos Mártires.", "Santos Mártires");
    } else if (lit.includes("virgem maria") || lit.includes("nossa senhora") || lit.includes("imaculada conceicao") || lit.includes("bem-aventurada virgem") || lit.includes("maternidade divina") || lit.includes("natividade de maria")) {
        escolher("maria", "A celebração é mariana; a sugestão usa um dos prefácios da Bem-Aventurada Virgem Maria.", "Bem-Aventurada Virgem Maria");
    } else if (lit.includes("matrimonio") || lit.includes("casamento")) {
        escolher("matrimonio", "Missa do Matrimônio: a lista enviada contém o prefácio próprio da dignidade da Aliança matrimonial.", "Matrimônio");
    } else if (lit.includes("unção dos enfermos") || lit.includes("uncao dos enfermos")) {
        escolher("uncao", "Celebração da Unção dos Enfermos: usar o prefácio próprio indicado na lista recebida.", "Unção dos Enfermos");
    } else if (lit.includes("sacramento da ordem") || lit.includes("ordenação")) {
        escolher("ordem", "Celebração da Ordem: usar o prefácio próprio sobre Cristo, fonte dos ministérios.", "Ordem");
    } else if (lit.includes("crisma") || lit.includes("confirmação")) {
        escolher("crisma", "Celebração da Crisma: usar o prefácio próprio sobre o selo do Espírito.", "Crisma");
    } else if (lit.includes("reconciliação") || lit.includes("reconciliacao")) {
        escolher("reconciliacao", "Celebração da Reconciliação: usar o prefácio próprio da reconciliação no Espírito.", "Reconciliação");
    } else if (lit.includes("eucaristia") || lit.includes("corpo e sangue de cristo")) {
        escolher("eucaristia", "Celebração eucarística temática: selecionar um dos prefácios próprios da Santíssima Eucaristia.", "Santíssima Eucaristia");
    } else if (lit.includes("batismo") && !lit.includes("batismo do senhor")) {
        escolher("batismo", "Celebração do Sacramento do Batismo: usar o prefácio próprio do começo da vida nova.", "Batismo");
    } else if (lit.includes("apostolo") || lit.includes("apostolos")) {
        escolher("apostolos", "A celebração é de Apóstolo ou Evangelista; a lista prevê prefácios próprios dos Apóstolos.", "Apóstolos");
    } else if (lit.includes("doutor da igreja")) {
        escolher("doutores", "A celebração é de Doutor da Igreja; usar uma das opções próprias dos Santos Doutores.", "Santos Doutores da Igreja");
    } else if (lit.includes("bispo") || lit.includes("pastor")) {
        escolher("pastores", "A celebração destaca um santo pastor ou bispo; a lista inclui prefácios próprios dos Santos Pastores.", "Santos Pastores");
    } else if (lit.includes("virgem") || lit.includes("religiosa") || lit.includes("religioso")) {
        escolher("virgens", "A celebração é de santa virgem ou pessoa consagrada; a lista prevê o prefácio próprio das Santas Virgens e Religiosos.", "Santas Virgens e Religiosos");
    } else if (lit.includes("defunto") || lit.includes("fiéis defuntos") || lit.includes("fiéis falecidos")) {
        escolher("defuntos", "A celebração é pelos fiéis defuntos; a lista prevê prefácios próprios para a esperança cristã na ressurreição.", "Defuntos");
    } else if (lit.includes("santo") || lit.includes("santa") || lit.includes("memoria") || lit.includes("festa")) {
        escolher("santos", "A celebração apresenta um santo sem categoria própria identificável na descrição; a lista prevê prefácios comuns dos Santos.", "Santos");
    } else if (tempo === "Advento") {
        if (domingo) {
            prefacio = CATALOGO_PREFACIOS.adventoDomingo[0];
            motivo = "Domingo do Advento: a lista recebida traz o prefácio IA, centrado em Cristo, Senhor e Juiz da História. A opção IIA fica reservada à celebração mariana indicada no calendário.";
            categoria = "Advento";
        } else {
            const diaDezembro = data.getMonth() === 11 ? data.getDate() : 0;
            prefacio = diaDezembro >= 17 ? CATALOGO_PREFACIOS.advento[1] : CATALOGO_PREFACIOS.advento[0];
            motivo = diaDezembro >= 17 ? "Féria de 17 a 24 de dezembro: sugestão do Advento II. A opção mariana IIA deve ser usada quando indicada para a celebração concreta." : "Féria do Advento antes de 17 de dezembro: sugestão do Advento I.";
            categoria = "Advento";
        }
    } else if (tempo === "Natal") {
        escolher("natal", "Tempo do Natal: a lista prevê três prefácios próprios para o mistério da Encarnação.", "Natal do Senhor");
    } else if (tempo === "Quaresma") {
        const diasAtePascoa = diffDays(data, M.pascoa);
        if (diasAtePascoa >= 0 && diasAtePascoa <= 7) escolher("paixao", "Dias da Semana Santa próximos à Páscoa: selecionar um dos prefácios próprios da Paixão.", "Paixão do Senhor");
        else escolher("quaresma", "Tempo da Quaresma: a lista prevê cinco prefácios próprios, relacionados ao caminho penitencial.", "Quaresma");
    } else if (tempo === "Páscoa") {
        const diasAposAscensao = diffDays(ascensaoTransferidaNoBrasil, data);
        if (diasAposAscensao > 0 && data < M.pentecostes) escolher("depoisAscensao", "Dias entre a Ascensão e Pentecostes: a lista prevê o prefácio da espera da vinda do Espírito.", "Depois da Ascensão");
        else escolher("pascoa", "Tempo Pascal: selecionar entre os prefácios próprios do mistério pascal.", "Páscoa");
    } else if (domingo) {
        const semana = Math.max(1, Math.min(34, tl.semanaNum || 1));
        const escolhida = CATALOGO_PREFACIOS.domingosComuns[(semana - 1) % CATALOGO_PREFACIOS.domingosComuns.length];
        prefacio = escolhida;
        motivo = "Domingo do Tempo Comum: a lista prevê dez prefácios dominicais; a sugestão alterna conforme a semana indicada no calendário.";
        categoria = "Domingo do Tempo Comum";
    } else {
        escolher("comum", "Dia ferial sem prefácio próprio identificado pela descrição da celebração: sugestão rotativa entre os prefácios Comuns da lista.", "Tempo Comum &#8212; dia ferial");
    }

    return { nome: prefacio, motivo, categoria, cor: corDia || (tl && tl.corNome) || "Não informada" };
}

function sugerirOE(tl, liturgia) {
    let sugestao = OE_DADOS[2];
    let motivo = "";
    const lit = normalizarLiturgia(liturgia);
    const dom = tl.credo && tl.semanaNum > 0;

    if (tl.tempo === "Quaresma") {
        if (tl.semanaNum >= 5 || lit.includes("paixao")) {
            sugestao = OE_DADOS[4];
            motivo = "Na etapa final da Quaresma, a OE da Reconciliação I pode acompanhar o caráter penitencial; a escolha é facultativa e depende da celebração.";
        } else {
            sugestao = OE_DADOS[3];
            motivo = "A OE IV oferece uma síntese ampla da história da salvação e pode ser usada quando seu prefácio próprio for adequado à celebração.";
        }
    } else if (tl.tempo === "Advento") {
        sugestao = OE_DADOS[2];
        motivo = "A OE III permite utilizar os prefácios próprios do Advento. A escolha final depende do formulário da Missa.";
    } else if (tl.tempo === "Natal") {
        sugestao = OE_DADOS[0];
        motivo = "O Cânon Romano pode ser usado no Natal, observadas as partes próprias do formulário celebrado.";
    } else if (tl.tempo === "Páscoa") {
        sugestao = OE_DADOS[0];
        motivo = "No Tempo Pascal, o Cânon Romano é uma opção; também se pode escolher outra Oração Eucarística adequada ao formulário e ao prefácio.";
    } else if (lit.includes("solenidade")) {
        sugestao = OE_DADOS[0];
        motivo = "O Cânon Romano é uma opção para a solenidade, observadas as rubricas e as partes próprias da celebração.";
    } else if (dom) {
        sugestao = OE_DADOS[2];
        motivo = "A OE III é uma opção adequada para o domingo; o formulário próprio e as rubricas continuam determinantes.";
    } else {
        sugestao = OE_DADOS[1];
        motivo = "A OE II é uma opção breve para dias feriais, desde que compatível com o formulário da celebração.";
    }
    return { sugestao, motivo };
}

function renderizarOE(tl, liturgia, corDia, dataObj) {
    const { sugestao, motivo } = sugerirOE(tl, liturgia);
    const indicacaoPrefacio = sugerirPrefacio(tl, liturgia, corDia, dataObj);
    const area = document.getElementById('area-eucaristica');
    const elPrefacioOrdo = document.getElementById('mp');
    if (elPrefacioOrdo) elPrefacioOrdo.textContent = indicacaoPrefacio.nome;
    const elSobre = document.getElementById('sobre-celebracao');
    if (elSobre) {
        const base = elSobre.innerHTML.replace(/<p class="prefacio-observacao">[\s\S]*?<\/p>/g, '');
        elSobre.innerHTML = base + `<p class="prefacio-observacao" style="margin-top:8px"><strong>Prefácio sugerido:</strong> ${indicacaoPrefacio.nome}</p>`;
    }

    const alts = OE_DADOS.filter(o => o.id !== sugestao.id);
    const htmlAlts = alts.map(o => `
        <div class="eu-alt-card">
            <div class="eu-alt-nome">${o.nome}</div>
            <div class="eu-alt-subtitulo">${o.subtitulo}</div>
            <div class="eu-alt-desc">${o.uso}</div>
            <div class="eu-alt-quando"><i class="fas fa-circle" style="font-size:0.4rem; margin-right:6px; opacity:0.7;"></i>${o.quando}</div>
        </div>`).join('');

    const htmlTodas = OE_DADOS.map(o => `
        <div class="eu-lista-item">
            <div class="eu-lista-header" onclick="toggleEU(this)">
                <div>
                    <div class="eu-lista-nome">${o.nome}</div>
                    <div style="font-family:var(--fonte-ui);font-size:0.8rem;color:var(--cor-secundario);margin-top:2px;">${o.subtitulo}</div>
                </div>
                <div style="display:flex;align-items:center;gap:12px;flex-shrink:0;">
                    ${o.id===sugestao.id?'<span class="eu-lista-tag rec">Sugerida Hoje</span>':''}
                    <i class="fas fa-chevron-down" style="font-size:0.9rem;color:var(--cor-secundario);transition:transform 0.3s;"></i>
                </div>
            </div>
            <div class="eu-lista-body">
                <p><strong>Uso indicado:</strong> ${o.uso}</p>
                <p>${o.desc}</p>
                <div class="eu-lista-tags-carr">${o.caracteristicas.map(c=>`<span class="eu-carr-tag">${c}</span>`).join('')}</div>
            </div>
        </div>`).join('');

    area.innerHTML = `
        <div class="eu-intro">
            <p>A <strong>sugestão de Oração Eucarística</strong> é indicativa, fundamentada no tempo litúrgico, grau da celebração e tradição pastoral do Missal Romano (3ª edição).</p>
            <div class="eu-aviso"><i class="fas fa-info-circle" style="margin-right:8px;"></i> Cabe sempre ao celebrante a escolha definitiva, conforme o caráter da assembleia.</div>
        </div>

        <div class="eu-sugestao-card">
            <div class="eu-sugestao-principal"><i class="fas fa-lightbulb" style="margin-right:8px; font-size:1.1em;"></i> Recomendação para hoje &#8212; ${tl.tempo}</div>
            <div class="eu-nome-principal">${sugestao.nome}</div>
            <div style="font-family:var(--fonte-ui);font-size:0.9rem;opacity:0.9;font-style:italic;margin-bottom:20px;">${sugestao.subtitulo}</div>
            <div class="eu-motivo">${motivo}</div>
            <div class="eu-prefacio-recomendado" style="margin-top:20px;padding:16px;background:rgba(255,255,255,.12);border:1px solid rgba(255,255,255,.28);border-radius:12px;position:relative;z-index:1;">
                <div style="font-family:var(--fonte-ui);font-size:.72rem;font-weight:700;text-transform:uppercase;letter-spacing:1.2px;margin-bottom:6px;">Prefácio sugerido &#183; ${indicacaoPrefacio.categoria}</div>
                <strong style="font-family:var(--fonte-liturgica);font-size:1.18rem;line-height:1.35;display:block;">${indicacaoPrefacio.nome}</strong>
                <p style="font-family:var(--fonte-ui);font-size:.86rem;line-height:1.55;margin-top:8px;opacity:.94;">${indicacaoPrefacio.motivo}</p>
            </div>
            <div style="margin-top:20px;display:flex;gap:10px;flex-wrap:wrap;">
                <div class="eu-badge"><i class="fas fa-calendar-alt" style="margin-right:6px;"></i>${tl.tempo}</div>
                <div class="eu-badge"><i class="fas fa-palette" style="margin-right:6px;"></i>${indicacaoPrefacio.cor}</div>
                <div class="eu-badge"><i class="fas fa-users" style="margin-right:6px;"></i>${tl.credo?'Domingo / Festa':'Féria'}</div>
            </div>
        </div>

        <div class="eu-secao-titulo">Outras opções sugeríveis para o período</div>
        <div class="eu-alternativas">${htmlAlts}</div>

        <div class="eu-secao-titulo" style="margin-top:56px;">Catálogo Completo das Orações Eucarísticas</div>
        <div class="eu-todas-lista">${htmlTodas}</div>
    `;
}

function toggleEU(header) {
    const body = header.nextElementSibling;
    const icon = header.querySelector('.fa-chevron-down');
    body.classList.toggle('aberto');
    if (icon) icon.style.transform = body.classList.contains('aberto') ? 'rotate(180deg)' : 'rotate(0)';
}

// =========================================================
// ATUALIZAÇÃO VISUAL E CORES
// =========================================================
function atualizarCores(corNome) {
    const hex = corParaHex(corNome);

    document.documentElement.style.setProperty('--cor-litur', hex);
 
    // Calcula versão mais clara para backgrounds com base no hex
    // Um truque simples usando rgba no CSS
    const r = parseInt(hex.slice(1,3), 16);
    const g = parseInt(hex.slice(3,5), 16);
    const b = parseInt(hex.slice(5,7), 16);
    document.documentElement.style.setProperty('--cor-litur-leve', `rgba(${r},${g},${b},0.08)`);

    ['cor-circulo','ordo-cor-dot'].forEach(id => {
        const el = document.getElementById(id);
        if (el) el.style.background = hex;
    });

    const s = (corNome||"").toLowerCase();
    const corFmt = s.includes("branco")?"Branco":s.includes("vermelho")?"Vermelho":
        s.includes("roxo")?"Roxo":s.includes("rosa")?"Rosa":s.includes("preto")?"Preto":"Verde";
 
    ['cor-nome-badge','ordo-cor-nome'].forEach(id => {
        const el = document.getElementById(id);
        if (el) el.textContent = corFmt;
    });
}

// =========================================================
// GERENCIAMENTO DO ORDO (DASHBOARD)
// =========================================================
function processarOrdo(hoje) {
    const tl = calcTempo(hoje);
    tlAtual = tl;
    if (corLiturgicaAtualApi) tl.corNome = corLiturgicaAtualApi;
    const M = calcMoveis(hoje.getFullYear());

    // Atualizar Cabeçalho
    const optData = { weekday:'long', day:'numeric', month:'long', year:'numeric' };
    document.getElementById('data-civil').textContent = hoje.toLocaleDateString('pt-BR', optData);
    document.getElementById('subtitulo-litur').innerHTML = `${tl.tempo} &middot; ${tl.semanaNum > 0 ? tl.semanaNum + 'ª Semana' : 'Início do Tempo'}`;
    atualizarCores(tl.corNome);

    // Atualizar Cards do Ordo
    const dias = ["Domingo","Segunda-feira","Terça-feira","Quarta-feira","Quinta-feira","Sexta-feira","Sábado"];
    document.getElementById('dia-semana').textContent = dias[hoje.getDay()];
    document.getElementById('dia-grau').textContent = 'Féria'; // Será sobrescrito pela API se for festa
    document.getElementById('tempo-nome').textContent = tl.tempo;
    document.getElementById('semana-nome').textContent = tl.semanaNum === 0 ? 'Dias Iniciais' : tl.semanaNum + 'ª Semana';
    document.getElementById('salterio').textContent = 'Semana ' + tl.salterio;

    // Barra de Progresso Animada
    setTimeout(() => {
        const pFill = document.getElementById('prog-fill');
        const pPct = document.getElementById('prog-pct');
        if(pFill && pPct) {
            pFill.style.width = tl.progress + '%';
            pPct.textContent = tl.progress + '%';
        }
    }, 150);

    // Estrutura Missa
    document.getElementById('mg').textContent = tl.gloria ? 'SIM' : 'NÃO';
    document.getElementById('mg').className = 'mi-val ' + (tl.gloria ? 'sim' : 'nao');
    document.getElementById('mc').textContent = tl.credo ? 'SIM' : 'NÃO';
    document.getElementById('mc').className = 'mi-val ' + (tl.credo ? 'sim' : 'nao');
    document.getElementById('mp').textContent = sugerirPrefacio(tl, liturgiaAtual, corLiturgicaAtualApi || tl.corNome, hoje).nome;

    // Ciclos
    const anoCiclo = hoje >= M.adventoStart ? hoje.getFullYear() + 1 : hoje.getFullYear();
    const r = anoCiclo % 3;
    document.getElementById('ciclo-d').textContent = r===1 ? 'Ano A (Mt)' : r===2 ? 'Ano B (Mc)' : 'Ano C (Lc)';
    document.getElementById('ciclo-s').textContent = anoCiclo % 2 !== 0 ? 'Ano I (Ímpar)' : 'Ano II (Par)';

    // Liturgia das Horas (Hora Atual)
    const hr = new Date().getHours();
    ['h0','h1','h2','h3','h4'].forEach(id => {
        const el = document.getElementById(id);
        if(el) el.className = 'hora-tag';
    });
    const hAtual = hr < 6 ? 'h0' : hr < 9 ? 'h1' : hr < 17 ? 'h2' : hr < 20 ? 'h3' : 'h4';
    const tagAtual = document.getElementById(hAtual);
    if(tagAtual) tagAtual.className = 'hora-tag atual';

    // Festas Móveis
    document.getElementById('moveis-ano').textContent = hoje.getFullYear();
    const moveis = [
        {n:'Quarta-feira de Cinzas', d:M.cinzas},
        {n:'Páscoa da Ressurreição', d:M.pascoa},
        {n:'Ascensão do Senhor', d:M.ascensao},
        {n:'Pentecostes', d:M.pentecostes},
        {n:'Corpus Christi', d:M.corpusChristi},
        {n:'Sagrado Coração', d:M.sagradoCoracao},
        {n:'Cristo Rei do Universo', d:M.cristoRei},
        {n:'Natal do Senhor', d:M.natal}
    ];
 
    document.getElementById('moveis-lista').innerHTML = moveis.map(item => {
        const diff = diffDays(strip(hoje), item.d);
        const diffTxt = diff === 0 ? '🔆 Hoje' : diff > 0 ? `em ${diff} dias` : `há ${Math.abs(diff)} dias`;
        const classeData = diff === 0 ? 'hoje-festa' : '';
 
        return `
        <div class="movel-item ${classeData}">
            <div class="movel-nome">${item.n}</div>
            <div style="text-align:right;">
                <div class="movel-data">${item.d.toLocaleDateString('pt-BR',{day:'2-digit',month:'2-digit'})}</div>
                <div class="movel-diff">${diffTxt}</div>
            </div>
        </div>`;
    }).join('');

    // Texto descritivo base
    const sobreEl = document.getElementById('sobre-celebracao');
    if (sobreEl) {
        let sobre = `<strong>Tempo ${tl.tempo}</strong>, ${tl.semanaNum > 0 ? tl.semanaNum + 'ª Semana' : ''} &#8212; Semana do Saltério ${tl.salterio}. `;
        sobre += `Ciclo ${anoCiclo%3===1?'A':anoCiclo%3===2?'B':'C'} (${anoCiclo%2!==0?'Ano I':'Ano II'}). `;
        if (tl.gloria && tl.credo) sobre += 'Missa dominical festiva com Glória e Profissão de Fé. ';
        else if (!tl.gloria && !tl.credo) sobre += 'Missa ferial ordinária (sem hino do Glória e sem Credo). ';
        sobre += `O Prefácio indicado é o ${tl.prefacio}.`;
        sobreEl.innerHTML = sobre;
    }

    // Scroll Horizontal de Datas no Topo do Ordo
    renderizarScrollDatas(hoje);

    renderizarOE(tl, liturgiaAtual, corLiturgicaAtualApi || tl.corNome, hoje);
    renderizarPanoramaSemana();
}

function renderizarScrollDatas(hoje) {
    const scrollCont = document.getElementById('scroll-datas');
    scrollCont.innerHTML = '';
    const DW = ['Dom','Seg','Ter','Qua','Qui','Sex','Sáb'];
 
    for (let i = -10; i <= 15; i++) {
        const d = addDays(hoje, i);
        const ativo = sameDay(d, hoje);
        const div = document.createElement('div');
        div.className = 'chip-data' + (ativo ? ' ativo' : '');
        div.onclick = () => { 
            document.getElementById('seletor-data').value = isoDoDia(d); 
            orquestrar(d); 
        };
        const iso = isoDoDia(d);
        const corReal = cacheSemana && cacheSemana[iso] ? cacheSemana[iso].cor : null;
        const dotHtml = corReal ? `<div class="chip-cor-dot" style="background:${corParaHex(corReal)}"></div>` : '';
        div.innerHTML = `<div class="dw">${DW[d.getDay()]}</div><div class="dd">${d.getDate()}</div>${dotHtml}`;
        scrollCont.appendChild(div);
    }
 
    setTimeout(() => {
        const ac = document.querySelector('.chip-data.ativo');
        if(ac) ac.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
    }, 100);
}

// =========================================================
// PANORAMA REAL DA SEMANA (usa o parâmetro periodo=7 da API)
// =========================================================
async function carregarPanoramaSemana() {
    if (cacheSemana) { renderizarPanoramaSemana(); return; }
    try {
        const resp = await fetch('https://liturgia.up.railway.app/v2/?periodo=7');
        if (!resp.ok) throw new Error('Falha ao buscar período');
        const lista = await resp.json();
        const arr = Array.isArray(lista) ? lista : (lista.periodo || lista.dados || []);
        cacheSemana = {};
        arr.forEach(dia => {
            if (!dia || !dia.data) return;
            const [dd, mm, yyyy] = dia.data.split('/');
            const iso = `${yyyy}-${mm}-${dd}`;
            cacheSemana[iso] = { cor: dia.cor, liturgia: dia.liturgia };
            // também alimenta o cache principal de liturgia para evitar nova busca
            if (!cacheLiturgia.has(iso)) cacheLiturgia.set(iso, dia);
        });
    } catch(e) {
        console.error('Erro ao carregar panorama da semana:', e);
        cacheSemana = {};
    }
    renderizarPanoramaSemana();
    if (dataAtualObj) renderizarScrollDatas(dataAtualObj);
}

function renderizarPanoramaSemana() {
    const cont = document.getElementById('semana-strip-container');
    if (!cont) return;
    if (!cacheSemana) {
        cont.innerHTML = '<div class="semana-carregando"><i class="fas fa-circle-notch fa-spin"></i> Consultando cores reais dos próximos dias...</div>';
        return;
    }
    const hojeReal = strip(new Date());
    const DW = ['Dom','Seg','Ter','Qua','Qui','Sex','Sáb'];
    let html = '<div class="semana-strip">';
    for (let i = 0; i < 7; i++) {
        const d = addDays(hojeReal, i);
        const iso = isoDoDia(d);
        const info = cacheSemana[iso];
        const hex = info ? corParaHex(info.cor) : corParaHex(calcTempo(d).corNome);
        const ehHoje = i === 0;
        html += `
        <div class="semana-dia ${ehHoje ? 'hoje-strip' : ''}" title="${info && info.liturgia ? info.liturgia : ''}" onclick="document.getElementById('seletor-data').value='${iso}'; orquestrar(new Date(${d.getFullYear()},${d.getMonth()},${d.getDate()}));">
            <div class="sd-dw">${DW[d.getDay()]}</div>
            <div class="sd-dd">${d.getDate()}</div>
            <div class="sd-dot" style="background:${hex}"></div>
        </div>`;
    }
    html += '</div>';
    cont.innerHTML = html;
}

// =========================================================
// FORMATAÇÃO E PARSER BÍBLICO
// =========================================================
function limpar(texto) {
    let t = texto || "";
    t = t.replace(/O Senhor esteja convosco\.?(<br>\s*)*/gi,'');
    t = t.replace(/Ele est[aá] no meio de n[oó]s\.?/gi,'');
    t = t.replace(/Proclama[cç][aã]o do Evangelho.*?(<br>|\.|:)/gi,'');
    t = t.replace(/Palavra da Salva[cç][aã]o\.?/gi,'');
    t = t.replace(/Palavra do Senhor\.?/gi,'');
    t = t.replace(/Gl[oó]ria a v[oó]s,? Senhor\.?/gi,'');
    t = t.replace(/Gra[cç]as a Deus\.?/gi,'');
    t = t.replace(/^(<br>\s*)+|(<br>\s*)+$/g,'');
    return t.trim();
}

function contarPalavras(texto) {
    if (!texto) return 0;
    return (texto.replace(/<br\s*\/?>/gi,' ').replace(/<[^>]+>/g,' ').match(/\S+/g) || []).length;
}

function formatarBiblico(texto) {
    if (!texto) return '';
    return limpar(texto).split(/(?:\r\n|\n|\r|<br>)/).filter(l => l.trim() !== '').map(linha => {
        linha = linha.trim();
        const m = linha.match(/^([\d\.\-]+[a-zA-Z]?)\s+(.*)/); // Procura por versículos no início
        if (m) {
            return `<div class="leitura-paragrafo"><div class="v-num">${m[1]}</div><div class="v-texto">${m[2]}</div></div>`;
        }
        return `<div class="leitura-paragrafo"><div class="v-num"></div><div class="v-texto">${linha}</div></div>`;
    }).join('');
}

function formatarParag(texto) {
    if (!texto) return '';
    return texto.split(/(?:\r\n|\n|\r|<br>)/).filter(l => l.trim() !== '').map(l => `<p>${l.trim()}</p>`).join('');
}


function escaparHTML(valor) {
    return String(valor == null ? '' : valor).replace(/[&<>"']/g, caractere => ({
        '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[caractere]));
}

async function buscarAclamacaoCNBB(dataISO) {
    if (cacheAclamacaoCNBB.has(dataISO)) return cacheAclamacaoCNBB.get(dataISO);
    const requisicao = (async () => {
        const url = `https://api-liturgia.edicoescnbb.com.br/contents/in/date/${encodeURIComponent(dataISO)}`;
        const resposta = await fetch(url, { method: 'GET', mode: 'cors', cache: 'no-store' });
        if (!resposta.ok) throw new Error(`CNBB respondeu com status ${resposta.status}`);
        const json = await resposta.json();
        const html = json?.content?.body || '';
        if (!html) throw new Error('A CNBB não retornou o corpo da liturgia');
        // Preserve boundaries from HTML blocks. Aclamação without a clear Gospel boundary is rejected.
        const htmlComQuebras = html
            .replace(/<br\s*\/?\s*>/gi, '\n')
            .replace(/<\/(?:p|div|center|h[1-6]|li|tr|table|blockquote|section|article)>/gi, '\n');
        const recipiente = document.createElement('div');
        recipiente.innerHTML = htmlComQuebras;
        const linhas = (recipiente.textContent || '')
            .replace(/\u00a0/g, ' ')
            .split(/\r?\n+/)
            .map(l => l.replace(/\s+/g, ' ').trim())
            .filter(Boolean);
        const normLinha = linha => normalizarLiturgia(linha).replace(/[.:;&#8212;&#8211;-]/g, ' ').replace(/\s+/g, ' ').trim();
        const indiceTitulo = linhas.findIndex(l => normLinha(l) === 'aclamacao ao evangelho');
        if (indiceTitulo < 0) throw new Error('Título isolado da Aclamação não encontrado');
        const indiceEvangelho = linhas.findIndex((l, i) => i > indiceTitulo && /^evangelho(?:\s|$)/i.test(normLinha(l)) && l.length < 120);
        if (indiceEvangelho < 0) throw new Error('Cabeçalho do Evangelho não encontrado; aclamação recusada para evitar incluir o texto evangélico');
        if (indiceEvangelho <= indiceTitulo + 1) throw new Error('Bloco da aclamação vazio ou malformado');
        const depoisTitulo = linhas.slice(indiceTitulo + 1, indiceEvangelho).join(' ').trim();
        const rMatch = /(?:^|\s)R\.\s*/i.exec(depoisTitulo);
        if (!rMatch) throw new Error('Refrão não identificado no texto oficial da CNBB');
        const referencia = depoisTitulo.slice(0, rMatch.index).trim();
        const depoisR = depoisTitulo.slice(rMatch.index + rMatch[0].length).trim();
        const vMatch = /(?:^|\s)V\.\s*/i.exec(depoisR);
        const refrao = (vMatch ? depoisR.slice(0, vMatch.index) : depoisR).trim();
        const verso = vMatch ? depoisR.slice(vMatch.index + vMatch[0].length).trim() : '';
        if (!refrao) throw new Error('Refrão oficial vazio');
        return { referencia, refrao, verso, fonte: 'CNBB', data: dataISO };
    })();
    cacheAclamacaoCNBB.set(dataISO, requisicao);
    try {
        return await requisicao;
    } catch (erro) {
        cacheAclamacaoCNBB.delete(dataISO);
        throw erro;
    }
}

function montarHTMLAclamacao(ac) {
    if (!ac) return '';
    const fonte = `<a href="https://www.cnbb.org.br/liturgia-diaria/" target="_blank" rel="noopener noreferrer" style="float:right;font-family:var(--fonte-ui);font-size:.72rem;font-weight:600;text-decoration:none;color:var(--cor-rubrica);">Fonte: CNBB <i class="fas fa-external-link-alt"></i></a>`;
    if (ac.refrao || ac.verso) {
        return `<aside class="aclamacao-bloco" id="bloco-aclamacao">
            <div class="aclamacao-titulo">Aclamação ao Evangelho ${fonte}</div>
            ${ac.referencia ? `<span class="aclamacao-ref">${escaparHTML(ac.referencia)}</span>` : ''}
            ${ac.refrao ? `<div class="aclamacao-texto"><span class="r">&#8479;.</span> ${escaparHTML(ac.refrao)}</div>` : ''}
            ${ac.verso ? `<div class="aclamacao-texto" style="margin-top:8px;"><span class="r">&#8483;.</span> ${escaparHTML(ac.verso)}</div>` : ''}
        </aside>`;
    }
    if (ac.texto) {
        const textoSeguro = escaparHTML(ac.texto).replace(/(?:\r\n|\n|\r)/g, '<br>')
            .replace(/R\./g, '<span class="r">&#8479;.</span>').replace(/V\./g, '<span class="r">&#8483;.</span>');
        return `<aside class="aclamacao-bloco" id="bloco-aclamacao"><div class="aclamacao-titulo">Aclamação ao Evangelho ${fonte}</div>${ac.referencia ? `<span class="aclamacao-ref">${escaparHTML(ac.referencia)}</span>` : ''}<div class="aclamacao-texto">${textoSeguro}</div></aside>`;
    }
    return '';
}

function atualizarAclamacaoNaPagina(dataISO, aclamacao) {
    if (!dataAtualObj || isoDoDia(dataAtualObj) !== dataISO) return;
    const selecao = celebracoesDia.find(c => c.id === celebracaoAtualId);
    if (selecao && selecao.principal === false) return;
    if (aclamacao && dadosLiturgia) dadosLiturgia.aclamacaoCNBB = aclamacao;
    const bloco = document.getElementById('bloco-aclamacao');
    if (bloco && aclamacao) bloco.outerHTML = montarHTMLAclamacao(aclamacao);
    else if (bloco && !aclamacao && !bloco.dataset.fallback) {
        bloco.innerHTML = `<div class="aclamacao-titulo">Aclamação ao Evangelho <a href="https://www.cnbb.org.br/liturgia-diaria/" target="_blank" rel="noopener noreferrer" style="float:right;font-family:var(--fonte-ui);font-size:.72rem;color:var(--cor-rubrica);">Consultar CNBB <i class="fas fa-external-link-alt"></i></a></div><div class="aclamacao-texto">Não foi possível carregar o refrão oficial neste momento.</div>`;
    }
}

function solicitarAclamacaoCNBB(dataISO) {
    // A CNBB publica um formulário diário por data; em 24 e 25/12 isso pode
    // corresponder a outra Missa. Nesses dias usamos somente a aclamação ligada ao ID do formulário.
    if (/-12-(24|25)$/.test(dataISO || '')) return;
    const idSolicitado = celebracaoAtualId;
    buscarAclamacaoCNBB(dataISO)
        .then(ac => {
            if (celebracaoAtualId !== idSolicitado) return;
            atualizarAclamacaoNaPagina(dataISO, ac);
        })
        .catch(erro => {
            if (celebracaoAtualId !== idSolicitado) return;
            console.warn('Não foi possível consultar a aclamação na CNBB:', erro);
            atualizarAclamacaoNaPagina(dataISO, null);
        });
}

// =========================================================
// CELEBRAÇÕES MÚLTIPLAS &#8212; API V3
// =========================================================
function normalizarOpcaoV3(opcao) {
    return {
        titulo: opcao?.titulo || '',
        referencia: opcao?.referencia || '',
        refrao: opcao?.refrao || '',
        texto: opcao?.texto || ''
    };
}

function normalizarCelebracaoV3(celebracao) {
    const leituras = { primeiraLeitura: [], salmo: [], segundaLeitura: [], evangelho: [], extras: [] };
    (celebracao?.leituras || []).slice().sort((a,b) => (a.ordem || 0) - (b.ordem || 0)).forEach(item => {
        const opcoes = Array.isArray(item.opcoes) && item.opcoes.length ? item.opcoes : [{ texto: '' }];
        const convertidas = opcoes.map(normalizarOpcaoV3);
        const tipo = normalizarLiturgia(item.tipo || '');
        const rotulo = item.rotulo || '';
        const rotuloNorm = normalizarLiturgia(rotulo);
        if (tipo === 'salmo') {
            leituras.salmo.push(...convertidas);
        } else if (tipo === 'evangelho') {
            leituras.evangelho.push(...convertidas);
        } else if (tipo === 'extra') {
            convertidas.forEach(op => leituras.extras.push({ tipo: rotulo, titulo: rotulo, texto: op.texto, referencia: op.referencia }));
        } else {
            const segunda = /segunda|epistola|carta aos|carta de sao paulo/i.test(rotuloNorm);
            leituras[segunda ? 'segundaLeitura' : 'primeiraLeitura'].push(...convertidas);
        }
    });
    const extrasOracoes = (celebracao?.oracoes?.extras || []).map(x => ({ titulo: x.titulo || 'Oração complementar', texto: x.texto || '' }));
    return {
        id: celebracao.id,
        principal: !!celebracao.principal,
        liturgia: celebracao.liturgia || 'Celebração litúrgica',
        cor: celebracao.cor || '',
        oracoes: { ...(celebracao.oracoes || {}), extras: extrasOracoes },
        antifonas: celebracao.antifonas || {},
        aclamacao: celebracao.aclamacao || null,
        leituras,
        sequenciaV3: (celebracao?.leituras || []).slice().sort((a,b) => (a.ordem || 0) - (b.ordem || 0)).map(item => ({
            ordem: item.ordem, tipo: item.tipo || 'leitura', rotulo: item.rotulo || '',
            opcoes: (Array.isArray(item.opcoes) && item.opcoes.length ? item.opcoes : [{ texto: '' }]).map(normalizarOpcaoV3)
        }))
    };
}

function atualizarURLCelebracao() {
    try {
        const url = new URL(window.location.href);
        url.searchParams.set('data', dataAtualObj ? isoDoDia(dataAtualObj) : '');
        if (celebracoesDia.length > 1 && celebracaoAtualId) url.searchParams.set('celebracao', celebracaoAtualId);
        else url.searchParams.delete('celebracao');
        window.history.replaceState({}, '', url);
    } catch(e) {}
}

function renderizarSeletorCelebracoes() {
    const wrap = document.getElementById('seletor-celebracao-wrap');
    const select = document.getElementById('seletor-celebracao');
    if (!wrap || !select) return;
    if (celebracoesDia.length < 2) {
        wrap.style.display = 'none';
        select.innerHTML = '';
        return;
    }
    const selecionada = celebracoesDia.find(c => c.id === celebracaoAtualId) || celebracoesDia.find(c => c.principal) || celebracoesDia[0];
    celebracaoAtualId = selecionada.id;
    select.innerHTML = celebracoesDia.map(c => {
        const label = `${c.liturgia}${c.principal ? ' &#8212; principal do dia' : ''}`;
        return `<option value="${escaparHTML(c.id)}" ${c.id === celebracaoAtualId ? 'selected' : ''}>${escaparHTML(label)}</option>`;
    }).join('');
    const ajuda = document.getElementById('seletor-celebracao-ajuda');
    if (ajuda) ajuda.textContent = 'A troca atualiza leituras, cor e orações desta celebração.';
    wrap.style.display = 'flex';
}

function selecionarCelebracao(id) {
    const selecionada = celebracoesDia.find(c => c.id === id);
    if (!selecionada) return;
    celebracaoAtualId = selecionada.id;
    dadosLiturgia = normalizarCelebracaoV3(selecionada);
    renderizarTelasConteudo(dadosLiturgia);
    atualizarURLCelebracao();
    if (selecionada.principal) solicitarAclamacaoCNBB(dataAtualObj ? isoDoDia(dataAtualObj) : '');
}

function criarFormularioNatalSuplementar(tipo) {
    const notaOracoes = [{ titulo: 'Orações do formulário', texto: 'As fontes públicas usadas para completar este formulário fornecem as leituras e a aclamação, mas não fornecem as orações próprias do Missal. Para evitar mostrar orações de outra Missa, elas não são substituídas por textos de outra celebração.' }];
    if (tipo === 'vigilia') {
        return {
            id: 'missa-vespertina-vigilia-natal', liturgia: 'Missa Vespertina da Vigília do Natal', cor: 'Branco', principal: false,
            oracoes: { coleta: '', oferendas: '', comunhao: '', extras: notaOracoes }, antifonas: {},
            aclamacao: { referencia: 'Mt 1,23', refrao: 'Aleluia, Aleluia, Aleluia.', verso: 'Amanhã será varrida da terra a iniquidade e sobre nós há de reinar o Salvador do mundo.', fonte: 'Formulário da Missa da Vigília' },
            leituras: [
                { ordem: 1, tipo: 'leitura', rotulo: 'Primeira Leitura', opcoes: [{ referencia: 'Is 62,1-5', titulo: 'Leitura do Livro do Profeta Isaías', texto: `1 Por amor de Sião não me calarei, por amor de Jerusalém não descansarei, enquanto não surgir nela, como um luzeiro, a justiça e não se acender nela, como uma tocha, a salvação.
2 As nações verão a tua justiça, todos os reis verão a tua glória; serás chamada com um nome novo, que a boca do Senhor há de designar.
3 E serás uma coroa de glória na mão do Senhor, um diadema real nas mãos de teu Deus.
4 Não mais te chamarão Abandonada, e tua terra não mais será chamada Deserta; teu nome será Minha Predileta e tua terra será a Bem-Casada, pois o Senhor agradou-se de ti e tua terra será desposada.
5 Assim como o jovem desposa a donzela, assim teus filhos te desposam; e como a noiva é a alegria do noivo, assim também tu és a alegria de teu Deus.` }] },
                { ordem: 2, tipo: 'salmo', rotulo: 'Salmo Responsorial', opcoes: [{ referencia: 'Sl 88(89),4-5.16-17.27.29', refrao: 'Senhor, eu cantarei eternamente o vosso amor!', texto: `Eu firmei uma Aliança com meu servo, meu eleito, e fiz um juramento a Davi, meu servidor: para sempre, no teu trono, firmarei tua linhagem, de geração em geração garantirei o teu reinado.
Quão feliz é aquele povo que conhece a alegria: seguirá pelo caminho, sempre à luz de vossa face! Exultará de alegria em vosso nome dia a dia, e com grande entusiasmo exaltará vossa justiça.
Ele então me invocará: &#8220;Ó Senhor, vós sois meu Pai, sois meu Deus, sois meu Rochedo onde encontro a salvação!&#8221; Guardarei eternamente para ele a minha graça e com ele firmarei minha Aliança indissolúvel.` }] },
                { ordem: 3, tipo: 'leitura', rotulo: 'Segunda Leitura', opcoes: [{ referencia: 'At 13,16-17.22-25', titulo: 'Leitura dos Atos dos Apóstolos', texto: `16 Tendo chegado a Antioquia da Pisídia, Paulo levantou-se na sinagoga, fez um sinal com a mão e disse: &#8220;Israelitas e vós que temeis a Deus, escutai!
17 O Deus deste povo de Israel escolheu os nossos antepassados e fez deles um grande povo quando moravam como estrangeiros no Egito; e de lá os tirou com braço poderoso.
22 Em seguida, Deus fez surgir Davi como rei e assim testemunhou a seu respeito: &#8216;Encontrei Davi, filho de Jessé, homem segundo o meu coração, que vai fazer em tudo a minha vontade&#8217;.
23 Conforme prometera, da descendência de Davi Deus fez surgir para Israel um Salvador, que é Jesus.
24 Antes que ele chegasse, João pregou um batismo de conversão para todo o povo de Israel.
25 Estando para terminar sua missão, João declarou: &#8216;Eu não sou aquele que pensais que eu seja! Mas vede: depois de mim vem aquele, do qual nem mereço desamarrar as sandálias&#8217;.` }] },
                { ordem: 4, tipo: 'evangelho', rotulo: 'Evangelho', opcoes: [
                    { referencia: 'Mt 1,1-25 (forma longa)', titulo: 'Proclamação do Evangelho de Jesus Cristo segundo Mateus', texto: `1 Livro da origem de Jesus Cristo, filho de Davi, filho de Abraão.
2 Abraão gerou Isaac; Isaac gerou Jacó; Jacó gerou Judá e seus irmãos.
3 Judá gerou Farés e Zara, cuja mãe era Tamar. Farés gerou Esrom; Esrom gerou Aram.
4 Aram gerou Aminadab; Aminadab gerou Naasson; Naasson gerou Salmon.
5 Salmon gerou Booz, cuja mãe era Raab. Booz gerou Jobed, cuja mãe era Rute. Jobed gerou Jessé.
6 Jessé gerou o rei Davi. Davi gerou Salomão, daquela que tinha sido a mulher de Urias.
7 Salomão gerou Roboão; Roboão gerou Abias; Abias gerou Asa.
8 Asa gerou Josafá; Josafá gerou Jorão; Jorão gerou Ozias.
9 Ozias gerou Joatão; Joatão gerou Acaz; Acaz gerou Ezequias.
10 Ezequias gerou Manassés; Manassés gerou Amon; Amon gerou Josias.
11 Josias gerou Jeconias e seus irmãos, no tempo do exílio na Babilônia.
12 Depois do exílio na Babilônia, Jeconias gerou Salatiel; Salatiel gerou Zorobabel.
13 Zorobabel gerou Abiud; Abiud gerou Eliaquim; Eliaquim gerou Azor.
14 Azor gerou Sadoc; Sadoc gerou Aquim; Aquim gerou Eliud.
15 Eliud gerou Eleazar; Eleazar gerou Matã; Matã gerou Jacó.
16 Jacó gerou José, o esposo de Maria, da qual nasceu Jesus, que é chamado o Cristo.
17 Assim, as gerações desde Abraão até Davi são quatorze; de Davi até o exílio na Babilônia, quatorze; e do exílio na Babilônia até Cristo, quatorze.
18 A origem de Jesus Cristo foi assim: Maria, sua mãe, estava prometida em casamento a José e, antes de viverem juntos, ela ficou grávida pela ação do Espírito Santo.
19 José, seu marido, era justo e, não querendo denunciá-la, resolveu abandonar Maria em segredo.
20 Enquanto José pensava nisso, eis que o anjo do Senhor apareceu-lhe em sonho e lhe disse: &#8220;José, filho de Davi, não tenhas medo de receber Maria como tua esposa, porque ela concebeu pela ação do Espírito Santo.
21 Ela dará à luz um filho e tu lhe darás o nome de Jesus, pois ele vai salvar o seu povo dos seus pecados&#8221;.
22 Tudo isso aconteceu para se cumprir o que o Senhor havia dito pelo profeta: 23 &#8220;Eis que a virgem conceberá e dará à luz um filho. Ele será chamado pelo nome de Emanuel, que significa: Deus está conosco&#8221;.
24 Quando acordou, José fez conforme o anjo do Senhor havia mandado e aceitou sua esposa.
25 E, sem ter relações com ela, Maria deu à luz um filho. E José deu ao Menino o nome de Jesus.` },
                    { referencia: 'Mt 1,18-25 (forma breve)', titulo: 'Proclamação do Evangelho de Jesus Cristo segundo Mateus', texto: `18 A origem de Jesus Cristo foi assim: Maria, sua mãe, estava prometida em casamento a José e, antes de viverem juntos, ela ficou grávida pela ação do Espírito Santo.
19 José, seu marido, era justo e, não querendo denunciá-la, resolveu abandonar Maria em segredo.
20 Enquanto José pensava nisso, eis que o anjo do Senhor apareceu-lhe em sonho e lhe disse: &#8220;José, filho de Davi, não tenhas medo de receber Maria como tua esposa, porque ela concebeu pela ação do Espírito Santo.
21 Ela dará à luz um filho e tu lhe darás o nome de Jesus, pois ele vai salvar o seu povo dos seus pecados&#8221;.
22 Tudo isso aconteceu para se cumprir o que o Senhor havia dito pelo profeta: 23 &#8220;Eis que a virgem conceberá e dará à luz um filho. Ele será chamado pelo nome de Emanuel, que significa: Deus está conosco&#8221;.
24 Quando acordou, José fez conforme o anjo do Senhor havia mandado e aceitou sua esposa.
25 E, sem ter relações com ela, Maria deu à luz um filho. E José deu ao Menino o nome de Jesus.` }
                ] }
            ]
        };
    }
    return {
        id: 'missa-da-aurora-natal-do-senhor', liturgia: 'Missa da Aurora do Natal do Senhor', cor: 'Branco', principal: false,
        oracoes: { coleta: '', oferendas: '', comunhao: '', extras: notaOracoes }, antifonas: {},
        aclamacao: { referencia: 'Lc 2,14', refrao: 'Aleluia, Aleluia, Aleluia.', verso: 'Glória a Deus nos altos céus, e paz na terra entre os homens, que ele ama.', fonte: 'Formulário da Missa da Aurora' },
        leituras: [
            { ordem: 1, tipo: 'leitura', rotulo: 'Primeira Leitura', opcoes: [{ referencia: 'Is 62,11-12', titulo: 'Leitura do Livro do Profeta Isaías', texto: `11 Eis que o Senhor fez-se ouvir até as extremidades da terra: &#8220;Dizei à cidade de Sião: Eis que está chegando o teu salvador, com a recompensa já em suas mãos e o prêmio à sua disposição.
12 O povo será chamado Povo Santo, os Resgatados do Senhor; e tu terás por nome Desejada, Cidade-não-abandonada&#8221;.` }] },
            { ordem: 2, tipo: 'salmo', rotulo: 'Salmo Responsorial', opcoes: [{ referencia: 'Sl 96(97),1.6.11-12', refrao: 'Brilha hoje uma luz sobre nós, pois nasceu para nós o Senhor.', texto: `Deus é Rei! Exulte a terra de alegria, e as ilhas numerosas rejubilem! E proclama o céu sua justiça, todos os povos podem ver a sua glória.
Uma luz já se levanta para os justos, e a alegria para os retos corações. Homens justos, alegrai-vos no Senhor, celebrai e bendizei seu santo nome!` }] },
            { ordem: 3, tipo: 'leitura', rotulo: 'Segunda Leitura', opcoes: [{ referencia: 'Tt 3,4-7', titulo: 'Leitura da Carta de São Paulo a Tito', texto: `4 Manifestou-se a bondade de Deus, nosso Salvador, e o seu amor pelos homens: 5 Ele salvou-nos, não por causa dos atos de justiça que tivéssemos praticado, mas por sua misericórdia, quando renascemos e fomos renovados no batismo pelo Espírito Santo, 6 que ele derramou abundantemente sobre nós por meio de nosso Salvador Jesus Cristo. 7 Justificados assim pela sua graça, nos tornamos na esperança herdeiros da vida eterna.` }] },
            { ordem: 4, tipo: 'evangelho', rotulo: 'Evangelho', opcoes: [{ referencia: 'Lc 2,15-20', titulo: 'Proclamação do Evangelho de Jesus Cristo segundo Lucas', texto: `15 Quando os anjos se afastaram, voltando para o céu, os pastores disseram entre si: &#8220;Vamos a Belém ver este acontecimento que o Senhor nos revelou&#8221;.
16 Os pastores foram às pressas a Belém e encontraram Maria e José, e o recém-nascido deitado na manjedoura.
17 Tendo-o visto, contaram o que lhes fora dito sobre o menino.
18 E todos os que ouviram os pastores ficaram maravilhados com aquilo que contavam.
19 Quanto a Maria, guardava todos esses fatos e meditava sobre eles em seu coração.
20 Os pastores voltaram, glorificando e louvando a Deus por tudo o que tinham visto e ouvido, conforme lhes tinha sido dito.` }] }
        ]
    };
}

function aplicarRespostaV3(dataISO, resposta) {
    const itens = Array.isArray(resposta?.celebracoes) ? resposta.celebracoes.slice() : [];
    if (!itens.length) throw new Error(resposta?.erro || 'Nenhuma celebração disponível para esta data.');
    if (dataISO.endsWith('-12-24')) {
        const missaManha = itens.find(c => c.id === 'missa-da-manha-natal-do-senhor');
        if (missaManha) missaManha.liturgia = 'Missa da manhã (Advento &#8212; 24 de dezembro)';
        if (!itens.some(c => c.id === 'missa-vespertina-vigilia-natal')) {
            const vigilia = criarFormularioNatalSuplementar('vigilia');
            const indiceNoite = itens.findIndex(c => /missa da noite/i.test(c.liturgia || ''));
            itens.splice(indiceNoite >= 0 ? indiceNoite : itens.length, 0, vigilia);
        }
    }
    if (dataISO.endsWith('-12-25') && !itens.some(c => c.id === 'missa-da-aurora-natal-do-senhor')) {
        const aurora = criarFormularioNatalSuplementar('aurora');
        const indiceDia = itens.findIndex(c => /missa do dia|solenidade/i.test(c.liturgia || ''));
        itens.splice(indiceDia >= 0 ? indiceDia : itens.length, 0, aurora);
    }
    if (dataISO.endsWith('-12-24') || dataISO.endsWith('-12-25')) {
        const aclamasNatal = {
            'missa-da-manha-natal-do-senhor': { referencia: 'Lc 1,78-79', refrao: 'Aleluia, Aleluia, Aleluia.', verso: 'Ó Sol da manhã, ó Sol de justiça, da eterna luz esplendor: vinde brilhar para o povo sentado na sombra da morte.', fonte: 'Formulário do dia 24 de dezembro' },
            'missa-vespertina-vigilia-natal': { referencia: 'Mt 1,23', refrao: 'Aleluia, Aleluia, Aleluia.', verso: 'Amanhã será varrida da terra a iniquidade e sobre nós há de reinar o Salvador do mundo.', fonte: 'Missa Vespertina da Vigília' },
            'missa-da-noite-natal-do-senhor': { referencia: 'Lc 2,10-11', refrao: 'Aleluia, Aleluia, Aleluia.', verso: 'Eu vos trago a boa nova de uma grande alegria: é que hoje vos nasceu o Salvador, Cristo, o Senhor.', fonte: 'Missa da Noite' },
            'missa-da-aurora-natal-do-senhor': { referencia: 'Lc 2,14', refrao: 'Aleluia, Aleluia, Aleluia.', verso: 'Glória a Deus nos altos céus, e paz na terra entre os homens, que ele ama.', fonte: 'Missa da Aurora' },
            'natal-de-nosso-senhor-jesus-cristo-solenidade': { referencia: 'Is 9,1', refrao: 'Aleluia, Aleluia, Aleluia.', verso: 'Despontou o santo dia para nós: ó nações, vinde adorar o Senhor Deus, porque hoje grande luz brilhou na terra!', fonte: 'Missa do Dia' }
        };
        itens.forEach(item => {
            const ac = aclamasNatal[item.id];
            if (ac) item.aclamacao = ac;
        });
    }
    celebracoesDia = itens;
    const escolhida = (celebracaoAtualId && itens.find(c => c.id === celebracaoAtualId))
        || (dataISO === dataUrlInicial && celebracaoUrlInicial && itens.find(c => c.id === celebracaoUrlInicial))
        || itens.find(c => c.principal)
        || itens[0];
    celebracaoAtualId = escolhida.id;
    dadosLiturgia = normalizarCelebracaoV3(escolhida);
    renderizarSeletorCelebracoes();
    renderizarTelasConteudo(dadosLiturgia);
    atualizarURLCelebracao();
    if (escolhida.principal) solicitarAclamacaoCNBB(dataISO);
}

// =========================================================
// INTEGRAÇÃO COM API LITÚRGICA V3 E RENDERIZAÇÃO DOM
// =========================================================
async function buscarAPI(dataISO) {
    const aL = document.getElementById('area-leituras');
    const aM = document.getElementById('area-missal');
    if (cacheCelebracoesV3.has(dataISO)) {
        aplicarRespostaV3(dataISO, cacheCelebracoesV3.get(dataISO));
        return;
    }
    celebracoesDia = [];
    celebracaoAtualId = dataISO === dataUrlInicial ? celebracaoUrlInicial : null;
    renderizarSeletorCelebracoes();
    aL.innerHTML = '<div class="loading"><i class="fas fa-bible"></i> Consultando as celebrações do dia...</div>';
    aM.innerHTML = '<div class="loading"><i class="fas fa-book-open"></i> Consultando o Missal...</div>';
    const [ano, mes, dia] = dataISO.split('-');
    const url = `https://liturgia.up.railway.app/v3/?dia=${encodeURIComponent(dia)}&mes=${encodeURIComponent(mes)}&ano=${encodeURIComponent(ano)}`;
    try {
        const resp = await fetch(url, { method: 'GET', mode: 'cors', cache: 'no-store' });
        if (!resp.ok) throw new Error(`Falha na resposta da API (HTTP ${resp.status})`);
        const resposta = await resp.json();
        if (!Array.isArray(resposta?.celebracoes)) throw new Error('A API não retornou a lista de celebrações esperada.');
        cacheCelebracoesV3.set(dataISO, resposta);
        if (dataAtualObj && isoDoDia(dataAtualObj) !== dataISO) return;
        aplicarRespostaV3(dataISO, resposta);
    } catch(e) {
        if (dataAtualObj && isoDoDia(dataAtualObj) !== dataISO) return;
        console.warn('API v3 indisponível; tentando formato estável v2:', e);
        try {
            const respV2 = await fetch(`https://liturgia.up.railway.app/v2/?dia=${encodeURIComponent(dia)}&mes=${encodeURIComponent(mes)}&ano=${encodeURIComponent(ano)}`, { method: 'GET', mode: 'cors', cache: 'no-store' });
            if (!respV2.ok) throw new Error(`Falha v2 HTTP ${respV2.status}`);
            const respostaV2 = await respV2.json();
            if (dataAtualObj && isoDoDia(dataAtualObj) !== dataISO) return;
            celebracoesDia = [];
            celebracaoAtualId = null;
            dadosLiturgia = respostaV2;
            renderizarSeletorCelebracoes();
            renderizarTelasConteudo(dadosLiturgia);
            solicitarAclamacaoCNBB(dataISO);
            return;
        } catch(erroV2) {
            if (dataAtualObj && isoDoDia(dataAtualObj) !== dataISO) return;
            console.error('Erro nas APIs de Liturgia:', e, erroV2);
            const err = `<div class="loading" style="color:var(--cor-rubrica);"><i class="fas fa-exclamation-triangle"></i> Não foi possível carregar os textos para esta data.<br><small>${escaparHTML(erroV2.message || e.message || '')}</small></div>`;
            aL.innerHTML = err;
            aM.innerHTML = err;
        }
    }
}

function construirHTMLSequenciaV3(dados, celebracaoSelecionada) {
    let html = '', totalPalavras = 0, primeiraSecao = true, acclamacaoInserida = false;
    const acFallback = dados.aclamacao || dados.leituras?.aclamacao;
    const acInicial = (celebracaoSelecionada?.principal === false) ? acFallback : (dados.aclamacaoCNBB || acFallback);
    const htmlAclamacao = () => {
        if (acInicial) return montarHTMLAclamacao(acInicial).replace('id="bloco-aclamacao"', `id="bloco-aclamacao"${dados.aclamacaoCNBB ? '' : ' data-fallback="true"'}`);
        if (celebracaoSelecionada?.principal === false) return `<aside class="aclamacao-bloco" id="bloco-aclamacao"><div class="aclamacao-titulo">Aclamação ao Evangelho</div><div class="aclamacao-texto">A fonte diária consultada não informa uma aclamação específica para este formulário. Consulte o <a href="https://www.cnbb.org.br/liturgia-diaria/" target="_blank" rel="noopener noreferrer">conteúdo oficial da CNBB</a>.</div></aside>`;
        return `<aside class="aclamacao-bloco" id="bloco-aclamacao"><div class="aclamacao-titulo">Aclamação ao Evangelho <a href="https://www.cnbb.org.br/liturgia-diaria/" target="_blank" rel="noopener noreferrer" style="float:right;font-family:var(--fonte-ui);font-size:.72rem;color:var(--cor-rubrica);">Fonte: CNBB <i class="fas fa-external-link-alt"></i></a></div><div class="aclamacao-texto"><i class="fas fa-circle-notch fa-spin"></i> Carregando o refrão oficial...</div></aside>`;
    };
    const secao = nome => `<div class="secao-nome" ${primeiraSecao ? 'style="margin-top:0;"' : ''}>${nome}</div>`;

    (dados.sequenciaV3 || []).forEach(item => {
        const tipo = normalizarLiturgia(item.tipo);
        const rotulo = item.rotulo || 'Leitura';
        if (tipo === 'evangelho' && !acclamacaoInserida) {
            html += htmlAclamacao();
            acclamacaoInserida = true;
        }
        (item.opcoes || []).forEach((op, idx) => {
            if (idx > 0) html += `<div class="separador-ou">ou</div>`;
            totalPalavras += contarPalavras(op.texto);
            if (tipo === 'extra') {
                html += `<article>${secao(rotulo)}${formatarBiblico(op.texto)}</article>`;
            } else if (tipo === 'salmo') {
                html += `<article class="salmo-container">${secao(rotulo)}<div class="salmo-cabecalho"><div><div class="salmo-titulo-principal">${rotulo}</div><span class="salmo-ref">${op.referencia || ''}</span></div>${gerarBtnOuvir('slm')}</div>${op.refrao ? `<div class="refrao"><span class="r">&#8479;. </span>${op.refrao}</div>` : ''}${formatarBiblico(op.texto)}</article>`;
            } else if (tipo === 'evangelho') {
                const titulo = op.titulo || 'Proclamação do Evangelho';
                const evangelista = titulo.includes('segundo ') ? titulo.split('segundo ').pop().trim() : 'Jesus Cristo';
                html += `<article>${secao(op.referencia?.includes('Breve') ? 'Evangelho &#8212; Forma Breve' : rotulo)}<div class="evangelho-titulo-bloco"><div style="display:flex;align-items:flex-start;gap:16px;"><span class="cruz-evangelho">&#10016;</span><div><h3 class="ev-titulo">${titulo}</h3><span class="ev-ref">${op.referencia || ''}</span></div></div>${gerarBtnOuvir('ev')}</div><div class="dialogo-liturgico"><span class="r">&#8483;.</span> O Senhor esteja convosco.<br><span class="r">&#8479;.</span> Ele está no meio de nós.<br><span class="r">&#8483;.</span> Proclamação do Evangelho de Jesus Cristo <span style="color:var(--cor-rubrica);">&#10016;</span> segundo ${evangelista}.<br><span class="r">&#8479;.</span> Glória a vós, Senhor.</div>${formatarBiblico(op.texto)}<div class="conclusao"><span class="r">&#8483;.</span> Palavra da Salvação.<br><span class="r">&#8479;.</span> Glória a vós, Senhor.</div></article>`;
            } else {
                const rotuloNorm = normalizarLiturgia(rotulo);
                const nome = rotulo || 'Leitura';
                const audio = /segunda|epistola/i.test(rotuloNorm) ? 'l2' : 'l1';
                html += `<article>${secao(nome)}<div class="cabecalho-leitura"><div><span class="titulo-livro">${op.titulo || ''}</span><span class="ref-livro">${op.referencia || ''}</span></div>${gerarBtnOuvir(audio)}</div>${formatarBiblico(op.texto)}<div class="conclusao"><span class="r">&#8483;.</span> Palavra do Senhor.<br><span class="r">&#8479;.</span> Graças a Deus.</div></article>`;
            }
            primeiraSecao = false;
        });
    });
    return { html, totalPalavras };
}

function renderizarTelasConteudo(dados) {
    renderizarSeletorCelebracoes();
    const aL = document.getElementById('area-leituras');
    const aM = document.getElementById('area-missal');

    if (dados.erro) {
        aL.innerHTML = `<div class="loading" style="color:var(--cor-rubrica);"><i class="fas fa-exclamation-circle"></i> ${dados.erro}</div>`;
        aM.innerHTML = `<div class="loading"><i class="fas fa-info-circle"></i> Sem orações disponíveis.</div>`;
        const badgeTL = document.getElementById('tempo-leitura-badge');
        if (badgeTL) badgeTL.style.display = 'none';
        return;
    }

    // Atualizações que dependem da API
    if (dados.cor) {
        corLiturgicaAtualApi = dados.cor;
        atualizarCores(dados.cor);
    }
 
    if (dados.liturgia) {
        liturgiaAtual = dados.liturgia;
        document.getElementById('badge-nome').textContent = dados.liturgia;
        document.getElementById('santo-nome').textContent = dados.liturgia;
        document.getElementById('santo-desc').textContent = dados.cor ? 'Cor Litúrgica: ' + dados.cor : '';

        const lit = dados.liturgia.toLowerCase();
        const badge = document.getElementById('badge-grau');
        const diaGrau = document.getElementById('dia-grau');
 
        if (lit.includes('solenidade')) { 
            badge.textContent = 'Solenidade'; badge.style.background = '#9b2020'; diaGrau.textContent = 'Solenidade'; 
        } else if (lit.includes('festa')) { 
            badge.textContent = 'Festa'; badge.style.background = CORES_HEX["Branco"]; badge.style.color = '#333'; diaGrau.textContent = 'Festa'; 
        } else if (lit.includes('memória') || lit.includes('memoria')) { 
            badge.textContent = 'Memória'; badge.style.background = 'var(--cor-secundario)'; badge.style.color = '#fff'; diaGrau.textContent = 'Memória'; 
        } else { 
            badge.textContent = 'Féria'; badge.style.background = 'var(--cor-litur)'; badge.style.color = '#fff'; diaGrau.textContent = 'Féria'; 
        }

        if (tlAtual) renderizarOE(tlAtual, dados.liturgia, dados.cor || corLiturgicaAtualApi || tlAtual.corNome, dataAtualObj);
    }

    // =========================================================
    // RENDERIZAÇÃO DO MISSAL
    // =========================================================
    let hM = '';
 
    if (dados.antifonas?.entrada) {
        hM += `
        <div class="oracao-bloco">
            <div class="oracao-titulo-label">
                <span>Antífona de Entrada</span> 
                ${gerarBtnOuvir('ae')}
            </div>
            <div class="oracao-texto antifona">${formatarParag(dados.antifonas.entrada)}</div>
        </div>`;
    }
 
    if (dados.oracoes?.coleta) {
        hM += `
        <div class="oracao-bloco">
            <div class="oracao-titulo-label">Oração da Coleta</div>
            <div class="oracao-texto">${formatarParag(dados.oracoes.coleta)}</div>
        </div>`;
    }
 
    if (dados.oracoes?.oferendas) {
        hM += `
        <div class="oracao-bloco">
            <div class="oracao-titulo-label">Oração sobre as Oferendas</div>
            <div class="oracao-texto">${formatarParag(dados.oracoes.oferendas)}</div>
        </div>`;
    }
 
    if (dados.antifonas?.comunhao) {
        hM += `
        <div class="oracao-bloco">
            <div class="oracao-titulo-label">
                <span>Antífona de Comunhão</span> 
                ${gerarBtnOuvir('ac')}
            </div>
            <div class="oracao-texto antifona">${formatarParag(dados.antifonas.comunhao)}</div>
        </div>`;
    }
 
    if (dados.oracoes?.comunhao) {
        hM += `
        <div class="oracao-bloco">
            <div class="oracao-titulo-label">Oração depois da Comunhão</div>
            <div class="oracao-texto">${formatarParag(dados.oracoes.comunhao)}</div>
        </div>`;
    }
 
    if (dados.oracoes?.extras) {
        dados.oracoes.extras.forEach(e => {
            hM += `
            <div class="oracao-bloco">
                <div class="oracao-titulo-label">${e.titulo}</div>
                <div class="oracao-texto">${formatarParag(e.texto)}</div>
            </div>`;
        });
    }
 
    aM.innerHTML = hM || '<div class="loading"><i class="fas fa-file-signature"></i> Orações não disponíveis para hoje.</div>';

    // =========================================================
    // RENDERIZAÇÃO DAS LEITURAS
    // =========================================================
    let hL = '';
    let primeiraSecao = true;
    let totalPalavras = 0;
    const extrasLiturgicos = dados.leituras?.extras || [];
    const extraAntesDasLeituras = extra => /an[uú]ncio do natal|proclama[cç][aã]o da p[aá]scoa|exulte/i.test(extra.tipo || extra.titulo || '');
    const extraAntesDoEvangelho = extra => /sequ[eê]ncia pascal/i.test(extra.tipo || extra.titulo || '');
    const renderExtrasLiturgicos = (lista, separador = false) => {
        lista.forEach(extra => {
            totalPalavras += contarPalavras(extra.texto);
            hL += `${separador ? '<div class="separador-ou"><i class="fas fa-leaf"></i></div>' : ''}<article><div class="secao-nome" style="color:var(--cor-secundario);">${extra.tipo || extra.titulo || 'Texto litúrgico'}</div>${formatarBiblico(extra.texto)}</article>`;
            primeiraSecao = false;
        });
    };
    renderExtrasLiturgicos(extrasLiturgicos.filter(extraAntesDasLeituras));

    const renderLeituras = (lista, nome, audioID) => {
        if (!lista?.length) return;
        lista.forEach((item, idx) => {
            if (idx > 0) hL += `<div class="separador-ou">ou</div>`;
            totalPalavras += contarPalavras(item.texto);
            hL += `
            <article>
                <div class="secao-nome" ${primeiraSecao ? 'style="margin-top:0;"' : ''}>${nome}</div>
                <div class="cabecalho-leitura">
                    <div>
                        <span class="titulo-livro">${item.titulo || ''}</span>
                        <span class="ref-livro">${item.referencia}</span>
                    </div>
                    ${gerarBtnOuvir(audioID)}
                </div>
                ${formatarBiblico(item.texto)}
                <div class="conclusao">
                    <span class="r">&#8483;.</span> Palavra do Senhor.<br>
                    <span class="r">&#8479;.</span> Graças a Deus.
                </div>
            </article>`;
            primeiraSecao = false;
        });
    };

    if (Array.isArray(dados.sequenciaV3)) {
        const celebracaoSelecionadaV3 = celebracoesDia.find(c => c.id === celebracaoAtualId);
        const sequenciaRenderizada = construirHTMLSequenciaV3(dados, celebracaoSelecionadaV3);
        hL = sequenciaRenderizada.html;
        totalPalavras = sequenciaRenderizada.totalPalavras;
    } else if (dados.leituras) {
        renderLeituras(dados.leituras.primeiraLeitura, 'Primeira Leitura', 'l1');
 
        // Salmo
        dados.leituras.salmo?.forEach((item, idx) => {
            if (idx > 0) hL += `<div class="separador-ou">ou (Salmo)</div>`;
            totalPalavras += contarPalavras(item.texto);
            hL += `
            <article class="salmo-container">
                <div class="secao-nome">Salmo Responsorial</div>
                <div class="salmo-cabecalho">
                    <div>
                        <div class="salmo-titulo-principal">Salmo Responsorial</div>
                        <span class="salmo-ref">${item.referencia}</span>
                    </div>
                    ${gerarBtnOuvir('slm')}
                </div>
                ${item.refrao ? `<div class="refrao"><span class="r">&#8479;. </span>${item.refrao}</div>` : ''}
                ${formatarBiblico(item.texto)}
            </article>`;
            primeiraSecao = false;
        });

        renderLeituras(dados.leituras.segundaLeitura, 'Segunda Leitura', 'l2');

        // Textos que pertencem entre a Segunda Leitura e o Evangelho.
        renderExtrasLiturgicos(extrasLiturgicos.filter(extraAntesDoEvangelho));

        // Aclamação &#8212; primeiro usa a fonte oficial CNBB; a API existente fica como alternativa.
        const celebracaoSelecionada = celebracoesDia.find(c => c.id === celebracaoAtualId);
        const acFallback = dados.aclamacao || dados.leituras?.aclamacao;
        const acInicial = (celebracaoSelecionada?.principal === false) ? acFallback : (dados.aclamacaoCNBB || acFallback);
        if (acInicial) {
            const htmlAclamacao = montarHTMLAclamacao(acInicial);
            hL += htmlAclamacao.replace('id="bloco-aclamacao"', `id="bloco-aclamacao"${dados.aclamacaoCNBB ? '' : ' data-fallback="true"'}`);
        } else if (celebracaoSelecionada?.principal === false) {
            hL += `<aside class="aclamacao-bloco" id="bloco-aclamacao"><div class="aclamacao-titulo">Aclamação ao Evangelho</div><div class="aclamacao-texto">A fonte diária consultada não informa uma aclamação específica para este formulário alternativo. Consulte o <a href="https://www.cnbb.org.br/liturgia-diaria/" target="_blank" rel="noopener noreferrer">conteúdo oficial da CNBB</a>.</div></aside>`;
        } else {
            hL += `<aside class="aclamacao-bloco" id="bloco-aclamacao"><div class="aclamacao-titulo">Aclamação ao Evangelho <a href="https://www.cnbb.org.br/liturgia-diaria/" target="_blank" rel="noopener noreferrer" style="float:right;font-family:var(--fonte-ui);font-size:.72rem;color:var(--cor-rubrica);">Fonte: CNBB <i class="fas fa-external-link-alt"></i></a></div><div class="aclamacao-texto"><i class="fas fa-circle-notch fa-spin"></i> Carregando o refrão oficial...</div></aside>`;
        }

        // Evangelho
        dados.leituras.evangelho?.forEach((ev, idx) => {
            if (idx > 0) hL += `<div class="separador-ou">ou</div>`;
            totalPalavras += contarPalavras(ev.texto);
            const titulo = ev.titulo || 'Proclamação do Evangelho';
            const evangelista = titulo.includes('segundo ') ? titulo.split('segundo ')[1].trim() : 'Jesus Cristo';
 
            hL += `
            <article>
                <div class="secao-nome">${ev.referencia?.includes('Breve') ? 'Evangelho &#8212; Forma Breve' : 'Evangelho'}</div>
                <div class="evangelho-titulo-bloco">
                    <div style="display:flex; align-items:flex-start; gap:16px;">
                        <span class="cruz-evangelho">&#10016;</span>
                        <div>
                            <h3 class="ev-titulo">${titulo}</h3>
                            <span class="ev-ref">${ev.referencia}</span>
                        </div>
                    </div>
                    ${gerarBtnOuvir('ev')}
                </div>
                <div class="dialogo-liturgico">
                    <span class="r">&#8483;.</span> O Senhor esteja convosco.<br>
                    <span class="r">&#8479;.</span> Ele está no meio de nós.<br>
                    <span class="r">&#8483;.</span> Proclamação do Evangelho de Jesus Cristo <span style="color:var(--cor-rubrica);">&#10016;</span> segundo ${evangelista}.<br>
                    <span class="r">&#8479;.</span> Glória a vós, Senhor.
                </div>
                ${formatarBiblico(ev.texto)}
                <div class="conclusao">
                    <span class="r">&#8483;.</span> Palavra da Salvação.<br>
                    <span class="r">&#8479;.</span> Glória a vós, Senhor.
                </div>
            </article>`;
        });

        // Outros textos complementares ficam depois das leituras principais.
        renderExtrasLiturgicos(extrasLiturgicos.filter(extra => !extraAntesDasLeituras(extra) && !extraAntesDoEvangelho(extra)), true);
    }

    aL.innerHTML = hL || '<div class="loading"><i class="fas fa-bible"></i> Nenhuma leitura disponível para a data.</div>';

    // Tempo estimado de leitura (&#8776; 200 palavras/min)
    const badgeTL = document.getElementById('tempo-leitura-badge');
    if (badgeTL) {
        if (totalPalavras > 0) {
            const minutos = Math.max(1, Math.round(totalPalavras / 190));
            badgeTL.querySelector('span').textContent = `&#8776; ${minutos} min de leitura`;
            badgeTL.style.display = 'flex';
        } else {
            badgeTL.style.display = 'none';
        }
    }

    atualizarBotaoOuvirTudo();
}

// =========================================================
// MÓDULO CALENDÁRIO
// =========================================================
let calMes = new Date().getMonth();
let calAno = new Date().getFullYear();

function renderCalendario() {
    const mesNomes = ['Janeiro','Fevereiro','Março','Abril','Maio','Junho','Julho','Agosto','Setembro','Outubro','Novembro','Dezembro'];
    document.getElementById('cal-mes-nome').textContent = `${mesNomes[calMes]} ${calAno}`;

    const grid = document.getElementById('cal-grid');
    const hoje = new Date();
    const M = calcMoveis(calAno);
    const festas = [M.cinzas, M.pascoa, M.pentecostes, M.natal, M.corpusChristi, M.ascensao, M.sagradoCoracao, M.cristoRei];

    grid.innerHTML = '';
 
    ['Dom','Seg','Ter','Qua','Qui','Sex','Sáb'].forEach(d => {
        const el = document.createElement('div'); 
        el.className = 'cal-dia-nome'; 
        el.textContent = d; 
        grid.appendChild(el);
    });

    const primeiroDia = new Date(calAno, calMes, 1);
    const ultimoDia = new Date(calAno, calMes + 1, 0);
    const inicioSemana = primeiroDia.getDay();

    // Dias do mês anterior
    for(let i = 0; i < inicioSemana; i++) {
        const d = new Date(calAno, calMes, -(inicioSemana - 1 - i));
        const el = document.createElement('div');
        el.className = 'cal-dia outro-mes' + (d.getDay() === 0 ? ' dom' : '');
        el.textContent = d.getDate(); 
        grid.appendChild(el);
    }

    // Dias do mês atual
    for(let i = 1; i <= ultimoDia.getDate(); i++) {
        const d = new Date(calAno, calMes, i);
        const eHoje = sameDay(d, hoje);
        const eDom = d.getDay() === 0;
        const eFesta = festas.some(f => sameDay(f, d));
        const iso = isoDoDia(d);
        const infoReal = cacheSemana && cacheSemana[iso];
 
        const el = document.createElement('div');
        el.className = 'cal-dia' + (eHoje ? ' hoje' : '') + (eDom ? ' dom' : '');
        if (infoReal) el.title = infoReal.liturgia || '';
        const corDot = infoReal ? corParaHex(infoReal.cor) : (eFesta ? corParaHex(calcTempo(d).corNome) : null);
        el.innerHTML = i + (eFesta || infoReal ? `<div class="cal-dot" style="${corDot ? 'background:'+corDot+';' : ''}"></div>` : '');
 
        el.onclick = () => { 
            document.getElementById('seletor-data').value = isoDoDia(d); 
            orquestrar(d); 
            irAba('aba-leituras', document.querySelector('.btn-aba:first-child')); 
        };
        grid.appendChild(el);
    }

    // Dias do próximo mês
    const restante = (inicioSemana + ultimoDia.getDate()) % 7 === 0 ? 0 : 7 - ((inicioSemana + ultimoDia.getDate()) % 7);
    for(let i = 1; i <= restante; i++) {
        const el = document.createElement('div'); 
        el.className = 'cal-dia outro-mes'; 
        el.textContent = i; 
        grid.appendChild(el);
    }
}

function navMes(delta) {
    calMes += delta;
    if (calMes > 11) { calMes = 0; calAno++; } 
    if (calMes < 0) { calMes = 11; calAno--; }
    renderCalendario();
}

// =========================================================
// CONTROLES DE INTERFACE E INICIALIZAÇÃO
// =========================================================
function ajustarFonte(delta) {
    fonteAtual = Math.max(0.9, Math.min(1.8, fonteAtual + delta));
    document.documentElement.style.setProperty('--fonte-leitura', fonteAtual + 'rem');
    try { localStorage.setItem('litbr_fonte', String(fonteAtual)); } catch(e) {}
}

function irAba(id, btn) {
    document.querySelectorAll('.aba').forEach(a => a.classList.remove('ativo'));
    document.getElementById(id).classList.add('ativo');
 
    document.querySelectorAll('.btn-aba').forEach(b => b.classList.remove('ativo'));
    if(btn) {
        btn.classList.add('ativo');
        // Garantir que a aba clicada fique visível no mobile (scroll horizontal)
        btn.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
        try { localStorage.setItem('litbr_aba', id); } catch(e) {}
    }
 
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

function mudarDataManual() {
    const dStr = document.getElementById('seletor-data').value;
    if(dStr) { 
        const [a, m, d] = dStr.split('-'); 
        orquestrar(new Date(a, m - 1, d)); 
    }
}

function navegarDia(delta) {
    if (!dataAtualObj) return;
    const novaData = addDays(dataAtualObj, delta);
    document.getElementById('seletor-data').value = isoDoDia(novaData);
    orquestrar(novaData);
}

function irParaHoje() {
    const agora = new Date();
    const hojeLocal = strip(new Date(agora.getTime() - agora.getTimezoneOffset() * 60000));
    document.getElementById('seletor-data').value = isoDoDia(hojeLocal);
    orquestrar(hojeLocal);
}

function compartilharDia() {
    if (!dataAtualObj) return;
    const iso = isoDoDia(dataAtualObj);
    const url = new URL(window.location.href);
    url.searchParams.set('data', iso);
    if (celebracoesDia.length > 1 && celebracaoAtualId) url.searchParams.set('celebracao', celebracaoAtualId);
    else url.searchParams.delete('celebracao');
    const titulo = liturgiaAtual ? `Liturgia Diária &#8212; ${liturgiaAtual}` : 'Liturgia Diária';
    const texto = document.getElementById('data-civil')?.textContent || '';

    if (navigator.share) {
        navigator.share({ title: titulo, text: texto, url: url.toString() }).catch(()=>{});
    } else if (navigator.clipboard) {
        navigator.clipboard.writeText(url.toString()).then(mostrarToast).catch(()=>{});
    }
}

function mostrarToast() {
    const t = document.getElementById('toast-copiado');
    if (!t) return;
    t.classList.add('show');
    setTimeout(() => t.classList.remove('show'), 2200);
}

function orquestrar(dataObj) {
    const isoNovo = isoDoDia(strip(dataObj));
    const isoAnterior = dataAtualObj ? isoDoDia(dataAtualObj) : null;
    if (isoAnterior !== isoNovo) {
        celebracaoAtualId = isoNovo === dataUrlInicial ? celebracaoUrlInicial : null;
        celebracoesDia = [];
    }
    dataAtualObj = strip(dataObj);
    liturgiaAtual = "";
    corLiturgicaAtualApi = null;
    dadosLiturgia = null;
    processarOrdo(dataAtualObj);
    renderCalendario();
    buscarAPI(isoDoDia(dataAtualObj));
    fecharPlayer(); // Reseta player de áudio ao mudar de dia

    // Atualiza a URL para permitir compartilhamento direto do dia (sem recarregar a página)
    try {
        const url = new URL(window.location.href);
        url.searchParams.set('data', isoDoDia(dataAtualObj));
        if (celebracoesDia.length > 1 && celebracaoAtualId) url.searchParams.set('celebracao', celebracaoAtualId);
        else url.searchParams.delete('celebracao');
        window.history.replaceState({}, '', url);
    } catch(e) {}
}

// Navegação por teclado (setas &#8592; &#8594;), ignorando quando o foco está em um campo de formulário
document.addEventListener('keydown', (e) => {
    const tag = (document.activeElement && document.activeElement.tagName) || '';
    if (tag === 'INPUT' || tag === 'TEXTAREA') return;
    if (e.key === 'ArrowLeft') navegarDia(-1);
    if (e.key === 'ArrowRight') navegarDia(1);
});

// Funções do Modal Admin
function abrirModalAdmin() {
    document.getElementById('modalAdmin').classList.add('show');
}
function fecharModalAdmin() {
    document.getElementById('modalAdmin').classList.remove('show');
    document.getElementById('adm-senha').value = '';
}

// INICIALIZAÇÃO
const agora = new Date();
// Ajuste de fuso horário seguro para garantir que pegue o dia atual local do usuário
const hojeLocal = new Date(agora.getTime() - agora.getTimezoneOffset() * 60000);

// Restaura preferências salvas (fonte e aba) e permite deep-link por ?data=AAAA-MM-DD
let dataInicial = strip(hojeLocal);
try {
    const params = new URLSearchParams(window.location.search);
    const dataParam = params.get('data');
    const celebracaoParam = params.get('celebracao');
    if (dataParam && /^\d{4}-\d{2}-\d{2}$/.test(dataParam)) {
        dataUrlInicial = dataParam;
        celebracaoUrlInicial = celebracaoParam || null;
        const [a,m,d] = dataParam.split('-');
        const candidata = new Date(a, m - 1, d);
        if (!isNaN(candidata.getTime())) dataInicial = candidata;
    }
    const fonteSalva = parseFloat(localStorage.getItem('litbr_fonte'));
    if (!isNaN(fonteSalva)) {
        fonteAtual = Math.max(0.9, Math.min(1.8, fonteSalva));
        document.documentElement.style.setProperty('--fonte-leitura', fonteAtual + 'rem');
    }
} catch(e) {}

document.getElementById('seletor-data').value = isoDoDia(dataInicial);
calMes = dataInicial.getMonth(); 
calAno = dataInicial.getFullYear();

orquestrar(dataInicial);
carregarPanoramaSemana();

try {
    const abaSalva = localStorage.getItem('litbr_aba');
    if (abaSalva && abaSalva !== 'aba-leituras') {
        const idx = { 'aba-leituras':0, 'aba-missal':1, 'aba-eucaristica':2, 'aba-ordo':3, 'aba-calendario':4 }[abaSalva];
        const btn = document.querySelectorAll('.btn-aba')[idx];
        if (btn) irAba(abaSalva, btn);
    }
} catch(e) {}

