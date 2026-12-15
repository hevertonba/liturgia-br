import "server-only";
import { ACERVO } from "@/lib/acervo";
import { ROTAS } from "@/lib/rotas";
import { semAcento } from "@/lib/texto";
import { carregarAcervo } from "@/lib/musicas";
import { SECOES, type BlocoOracao } from "@/app/(conteudo)/oracoes/oracoes";
import { ESTACOES } from "@/app/(conteudo)/via-sacra/estacoes";
import { COROAS, ORDEM_DAS_COROAS } from "@/app/(conteudo)/rosario/dados";
import { LIVROS, lerReferencia } from "@/app/(conteudo)/biblia/livros";
import SANTOS from "@/data/santos-do-ano.json";

// Busca única do site: páginas, orações, cantos, santos e versículos, sem diferenciar acentos.
// Os índices fixos são montados uma vez por instância do servidor; cantos vêm do catálogo em
// cache (atualiza em 1 minuto) e a Bíblia do mesmo arquivo que a página /biblia lê.

export type Resultado = { titulo: string; resumo: string; href: string };
export type Versiculo = { ref: string; texto: string; href: string };
export type Resposta = {
  q: string;
  paginas: Resultado[];
  oracoes: Resultado[];
  cantos: Resultado[];
  santos: Resultado[];
  biblia: { referencia: Resultado | null; versiculos: Versiculo[]; total: number; indisponivel?: boolean };
};

type Item = Resultado & { chaveTitulo: string; chave: string };
const item = (titulo: string, resumo: string, href: string, extra = ""): Item => ({
  titulo,
  resumo,
  href,
  chaveTitulo: semAcento(titulo),
  chave: semAcento(`${titulo} ${resumo} ${extra}`),
});

const textoDosBlocos = (blocos: BlocoOracao[]): string =>
  blocos
    .map((b) =>
      b.tipo === "texto" ? b.paragrafos.join(" ") : b.tipo === "rubrica" || b.tipo === "versiculo" ? b.texto : b.tipo === "detalhes" ? `${b.resumo} ${textoDosBlocos(b.blocos)}` : "",
    )
    .join(" ")
    .replace(/<[^>]+>/g, " ");

// O Vatican News abrevia ("S. José", "SS. Pedro e Paulo"); a busca aceita "São", "Santo", "Santa"
// e alguns nomes populares.
const POPULARES: [RegExp, string][] = [
  [/Teresa do Menino Jesus/i, "teresinha santa teresinha"],
  [/Francisco de Assis/i, "sao francisco"],
  [/Ant[oô]nio de P[aá]dua|Ant[oô]nio de Lisboa/i, "santo antonio"],
  [/Jo[aã]o Batista/i, "sao joao"],
  [/Maria, M[aã]e de Deus|Imaculada|Assun[cç][aã]o|Nossa Senhora|Virgem Maria/i, "nossa senhora maria"],
  [/Pio de Pietrelcina/i, "padre pio"],
];
const apelidos = (nome: string) =>
  [/^(S|SS|Sta|Sto)\.\s/.test(nome) ? "sao santo santa santos" : "", ...POPULARES.filter(([r]) => r.test(nome)).map(([, a]) => a)].join(" ");

