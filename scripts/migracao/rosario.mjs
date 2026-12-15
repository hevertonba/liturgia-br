#!/usr/bin/env node
// Santo Rosário (Blogger: /p/rosario.html) → src/app/(conteudo)/rosario/dados.ts
// Os mistérios, as orações e a Ladainha estavam em objetos JavaScript dentro do script da página
// (groups, prayers, litanyGroups). Aqui eles são lidos num contexto isolado (node:vm, sem DOM) e
// gravados como dados tipados; o roteiro do guia é montado em React a partir deles.
import fs from "node:fs";
import vm from "node:vm";

const html = fs.readFileSync("content/blogger-raw/rosario.html", "utf8");
const script = html.slice(html.lastIndexOf("<script>"));
const ini = script.indexOf("var groups=");
const fim = script.indexOf("function updateMobile");
const ctx = {};
vm.runInNewContext(script.slice(ini, fim) + ";this.r={groups,days,groupForDay,prayers,litanyGroups};", ctx);
const { groups, groupForDay, prayers, litanyGroups } = ctx.r;

const COROAS = ["gozosos", "luminosos", "dolorosos", "gloriosos"];
const coroas = Object.fromEntries(
  COROAS.map((k) => [
    k,
    {
      nome: groups[k].name,
      dias: groups[k].days,
      misterios: groups[k].mysteries.map(([titulo, referencia, meditacao, fruto]) => ({ titulo, referencia, meditacao, fruto })),
    },
  ]),
);
const NOMES = { cross: "sinalDaCruz", opening: "invocacao", offering: "oferecimento", contrition: "contricao", creed: "creio", father: "paiNosso", hail: "aveMaria", glory: "gloria", fatima: "fatima", hailQueen: "salveRainha", thanks: "agradecimento", final: "conclusiva", michael: "saoMiguel" };
const oracoes = Object.fromEntries(Object.entries(prayers).map(([k, v]) => [NOMES[k], v]));
const ladainha = litanyGroups.map((g) => ({ titulo: g.title, resposta: g.response, invocacoes: g.items }));

const json = (v) => JSON.stringify(v, null, 2);
fs.writeFileSync(
  "src/app/(conteudo)/rosario/dados.ts",
  `// Gerado por scripts/migracao/rosario.mjs a partir do script de content/blogger-raw/rosario.html.

export type Coroa = "gozosos" | "luminosos" | "dolorosos" | "gloriosos";
export type Misterio = { titulo: string; referencia: string; meditacao: string; fruto: string };

export const ORDEM_DAS_COROAS: Coroa[] = ${json(COROAS)};

export const COROAS: Record<Coroa, { nome: string; dias: string; misterios: Misterio[] }> = ${json(coroas)};

/** Coroa de cada dia da semana (0 = domingo), segundo a distribuição tradicional. */
export const COROA_DO_DIA: Coroa[] = ${json(groupForDay)};

export const DIAS_DA_SEMANA = ["Domingo", "Segunda-feira", "Terça-feira", "Quarta-feira", "Quinta-feira", "Sexta-feira", "Sábado"];

export const ORACOES = ${json(oracoes)};

export const LADAINHA: { titulo: string; resposta: string; invocacoes: string[] }[] = ${json(ladainha)};
`,
);
console.log("✓ 4 coroas, " + Object.keys(oracoes).length + " orações, " + ladainha.length + " grupos da Ladainha");
