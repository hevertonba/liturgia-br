// Gera src/app/(conteudo)/simbolos-liturgicos/simbolos.ts a partir dos dados do script da
// página do Blogger (CATS e D), com os acentos restaurados: o original foi digitado sem
// acentos ("Simbolos Liturgicos", "a Cruz e o simbolo..."). Ver acentos.mjs e, para os
// casos ambíguos (e/é, esta/está...), as decisões manuais em simbolos-ambiguos.json.
import fs from "node:fs";
import vm from "node:vm";
import { dicionario, acentuar } from "./acentos.mjs";

const html = fs.readFileSync("content/blogger-raw/simbolos-liturgicos.html", "utf8");
const script = html.match(/<script>\s*(var CATS[\s\S]*?)\nfunction build/)[1];
const ctx = Object.create(null);
vm.runInNewContext(script.replace(/^var (CATS|D)\s*=/gm, "this.$1 ="), ctx);

const mapa = dicionario(["simbolos-liturgicos.html"]);
// Palavras que também existem sem acento em outro sentido, mas que aqui só têm um.
const EXTRA = {
  simbolo: "símbolo", simbolos: "símbolos", liturgico: "litúrgico", liturgicos: "litúrgicos", liturgica: "litúrgica",
  liturgicas: "litúrgicas", sao: "são", nao: "não", joao: "joão", celebracao: "celebração", oracao: "oração",
  estacao: "estação", principio: "princípio", vigilia: "vigília", historia: "história", historica: "histórica",
  isaias: "isaías", comunhao: "comunhão", leao: "leão", pascoa: "páscoa", eucaristica: "eucarística", memoria: "memória",
  acao: "ação", apostolo: "apóstolo", apostolos: "apóstolos", confissao: "confissão", genesis: "gênesis", hostia: "hóstia",
  custodia: "custódia", conceicao: "conceição", cantico: "cântico", rosario: "rosário", devocao: "devoção", titulo: "título",
  titulos: "títulos", biblica: "bíblica", magisterio: "magistério", ministerio: "ministério", brasao: "brasão",
  numero: "número", numeros: "números", oficio: "ofício", visivel: "visível", uncao: "unção", matrimonio: "matrimônio",
  periodo: "período", ascensao: "ascensão", pes: "pés", pe: "pé", mes: "mês", gloria: "glória", sec: "séc",
  cristologicos: "cristológicos", trinitarios: "trinitários", eucaristicos: "eucarísticos", escatologicos: "escatológicos",
  numerologico: "numerológico", inscricao: "inscrição", involuntaria: "involuntária", acronimo: "acrônimo",
  mediterraneo: "Mediterrâneo", legivel: "legível", humilhacao: "humilhação", sobreposicao: "sobreposição",
  eusebio: "eusébio", milvia: "mílvia", sarcofagos: "sarcófagos", amboes: "ambões", omega: "ômega", calices: "cálices",
  lapides: "lápides", ressonancias: "ressonâncias", tiberias: "tiberíades", paleocristao: "paleocristão", cirio: "círio",
  graos: "grãos", retabulos: "retábulos", bencada: "benzida", pelicano: "pelicano", goticas: "góticas", europeias: "europeias",
  triangulo: "triângulo", equilatero: "equilátero", geometrico: "geométrico", ontologica: "ontológica",
  onisciencia: "onisciência", frontispicios: "frontispícios", celebre: "célebre", patricio: "patrício",
  filosofica: "filosófica", catolicismo: "catolicismo", irlandes: "irlandês", senao: "senão", celtica: "céltica",
  teofania: "teofania", iconografico: "iconográfico", diluvio: "dilúvio", noe: "noé", basilio: "basílio",
  cupula: "cúpula", retabulo: "retábulo", primordiais: "primordiais", transsubstanciacao: "transubstanciação",
  tornara: "tornará", abencamos: "abençoamos", crisostomo: "crisóstomo", simbolicos: "simbólicos", didaque: "didaqué",
  sacrarios: "sacrários", expoe: "expõe", instituida: "instituída", juliao: "julião", exposicoes: "exposições",
  lirio: "lírio", acucena: "açucena", sermoes: "sermões", ornamentacao: "ornamentação", prioritaria: "prioritária",
  fragrancia: "fragrância", simbolico: "simbólico", siracide: "sirácida", jerico: "jericó", luis: "luís",
  santuarios: "santuários", miriam: "miriam", ambicao: "ambição", ancora: "âncora", perseguicao: "perseguição",
  traco: "traço", aneis: "anéis", epitafios: "epitáfios", funeraria: "funerária", fenix: "fênix",
  mitologica: "mitológica", esplendida: "esplêndida", florescera: "florescerá", corruptivel: "corruptível",
  incorruptivel: "incorruptível", desprezivel: "desprezível", arabia: "arábia", iconostasio: "iconóstase",
  balanca: "balança", timpanos: "tímpanos", julgara: "julgará", aparecamos: "apareçamos", romanico: "românico",
  funerarios: "funerários", caracteristico: "característico", autentico: "autêntico", brasoes: "brasões",
  estatuas: "estátuas", negacoes: "negações", escolasticos: "escolásticos", exercitos: "exércitos", aguia: "águia",
  ultimos: "últimos", temporas: "têmporas", detras: "detrás", associacao: "associação", aperfeicoam: "aperfeiçoam",
  peticoes: "petições", constituido: "constituído", beneditino: "beneditino", elias: "elias", ninive: "nínive",
  quinquagesima: "quinquagésima", quinquagesimo: "quinquagésimo", dividas: "dívidas", tabuas: "tábuas",
  pentekostao: "pentekosté", jubileo: "jubileu", pascais: "pascais", catecretico: "catequético", pregacao: "pregação",
  trofeu: "troféu", job: "jó", argumentar: "argumentar",
};

