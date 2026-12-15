// Converte os textos litúrgicos do Blogger (Orações Eucarísticas e Ordinário da Missa) em
// dados estruturados (src/lib/texto-liturgico.ts), gravados em src/app/(conteudo)/<rota>/texto.ts.
//
// No HTML original a função de cada trecho só aparecia pela cor: vermelho = rubrica ou sigla,
// negrito = assembleia, azul = referência. Este script lê essas marcas e produz blocos
// explícitos. As correções de OCR e de digitação ficam aqui, para que uma nova conversão
// não as desfaça.
//
// Uso: node --no-warnings scripts/migracao/liturgico.mjs [slug...]   (sem slug: todas)

import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { extrair } from "./analisar-liturgico.mjs";
import { ORACOES_EUCARISTICAS, FONTE_MISSAL } from "../../src/lib/oracoes-eucaristicas.ts";

const RAIZ = new URL("../../", import.meta.url);

// ---------------------------------------------------------------- utilidades de texto

const espacos = (s) => s.replace(/[ \t ]+/g, " ").replace(/ *\n */g, "\n").trim();
const visivel = (r) => r.t.replace(/\s/g, "").length;
const soCor = (runs, c) => runs.every((r) => !visivel(r) || r.c === c);
const soNegrito = (runs) => runs.every((r) => !visivel(r) || r.b);
const textoPuro = (runs) => espacos(runs.map((r) => r.t).join("").replace(/\s*\n\s*/g, " "));
const proporcaoVermelha = (runs) => {
  const total = runs.reduce((n, r) => n + visivel(r), 0) || 1;
  return runs.filter((r) => r.c === "r").reduce((n, r) => n + visivel(r), 0) / total;
};

/** Runs → marcação do modelo: vermelho vira [[...]], itálico vira __...__. */
function marcar(runs, { destacar = "r" } = {}) {
  let s = "";
  for (const r of runs) {
    const t = r.t.replace(/®/g, "").replace(/\s*\n\s*/g, " ");
    if (!t.trim()) {
      s += t;
      continue;
    }
    const ini = t.match(/^\s*/)[0];
    const fim = t.match(/\s*$/)[0];
    const meio = t.trim();
    if (destacar === "r" && r.c === "r") s += `${ini}[[${meio}]]${fim}`;
    else if (destacar === "preto" && r.c !== "r" && /\p{L}/u.test(meio)) s += `${ini}__${meio}__${fim}`;
    else if (r.i && destacar === "r") s += `${ini}__${meio}__${fim}`;
    else s += t;
  }
  return espacos(s.replace(/\]\]\s*\[\[/g, " ").replace(/\]\](\s*)\[\[/g, "$1"));
}

/** Remove os primeiros `n` caracteres visíveis do texto (ignorando espaços iniciais). */
function cortarPrefixo(runs, n) {
  const out = [];
  let resto = n;
  for (const r of runs) {
    let t = r.t.replace(/\u00a0/g, " ");
    if (resto > 0 || !out.length) t = t.replace(/^\s+/, "");
    if (resto > 0) {
      const corte = Math.min(resto, t.length);
      resto -= corte;
      t = t.slice(corte);
      if (resto === 0) t = t.replace(/^\s+/, "");
    }
    if (t) out.push({ ...r, t });
  }
  return out;
}

