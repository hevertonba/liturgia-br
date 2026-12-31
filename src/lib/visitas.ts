import "server-only";
import { atualizar, ler, lerUltimos } from "@/lib/firebase-rest";
import { hojeNoBrasil } from "@/lib/evangelho";
import { ROTAS } from "@/lib/rotas";
import { ORIGENS, type DiaDeVisitas, type Origem, type ResumoDeVisitas } from "@/lib/visitas-tipos";

// Contagem de visitas do site, sem identificar ninguém: só somas por dia. Não se guarda IP, conta
// nem código de visitante. É o próprio navegador que diz se já veio hoje ou neste mês.
//
//   visitas/dias/AAAA-MM-DD  { v: páginas vistas, u: visitantes, c: visitantes no celular,
//                              p: { página: vistas }, o: { origem: visitantes } }
//   visitas/meses/AAAA-MM    { u: pessoas no mês }

// Fora do site publicado (computador, prévias) a contagem vai para um nó separado.
const NO = process.env.VERCEL_ENV === "production" ? "visitas" : "visitasTeste";
export const DIAS_DO_PAINEL = 90;

const CAMINHOS = new Map(ROTAS.map((r) => [r.caminho, r.titulo]));
// "/" não pode aparecer numa chave do Firebase.
const chaveDaPagina = (caminho: string) => (caminho === "/" ? "inicio" : caminho.slice(1).replaceAll("/", ":"));
const caminhoDaChave = (chave: string) => (chave === "inicio" ? "/" : `/${chave.replaceAll(":", "/")}`);

/** Página do mapa do site a que o endereço pertence (uma publicação conta em /publicacoes). */
function paginaConhecida(caminho: string): string | null {
  let c = caminho.length > 1 ? caminho.replace(/\/+$/, "") || "/" : caminho;
  while (c) {
    if (CAMINHOS.has(c)) return c;
    c = c.slice(0, c.lastIndexOf("/"));
  }
  return null;
}

export async function registrarVisita(c: Record<string, unknown>): Promise<boolean> {
  const pagina = typeof c.pagina === "string" && c.pagina.length <= 200 && c.pagina.startsWith("/") ? paginaConhecida(c.pagina) : null;
  if (!pagina) return false;
  const mais1 = { ".sv": { increment: 1 } };
  const hoje = hojeNoBrasil();
  const dia = `dias/${hoje}`;
  const somas: Record<string, unknown> = { [`${dia}/v`]: mais1, [`${dia}/p/${chaveDaPagina(pagina)}`]: mais1 };
  if (c.novoNoDia === true) {
    somas[`${dia}/u`] = mais1;
    if (c.celular === true) somas[`${dia}/c`] = mais1;
    const origem: Origem = ORIGENS.includes(c.origem as Origem) ? (c.origem as Origem) : "outros";
    somas[`${dia}/o/${origem}`] = mais1;
  }
  if (c.novoNoMes === true) somas[`meses/${hoje.slice(0, 7)}/u`] = mais1;
  await atualizar(NO, somas);
  return true;
}

const n = (v: unknown) => (typeof v === "number" && v > 0 ? v : 0);
const numeros = (o: unknown) => Object.entries((o ?? {}) as Record<string, unknown>).map(([k, v]) => [k, n(v)] as const);

export async function resumoDeVisitas(token: string): Promise<ResumoDeVisitas> {
  const hoje = hojeNoBrasil();
  const [dias, mes] = await Promise.all([
    lerUltimos<Record<string, unknown>>(`${NO}/dias`, DIAS_DO_PAINEL, token),
    ler<{ u?: number }>(`${NO}/meses/${hoje.slice(0, 7)}`, undefined, token),
  ]);
  const lista = Object.entries(dias)
    .filter(([data]) => /^\d{4}-\d{2}-\d{2}$/.test(data))
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([data, d]): DiaDeVisitas => ({
      data,
      vistas: n(d?.v),
      visitantes: n(d?.u),
      celular: n(d?.c),
      paginas: Object.fromEntries(numeros(d?.p).map(([k, v]) => [caminhoDaChave(k), v])),
      origens: Object.fromEntries(numeros(d?.o)),
    }));
  const usadas = new Set(lista.flatMap((d) => Object.keys(d.paginas)));
  return { hoje, pessoasNoMes: n(mes?.u), dias: lista, titulos: Object.fromEntries([...usadas].map((c) => [c, CAMINHOS.get(c) ?? c])) };
}