let fixos: { paginas: Item[]; oracoes: Item[]; santos: Item[] } | null = null;
function indicesFixos() {
  if (fixos) return fixos;
  const grupoDe = new Map<string, string>();
  for (const g of ACERVO) for (const [, href] of g.links) grupoDe.set(href, g.titulo);
  const vistos = new Set<string>();
  const paginas: Item[] = [];
  for (const r of ROTAS) {
    if (vistos.has(r.caminho)) continue;
    vistos.add(r.caminho);
    paginas.push(item(r.titulo, grupoDe.get(r.caminho) ?? "Página", r.caminho, r.blogger.replace(/[-_]/g, " ")));
  }
  paginas.push(item("Busca", "Página", "/busca"));

  const oracoes: Item[] = [];
  for (const s of SECOES) {
    for (const o of s.oracoes) {
      const texto = textoDosBlocos(o.blocos);
      oracoes.push(item(o.titulo, `${s.titulo}${o.latim ? ` · ${o.latim}` : ""}`, `/oracoes#${o.id}`, texto));
    }
    for (const j of s.jaculatorias ?? []) oracoes.push(item(j.texto.slice(0, 80), `Jaculatória · ${s.titulo}`, `/oracoes#${s.id}`, j.nota));
  }
  for (const e of ESTACOES)
    oracoes.push(item(`${e.rotulo}: ${e.titulo}`, "Via-Sacra", `/via-sacra#estacao-${e.numero}`, `${e.referencia} ${e.oracao} ${e.meditacao.join(" ")}`));
  for (const c of ORDEM_DAS_COROAS)
    for (const m of COROAS[c].misterios) oracoes.push(item(m.titulo, `Rosário · Mistérios ${COROAS[c].nome}`, "/rosario", `${m.referencia} ${m.fruto} ${m.meditacao}`));

  const santos: Item[] = [];
  for (const [dia, nomes] of Object.entries(SANTOS as Record<string, string[]>)) {
    const [mes, d] = dia.split("-").map(Number);
    const quando = new Date(2024, mes - 1, d).toLocaleDateString("pt-BR", { day: "numeric", month: "long" });
    for (const nome of nomes) {
      const i = item(nome, `Santo do Dia · ${quando}`, `/santo-do-dia?dia=${dia}`, apelidos(nome));
      // Para ordenar, "S. José" conta como "São José" e o nome curto ("S. José, esposo…") vale mais.
      i.chaveTitulo = semAcento(nome.replace(/^SS\.\s/, "Santos ").replace(/^(S|Sto|Sta)\.\s/, "São ").split(",")[0]);
      santos.push(i);
    }
  }
  fixos = { paginas, oracoes, santos };
  return fixos;
}

/* ---------- Bíblia (arquivo de ~6 MB, guardado na memória por 24 h) ---------- */
const FONTE_BIBLIA = "https://hevertonba.github.io/biblia-scraper/bibliaAveMaria.json";
type LinhaBiblia = { livro: number; capitulo: number; versiculo: number; texto: string; chave: string };
let biblia: { carregada: number; linhas: Promise<LinhaBiblia[]> } | null = null;
function carregarBiblia() {
  if (biblia && Date.now() - biblia.carregada < 24 * 3600_000) return biblia.linhas;
  const linhas = fetch(FONTE_BIBLIA, { cache: "no-store" })
    .then((r) => {
      if (!r.ok) throw new Error(String(r.status));
      return r.json() as Promise<{ antigoTestamento: BrutoLivro[]; novoTestamento: BrutoLivro[] }>;
    })
    .then((b) =>
      [...b.antigoTestamento, ...b.novoTestamento].flatMap((l, livro) =>
        l.capitulos.flatMap((c) => c.versiculos.map((v) => ({ livro, capitulo: c.capitulo, versiculo: v.versiculo, texto: v.texto, chave: semAcento(v.texto) }))),
      ),
    );
  linhas.catch(() => (biblia = null));
  biblia = { carregada: Date.now(), linhas };
  return linhas;
}
type BrutoLivro = { nome: string; capitulos: { capitulo: number; versiculos: { versiculo: number; texto: string }[] }[] };
const linkBiblia = (livro: number, capitulo: number, versiculo?: number | null) =>
  `/biblia?livro=${encodeURIComponent(LIVROS[livro].sigla)}&capitulo=${capitulo}${versiculo ? `&versiculo=${versiculo}` : ""}`;
const nomeRef = (livro: number, capitulo: number, versiculo?: number | null, fim?: number | null) =>
  `${LIVROS[livro].sigla} ${capitulo}${versiculo ? `,${versiculo}${fim && fim !== versiculo ? `-${fim}` : ""}` : ""}`;