/** Correções de OCR/digitação aplicadas a todo texto gerado. */
const CORRECOES = [
  [/\bgue\b/g, "que"],
  [/\bguem\b/g, "quem"],
  [/\bpeguei\b/g, "pequei"],
  [/\benguanto\b/g, "enquanto"],
  [/absolviçào/g, "absolvição"],
  [/\bsilencio\b/g, "silêncio"],
  [/\bSegue se\b/g, "Segue-se"],
  [/·/g, ""],
  [/(santo|nós)1\b/g, "$1,"],
  [/ +([.,;:!?])/g, "$1"],
  [/nós_/g, "nós."],
  [/Kyríe/g, "Kyrie"],
  [/el[ée]íson/g, "eléison"],
  [/tempo litúrgica exige/g, "tempo litúrgico exige"],
  [/\bPRA REMISSÃO\b/g, "PARA REMISSÃO"],
  [/uma perfeita oferenda|um perfeita oferenda/g, "uma perfeita oferenda"],
  [/\( */g, "("],
  [/\[\[\(\]\]/g, "[[(]]"],
];
const corrigir = (s) => CORRECOES.reduce((acc, [de, para]) => acc.replace(de, para), s);

const idDe = (s) =>
  s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

// ---------------------------------------------------------------- Orações Eucarísticas

const SIGLA = /^(CP ou CC|CP|CC|AS|T|[1-4]C)\s*:\s*/;
const POVO = new Set(["AS", "T"]);
const METADADOS = /Texto Oficial|^\(?1ª Edição|Missal Romano p|Missal Romano – |^Nova Edição$|Diversas Circunstâncias|Para Missas com Crianças|sobre a Reconciliação|^Cânon Romano/i;

function oracaoEucaristica(paragrafos, secoesCfg) {
  const secoes = [];
  let secao = null;
  let cabecalho = false;
  let legenda = false;
  let siglaPovo = "AS";
  let jaFalou = false;

  const novaSecao = () => {
    const cfg = secoesCfg[secoes.length];
    if (!cfg) throw new Error(`Seção ${secoes.length + 1} sem configuração`);
    secao = { ...cfg, blocos: [] };
    secoes.push(secao);
    cabecalho = true;
    legenda = false;
    jaFalou = false;
  };
  const push = (b) => secao.blocos.push(b);

  for (const runs of paragrafos) {
    const puro = textoPuro(runs);
    const titulo = /^Oração Eucarística/.test(puro) && soCor(runs, "r") && soNegrito(runs);
    if (titulo) {
      novaSecao();
      continue;
    }
    if (!secao) novaSecao();
    if (cabecalho && (METADADOS.test(puro) || soCor(runs, "a"))) continue;
    cabecalho = false;

    if (/^Apenas lembrando/.test(puro)) {
      legenda = true;
      continue;
    }
    if (legenda) continue;

    if (/^_{3,}$/.test(puro)) {
      push({ t: "separador" });
      continue;
    }
    if (/Rito da Comunhão/.test(puro)) {
      push({ t: "rubrica", texto: "Segue-se o Rito da Comunhão." });
      continue;
    }

    const m = SIGLA.exec(puro);
    if (m && runs[0].c === "r") {
      const corpo = cortarPrefixo(runs, m[0].trimEnd().length);
      const sigla = m[1];
      if (POVO.has(sigla)) siglaPovo = sigla;
      push({ t: "fala", sigla, texto: corrigir(marcar(corpo)), ...(POVO.has(sigla) ? { povo: true } : {}) });
      jaFalou = true;
      continue;
    }

    if (soCor(runs, "r")) {
      const texto = corrigir(puro.replace(/®/g, "").replace(/^\*$/, "").trim());
      if (texto) push({ t: "rubrica", texto: texto.replace(/^“(.*)”$/, "$1").replace(/^\p{Ll}/u, (c) => c.toUpperCase()) });
      continue;
    }

    if (soNegrito(runs) && runs.some((r) => r.c !== "r")) {
      const texto = corrigir(marcar(runs));
      if (texto === texto.toUpperCase()) push({ t: "consagracao", texto });
      else push({ t: "fala", sigla: siglaPovo, povo: true, texto });
      jaFalou = true;
      continue;
    }

    const texto = corrigir(marcar(runs));
    // Palavras da consagração (em algumas páginas sem negrito): parágrafo todo em maiúsculas
    if (puro.length > 20 && puro === puro.toUpperCase() && /\p{Lu}/u.test(puro)) {
      push({ t: "consagracao", texto });
      continue;
    }
    if (!jaFalou) push({ t: "nota", texto });
    else push({ t: "fala", texto });
  }
  return secoes;
}

// ---------------------------------------------------------------- Ordinário da Missa

/** Rubrica que entrega a palavra à assembleia ("O povo responde:", "Todos:", "...dizem:"). */
const PASSA_AO_POVO = /((o povo|todos)\b[^.;,]*|dizem):\s*$/i;

function ordinario(paragrafos, cfg) {
  const blocos = [];
  let povo = false;
  const ultimo = () => blocos[blocos.length - 1];

  paragrafos.slice(cfg.pular ?? 0).forEach((runsOriginais) => {
    let runs = runsOriginais.map((r) => ({ ...r, t: r.t.replace(/®/g, "") })).filter((r) => r.t);
    let puro = textoPuro(runs);
    if (!puro || cfg.descartar?.some((re) => re.test(puro))) return;

    // Número do parágrafo do Missal ("10.", também quando está dentro do vermelho)
    let n;
    const num = /^(\d+)\.\s*/.exec(puro);
    if (num) {
      const semNumero = cortarPrefixo(runs, num[1].length + 1);
      if (proporcaoVermelha(semNumero) >= 0.5) {
        n = num[1];
        runs = semNumero;
        puro = textoPuro(runs);
      }
    }

    // Versículo / resposta (℣ ℟)
    const vr = /^(R|℟|V|℣)\s*\.?\s+/.exec(puro);
    if (vr && !n && (runs[0].c === "r" || /^[℟℣]/.test(puro)) && puro.length > 3) {
      const sigla = /^[R℟]/.test(vr[1]) ? "℟" : "℣";
      const texto = corrigir(marcar(runs).replace(/^\[\[(R|℟|V|℣)\.?\]\]\s*\.?\s*|^(R|℟|V|℣)\s*\.?\s+/, ""))
        .replace(/ Ou: /g, " [[Ou:]] ");
      blocos.push({ t: "fala", sigla, texto, ...(sigla === "℟" ? { povo: true } : {}) });
      povo = false;
      return;
    }

    const rubricaForcada = cfg.rubricas?.some((re) => re.test(puro));
    const vermelho = proporcaoVermelha(runs) >= 0.5;

    // Subtítulo: vermelho/negrito curto, sem número
    const tituloForcado = cfg.titulos?.some((re) => re.test(puro));
    if (tituloForcado || (!n && vermelho && soNegrito(runs.filter(visivel)) && puro.length < 70)) {
      const texto = corrigir(puro.replace(/[*:]+$/, "").trim());
      blocos.push({ t: "titulo", texto, id: idDe(texto) });
      povo = false;
      return;
    }

    if (n || vermelho || rubricaForcada) {
      const texto = corrigir(rubricaForcada && !vermelho ? puro : marcar(runs, { destacar: "preto" }));
      const u = ultimo();
      // Linha partida do OCR: a rubrica anterior não terminou a frase
      if (!n && u?.t === "rubrica" && !/[.:;!?)]$/.test(u.texto.replace(/_+$/, ""))) u.texto = corrigir(`${u.texto} ${texto}`);
      else blocos.push({ t: "rubrica", texto, ...(n ? { n } : {}) });
      povo = PASSA_AO_POVO.test(ultimo().texto);
      return;
    }

    // Fala (preto). Linhas seguidas formam versos de um mesmo bloco.
    let texto = marcar(runs);
    const numeroFala = /^(?:\[\[)?(\d+)\.(?:\]\])?\s*/.exec(texto);
    if (numeroFala) texto = `[[${numeroFala[1]}.]] ${texto.slice(numeroFala[0].length)}`;
    texto = corrigir(texto);
    const u = ultimo();
    if (u?.t === "fala" && !u.sigla && !numeroFala && Boolean(u.povo) === povo) u.texto += `\n${texto}`;
    else blocos.push({ t: "fala", texto, ...(povo ? { povo: true } : {}) });
  });
  return [{ id: cfg.id, titulo: cfg.titulo, fonte: cfg.fonte, blocos }];
}

// ---------------------------------------------------------------- configuração

const oe = (caminho, secoes) => {
  const o = ORACOES_EUCARISTICAS.find((x) => x.caminho === caminho);
  return {
    tipo: "oe",
    rota: caminho.slice(1),
    secoes: secoes ?? [{ id: "texto", titulo: o.titulo, subtitulo: o.subtitulo, fonte: `${FONTE_MISSAL}, ${o.pagina}.` }],
  };
};

const PAGINAS = {
  "oracao-eucaristica-i": oe("/oracao-eucaristica-i"),
  "oracao-eucaristica-ii": oe("/oracao-eucaristica-ii"),
  "oracao-eucaristica-iii": oe("/oracao-eucaristica-iii"),
  "oracao-eucaristica-iv": oe("/oracao-eucaristica-iv"),
  "oracao-eucaristica-v": oe("/oracao-eucaristica-v"),
  "oracao-eucaristica-rec-i": oe("/oracao-eucaristica-rec-i"),
  "oracao-eucaristica-rec-ii": oe("/oracao-eucaristica-rec-ii"),
  "oracao-eucaristica-div-i": oe("/oracao-eucaristica-div-i"),
  "oracao-eucaristica-div-ii": oe("/oracao-eucaristica-div-ii"),
  "oracao-eucaristica-div-iii": oe("/oracao-eucaristica-div-iii"),
  "oracao-eucaristica-div-iv": oe("/oracao-eucaristica-div-iv"),
  "oracao-eucaristica-criancas": oe("/oracao-eucaristica-criancas", [
    { id: "criancas-i", titulo: "Oração Eucarística para Missas com Crianças I", fonte: `${FONTE_MISSAL}, p. 639.` },
    { id: "criancas-ii", titulo: "Oração Eucarística para Missas com Crianças II", fonte: `${FONTE_MISSAL}, p. 645.` },
    { id: "criancas-iii", titulo: "Oração Eucarística para Missas com Crianças III", fonte: `${FONTE_MISSAL}, p. 651.` },
  ]),
  "ritos-iniciais": {
    tipo: "ordinario",
    rota: "ritos-iniciais",
    id: "ritos-iniciais",
    titulo: "Ritos Iniciais",
    fonte: `${FONTE_MISSAL}, Ordinário da Missa, pp. 430–442.`,
    pular: 2,
    rubricas: [/^Após um momento de sil/],
    titulos: [/^Invocações alternativas/, /^Tempo Comum:$/],
    antes: [
      // OCR trocou o número 4 e a resposta ℟ entre duas linhas
      ["{r}R{/r}. Senhor, gue viestes procurar", "{r}4.{/r} Senhor, gue viestes procurar"],
      ["{r}4{/r}. Senhor, tende piedade", "{r}R{/r}. Senhor, tende piedade"],
      [/^g\. \{r\}Terminado/, "9. {r}Terminado"],
      [/\{r\}(\d)\{\/r\}\./, "{r}$1.{/r}"],
      [/o Senhor Jesus, gue nos convida/, "O Senhor Jesus, gue nos convida"],
      [/^\{r\}• /, "{r}"],
    ],
  },
  "liturgia-da-palavra": {
    tipo: "ordinario",
    rota: "liturgia-da-palavra",
    id: "liturgia-da-palavra",
    titulo: "Liturgia da Palavra",
    fonte: `${FONTE_MISSAL}, Ordinário da Missa, pp. 443–446.`,
    pular: 2,
    descartar: [/^Ao final:$/],
  },
  "liturgia-eucaristica": {
    tipo: "ordinario",
    rota: "liturgia-eucaristica",
    id: "liturgia-eucaristica",
    titulo: "Liturgia Eucarística",
    subtitulo: "Preparação das oferendas",
    fonte: `${FONTE_MISSAL}, Ordinário da Missa, pp. 446–448.`,
    pular: 2,
    antes: [
      [/^\s*para nós se vai tornar pão da vida\.\s*$/, "e para nós se vai tornar pão da vida."],
      [/dizendo em silêncio;\s*\{\/r\}\s*$/, "dizendo em silêncio: {/r}"],
      [/^\s*para nosso bem e de toda a sua santa Igreja\s*$/, "para nosso bem e de toda a sua santa Igreja."],
    ],
  },
};

// ---------------------------------------------------------------- execução

/** Aplica substituições em texto marcado ({r}...{/r}) e volta a runs. */
function aplicarAntes(paragrafos, antes) {
  if (!antes?.length) return paragrafos;
  return paragrafos.map((runs) => {
    let m = runs
      .map((r) => {
        let t = r.t;
        if (r.c === "r") t = `{r}${t}{/r}`;
        return { ...r, t };
      })
      .map((r) => r.t)
      .join("");
    const original = m;
    for (const [de, para] of antes) m = m.replace(de, para);
    if (m === original) return runs;
    // reconstrói runs: {r}..{/r} vermelho, resto na cor/estilo do primeiro run preto
    const base = runs.find((r) => r.c !== "r") ?? { c: "n", b: false, i: false };
    const novo = [];
    m.split(/(\{r\}[\s\S]*?\{\/r\})/).forEach((parte) => {
      if (!parte) return;
      if (parte.startsWith("{r}")) novo.push({ t: parte.slice(3, -4), c: "r", b: false, i: false });
      else novo.push({ ...base, t: parte });
    });
    return novo;
  });
}

function gerar(slug) {
  const cfg = PAGINAS[slug];
  const html = readFileSync(new URL(`content/blogger-raw/${slug}.html`, RAIZ), "utf8");
  const paragrafos = aplicarAntes(extrair(html), cfg.antes);
  const secoes = cfg.tipo === "oe" ? oracaoEucaristica(paragrafos, cfg.secoes) : ordinario(paragrafos, cfg);
  if (cfg.subtitulo) secoes[0].subtitulo = cfg.subtitulo;

  const destino = new URL(`src/app/(conteudo)/${cfg.rota}/`, RAIZ);
  mkdirSync(destino, { recursive: true });
  const ts =
    `// Gerado por scripts/migracao/liturgico.mjs a partir de content/blogger-raw/${slug}.html.\n` +
    `// Para corrigir o texto, ajuste o script (correções e substituições) e gere de novo.\n` +
    `import type { SecaoLiturgica } from "@/lib/texto-liturgico";\n\n` +
    `export const secoes: SecaoLiturgica[] = ${JSON.stringify(secoes, null, 2)};\n`;
  writeFileSync(new URL("texto.ts", destino), ts);
  const contagem = {};
  for (const s of secoes) for (const b of s.blocos) contagem[b.t] = (contagem[b.t] ?? 0) + 1;
  console.log(`✓ ${slug} → ${cfg.rota}/texto.ts`, JSON.stringify(contagem));
}

const pedidos = process.argv.slice(2);
for (const slug of pedidos.length ? pedidos : Object.keys(PAGINAS)) gerar(slug);