const decisoes = fs.existsSync("scripts/migracao/simbolos-ambiguos.json")
  ? JSON.parse(fs.readFileSync("scripts/migracao/simbolos-ambiguos.json", "utf8"))
  : {};
const AMBIGUAS = /(?<!\p{L})(e|E|esta|nos|vos|tem)(?!\p{L})/gu;
const ocorrencias = [];
let n = 0;
function ac(s) {
  let r = acentuar(s, mapa, EXTRA);
  r = r.replace(AMBIGUAS, (p, _g, pos, todo) => {
    const k = String(n++);
    ocorrencias.push(`${k}\t${todo.slice(Math.max(0, pos - 40), pos)}[${p}]${todo.slice(pos + p.length, pos + p.length + 30)}`);
    return decisoes[k] ?? p;
  });
  // Ajustes pontuais que o dicionário não resolve
  r = r
    .replace(/\bTu es o\b/g, "Tu és o").replace(/de marco\)/g, "de março)").replace(/\bExodo\b/g, "Êxodo")
    .replace(/\bParaclito\b/g, "Paráclito").replace(/\bcoloca-lo\b/g, "colocá-lo").replace(/\bdedicatorio\b/g, "dedicatório")
    .replace(/\b50 dia após/g, "50 dias após").replace(/\bLevitico\b/g, "Levítico");
  return r.replace(/"([^"]*)"/g, "“$1”").replace(/'([^']*)'/g, "‘$1’").replace(/ - /g, " — ");
}

const IMAGENS_QUEBRADAS = ["AVvXsEijyhEbMTYI4p0QgDfSew9Eoi", "AVvXsEjRSClxy3uqj1PdY-hR0FUb2vJhiG57f"];

const cats = Object.fromEntries(
  Object.entries(ctx.CATS).map(([k, c]) => [k, { rotulo: ac(c.label), icone: c.icon, descricao: ac(c.desc) }]),
);
const glifo = (g) => g.replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(+d));
// ds vem em HTML (<p>, <em>, <strong>): vira lista de parágrafos com marcação simples
const paragrafos = (h) =>
  h.split(/<\/p>\s*<p>/).map((p) => ac(p.replace(/<\/?p>/g, "").trim()));

const simbolos = ctx.D.map((s) => ({
  id: s.id,
  categoria: s.cat,
  nome: ac(s.name),
  latim: s.lat,
  glifo: glifo(s.g || ""),
  // Duas imagens hospedadas no Blogger já não existem (404): fica o glifo.
  imagem: s.img && !IMAGENS_QUEBRADAS.some((i) => s.img.includes(i)) ? s.img : undefined,
  resumo: ac(s.sn),
  descricao: paragrafos(s.ds),
  biblia: s.bib?.length ? { referencias: s.bib.map(ac), texto: ac(s.btx || "") } : undefined,
  patristica: s.pat ? ac(s.pat) : undefined,
  liturgia: s.lit ? { texto: ac(s.lit), usos: (s.lt || []).map(ac) } : undefined,
}));

fs.writeFileSync("scripts/migracao/simbolos-ambiguos.txt", ocorrencias.join("\n") + "\n");
const out = `// Gerado por scripts/migracao/simbolos.mjs a partir de liturgia-br.blogspot.com/p/simbolos-liturgicos.html
// (acentos restaurados). Os textos usam <em> e <strong>, interpretados por TextoRico.
export type Categoria = ${Object.keys(cats).map((k) => JSON.stringify(k)).join(" | ")};
export type Simbolo = {
  id: string;
  categoria: Categoria;
  nome: string;
  latim: string;
  glifo: string;
  imagem?: string;
  resumo: string;
  descricao: string[];
  biblia?: { referencias: string[]; texto: string };
  patristica?: string;
  liturgia?: { texto: string; usos: string[] };
};

export const CATEGORIAS: Record<Categoria, { rotulo: string; icone: string; descricao: string }> = ${JSON.stringify(cats, null, 2)};

export const SIMBOLOS: Simbolo[] = ${JSON.stringify(simbolos, null, 2)};
`;
fs.writeFileSync("src/app/(conteudo)/simbolos-liturgicos/simbolos.ts", out);
console.log(`✓ ${simbolos.length} símbolos; ${ocorrencias.length} ocorrências ambíguas em scripts/migracao/simbolos-ambiguos.txt`);