/* ---------- ordenação ---------- */
function procurar(lista: Item[], termos: string[], frase: string, max: number): Resultado[] {
  const achados: { i: Item; p: number }[] = [];
  for (const i of lista) {
    if (!termos.every((t) => i.chave.includes(t))) continue;
    let p = 0;
    if (i.chaveTitulo === frase) p += 100;
    else if (i.chaveTitulo.startsWith(frase)) p += 60;
    else if (i.chaveTitulo.includes(frase)) p += 40;
    p += termos.filter((t) => i.chaveTitulo.includes(t)).length * 10;
    if (i.chave.includes(frase)) p += 5;
    achados.push({ i, p });
  }
  return achados
    .sort((a, b) => b.p - a.p || a.i.titulo.localeCompare(b.i.titulo, "pt-BR"))
    .slice(0, max)
    .map(({ i }) => ({ titulo: i.titulo, resumo: i.resumo, href: i.href }));
}

export async function buscar(consulta: string, max = 8): Promise<Resposta> {
  const q = consulta.trim().slice(0, 100);
  const frase = semAcento(q).replace(/\s+/g, " ");
  const termos = frase.split(" ").filter((t) => t.length > 1 || /\d/.test(t));
  const vazio: Resposta = { q, paginas: [], oracoes: [], cantos: [], santos: [], biblia: { referencia: null, versiculos: [], total: 0 } };
  if (!termos.length) return vazio;

  const { paginas, oracoes, santos } = indicesFixos();
  const resposta: Resposta = {
    ...vazio,
    paginas: procurar(paginas, termos, frase, max),
    oracoes: procurar(oracoes, termos, frase, max),
    santos: procurar(santos, termos, frase, max),
  };

  // Cantos: catálogo público (só músicas ativas).
  try {
    const { musicas } = await carregarAcervo();
    const itens = musicas.map((m) => item(m.titulo, [m.parte, m.autor].filter(Boolean).join(" · "), `/musicas-para-missa?musica=${encodeURIComponent(m.id)}`, `${m.tempo} ${m.letra}`));
    resposta.cantos = procurar(itens, termos, frase, max);
  } catch {
    /* catálogo indisponível: segue sem cantos */
  }

  // Bíblia: referência direta ("Jo 3,16") e/ou palavras nos versículos.
  const ref = lerReferencia(q);
  if (ref) resposta.biblia.referencia = { titulo: `Abrir ${nomeRef(ref.livro, ref.capitulo, ref.inicio, ref.fim)}`, resumo: LIVROS[ref.livro].nome, href: linkBiblia(ref.livro, ref.capitulo, ref.inicio) };
  const palavras = termos.filter((t) => t.length >= 3);
  if (palavras.length || ref) {
    try {
      const linhas = await carregarBiblia();
      if (ref) {
        const fim = ref.fim ?? ref.inicio;
        const trecho = linhas.filter((l) => l.livro === ref.livro && l.capitulo === ref.capitulo && (ref.inicio === null ? l.versiculo <= 3 : l.versiculo >= ref.inicio && l.versiculo <= (fim ?? ref.inicio)));
        resposta.biblia.versiculos = trecho.slice(0, max).map((l) => ({ ref: nomeRef(l.livro, l.capitulo, l.versiculo), texto: l.texto, href: linkBiblia(l.livro, l.capitulo, l.versiculo) }));
        resposta.biblia.total = trecho.length;
      } else {
        const fraseCompleta = palavras.length > 1 ? frase : null;
        const achados = linhas.filter((l) => palavras.every((t) => l.chave.includes(t)));
        if (fraseCompleta) achados.sort((a, b) => Number(b.chave.includes(fraseCompleta)) - Number(a.chave.includes(fraseCompleta)));
        resposta.biblia.total = achados.length;
        resposta.biblia.versiculos = achados.slice(0, max * 2).map((l) => ({ ref: nomeRef(l.livro, l.capitulo, l.versiculo), texto: l.texto, href: linkBiblia(l.livro, l.capitulo, l.versiculo) }));
      }
    } catch {
      resposta.biblia.indisponivel = true;
    }
  }
  return resposta;
}
