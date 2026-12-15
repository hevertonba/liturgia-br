// Gera src/app/(conteudo)/episcopado/insignias.tsx a partir do objeto `insignias` do script
// original (carregarInsignia), que montava o painel com innerHTML. Aqui cada insígnia vira um
// painel de abas renderizado no servidor: o texto fica no HTML da página (busca, impressão).
import fs from "node:fs";
import vm from "node:vm";

const html = fs.readFileSync("content/blogger-raw/episcopado.html", "utf8");
const literal = html.match(/const insignias = (\{[\s\S]*?\n    \});/)[1];
const insignias = vm.runInNewContext(`(${literal})`, Object.create(null));

const tipografia = (s) => s.replace(/"([^"]*)"/g, "“$1”").replace(/'([^']*)'/g, "‘$1’");
// Só há <strong> e <em> nos textos: o resto é escapado para JSX.
const jsx = (s) => tipografia(s).replace(/[{}]/g, (c) => `{"${c}"}`).replace(/<(\/?)(strong|em)>/g, "<$1$2>");

const ROTULO = { mitra: "Mitra", baculo: "Báculo", anel: "Anel Episcopal", cruz: "Cruz Peitoral", solideu: "Solidéu", palio: "Pálio" };
const ids = Object.keys(insignias);

let out = `// Gerado por scripts/migracao/episcopado.mjs a partir do script da página do Blogger.
import { GrupoAbas, ListaAbas, PainelAba } from "@/components/editorial/Abas";

const ABAS = ${JSON.stringify(ids.map((id) => ({ id, rotulo: ROTULO[id] })))};

export function Insignias() {
  return (
    <GrupoAbas inicial="${ids[0]}" ids={${JSON.stringify(ids)}} className="insignias">
      <ListaAbas abas={ABAS} rotulo="Insígnias episcopais" />
`;
for (const id of ids) {
  const d = insignias[id];
  out += `      <PainelAba id="${id}" className="insignia">
        <figure className="insignia__figura">
          <img src="${d.imagem}" alt="${d.titulo}" loading="lazy" decoding="async" referrerPolicy="no-referrer" />
        </figure>
        <div className="insignia__texto">
          <h3 className="insignia__titulo">${d.titulo}</h3>
          <p className="insignia__latim" lang="la">${d.latim}</p>
          <p><strong>Definição e natureza.</strong> ${jsx(d.descricao)}</p>
          <div className="insignia__simbolo">
            <p className="insignia__rotulo">Simbolismo teológico</p>
            <p>${jsx(d.significado)}</p>
          </div>
          <div className="insignia__uso">
            <p className="insignia__rotulo">Rubricas de uso</p>
            <p>${jsx(d.uso)}</p>
          </div>
        </div>
      </PainelAba>
`;
}
out += `    </GrupoAbas>
  );
}
`;
fs.writeFileSync("src/app/(conteudo)/episcopado/insignias.tsx", out);
console.log("✓ insignias.tsx", ids.join(", "));
