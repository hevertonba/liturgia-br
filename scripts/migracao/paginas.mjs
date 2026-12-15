import fs from "node:fs";
import vm from "node:vm";
// Configuração de conversão por página (usada por html-para-tsx.mjs).
//   lote:          lote de migração
//   raiz:          seletor do elemento cujo conteúdo é convertido (padrão: <body>)
//   remover:       elementos descartados (cabeçalhos/rodapés/menus do Blogger, botões "voltar"…)
//   desembrulhar:  elementos substituídos pelos filhos (wrappers de layout antigos)
//   renomear:      classe antiga → classe nova ("" remove a classe)
//   estilosGerais: propriedades CSS inline mantidas (padrão: nenhuma)
//   estilos:       por classe, propriedades CSS inline mantidas
//   indice:        seletor do menu de âncoras convertido em <Indice />
//   indiceGrupo:   seletor dos títulos de grupo dentro do índice
//   indiceAutomatico: gera ids nos <h2> e um <Indice /> com eles
//   trocarTag:     seletor → nova tag (ex.: <main> interno vira <div>)
//   adicionarClasse: seletor → classe acrescentada
//   documento:     texto do editor do Blogger (quebras de linha viram parágrafos/títulos)
//   ajustar:       (codigo) => codigo — revisão manual aplicada ao TSX gerado (mantém a conversão reproduzível)

// Junta <img> + legenda (div.<classe>) num <figure className="ed-figura">.
const figuras = (classeLegenda) => (s) =>
  s.replace(new RegExp(`( *)(<img [^\\n]*? />)\\n *<div className="${classeLegenda}">(.*?)</div>`, "g"),
    (m, ind, img, leg) => `${ind}<figure className="ed-figura">\n${ind}  ${img}\n${ind}  <figcaption>${leg}</figcaption>\n${ind}</figure>`);

// Move o <Indice /> para o início e envolve o resto em <div className="ed-corpo"> (grade .ed-com-indice).
function indiceNoInicio(s) {
  const m = s.match(/\n( *)<Indice [^\n]*\/>/);
  if (!m) return s;
  s = s.replace(m[0], "");
  const linhas = s.split("\n");
  const ini = linhas.indexOf("    <>");
  const fim = linhas.lastIndexOf("    </>");
  const corpo = linhas.slice(ini + 1, fim).map((l) => (l ? "  " + l : l));
  return [...linhas.slice(0, ini + 1), "      " + m[0].trim(), '      <div className="ed-corpo">', ...corpo, "      </div>", ...linhas.slice(fim)].join("\n");
}

const BLOG_PADRAO = {
  indiceAutomatico: true,
  renomear: { "post-header": "ed-abertura", "post-title": "", "rubric-text": "rubrica" },
  remover: ["header.site-header", "footer.site-footer", ".post-meta"],
  desembrulhar: ["div.container", "article.post", "div.post-content"],
};

// Páginas com menu lateral fixo (estética "Vaticano"): o menu vira <Indice />.
const SIDEBAR_VATICANO = {
  raiz: "div.layout-grid",
  remover: ["footer", ".simbolo-topo"],
  indice: "aside.sidebar",
  indiceGrupo: ".menu-cat",
  trocarTag: { "main.conteudo": "div" },
  renomear: { conteudo: "ed-corpo", hero: "ed-abertura", "subtitulo-latim": "ed-latim", "drop-cap": "ed-capitular" },
};


// ---------- páginas "livro" com abas (Sacramentos, Igreja Católica, Latim, ...) ----------
// No Blogger: <nav class="santo-nav"> com <button onclick="mudarAba('x')"> e <section id="sec-x">.
// Aqui: <GrupoAbas> + <ListaAbas> + <PainelAba> (src/components/editorial/Abas.tsx).
const ICONE = (no) => {
  const i = (no.children || []).find((c) => c.type === "tag" && c.name === "i");
  return i?.attribs.class?.trim();
};
function abasLivro({ lista = "nav.santo-nav", painel = "section.content-section", prefixo = "sec-", funcao = /'([^']+)'/ } = {}) {
  const estado = { ids: [] };
  return {
    componentes: [
      {
        seletor: lista,
        jsx: (no, api) => {
          const botoes = [];
          const achar = (n) => (n.children || []).forEach((c) => {
            if (c.type !== "tag") return;
            if (c.name === "button" && c.attribs.onclick) botoes.push(c);
            else achar(c);
          });
          achar(no);
          const abas = botoes.map((b) => ({ id: funcao.exec(b.attribs.onclick)[1], rotulo: api.texto(b), icone: ICONE(b) }));
          estado.ids = abas.map((a) => a.id);
          api.importar('import { GrupoAbas, ListaAbas, PainelAba } from "@/components/editorial/Abas";');
          return `<ListaAbas abas={${JSON.stringify(abas)}} />`;
        },
      },
      {
        seletor: painel,
        jsx: async (no, api) => {
          const id = no.attribs.id.replace(prefixo, "");
          return `<PainelAba id="${id}">\n${await api.filhos()}\n${"  ".repeat(api.nivel)}</PainelAba>`;
        },
      },
    ],
    // Envolve da lista de abas até o último painel em <GrupoAbas>.
    ajustarAbas: (codigo) => {
      const linhas = codigo.split("\n");
      const ini = linhas.findIndex((l) => l.includes("<ListaAbas"));
      const fim = linhas.map((l) => l.includes("</PainelAba>")).lastIndexOf(true);
      if (ini < 0 || fim < 0) return codigo;
      const ind = linhas[ini].match(/^ */)[0];
      const meio = linhas.slice(ini, fim + 1).map((l) => "  " + l);
      return [
        ...linhas.slice(0, ini),
        `${ind}<GrupoAbas inicial="${estado.ids[0]}" ids={${JSON.stringify(estado.ids)}}>`,
        ...meio,
        `${ind}</GrupoAbas>`,
        ...linhas.slice(fim + 1),
      ].join("\n");
    },
  };
}

/** Configuração comum das páginas "livro" (cabeçalho, capitular, abas). */
function livro({ ajustar = (s) => s, componentes = [], ...resto } = {}) {
  const abas = abasLivro();
  return {
    raiz: "div.livro-container",
    renomear: { "page-header": "ed-abertura", "latin-sub": "ed-sobretitulo", "drop-cap": "ed-capitular", active: "" },
    ...resto,
    componentes: [...abas.componentes, ...componentes],
    ajustar: (s) => ajustar(abas.ajustarAbas(s)),
  };
}

const estadoLivros = { ids: [] };
// Endereços que já não respondem (verificado em 12/2026): o cartão vira "em breve".
// O site da IGMR não responde por https; por http só abre em nova aba (não pode ser embutido).
const LIVROS_TROCAS = { "https://www.pnslourdes.com.br/download/missal_romano.pdf": "http://www.pnslourdes.com.br/download/missal_romano.pdf" };
const LIVROS_QUEBRADOS = ["https://paroquiadebarcelos.org/conteudos/downloads/ritual_da_celebracao_do_matrimonio.pdf"];

export const PAGINAS = {
  "musica-sacra_01557338060": {
    lote: 4,
    raiz: "div.lm-wrap",
    // Os 11 painéis do Blogger (mostrados por JS com [hidden]) viram <Painel>, abertos pelo endereço (#afinador…).
    // Ferramentas (microfone, tons, abcjs, pauta clicável) e desenhos SVG viram componentes de ./MusicaSacra.
    componentes: [
      ["section.lm-home", (no, api) => api.filhos().then((f) => `<Inicio>\n${f}\n</Inicio>`)],
      ["section.lm-panel", (no, api) => api.filhos().then((f) => `<Painel id=${JSON.stringify(no.attribs["data-page"])}>\n${f}\n</Painel>`)],
      ["div.lm-hero-acts", () => "<AcoesDoHeroi />"],
      [
        "div.lm-home-grid",
        (no, api) => {
          const itens = no.children
            .filter((c) => c.type === "tag" && c.name === "button")
            .map((b) => {
              const achar = (n, t) => (n.name === t ? n : (n.children || []).filter((c) => c.type === "tag").map((c) => achar(c, t)).find(Boolean));
              const icone = (b.children || []).find((c) => c.type === "tag" && c.attribs.class === "lm-icon");
              return { id: b.attribs["data-panel"], icone: api.texto(icone), titulo: api.texto(achar(b, "strong")), resumo: api.texto(achar(b, "small")) };
            });
          return `<MenuDeEstudos itens={${JSON.stringify(itens)}} />`;
        },
      ],
      [
        "div.lm-tool-body",
        (no) => {
          let s = no;
          while (s && !(s.attribs && s.attribs["data-page"])) s = s.parent;
          const pagina = s?.attribs["data-page"];
          if (pagina === "afinador") return "<Afinador />";
          if (pagina === "partitura") return "<LaboratorioDePartitura />";
          if (pagina === "transcritor") return "<Transcritor />";
          throw new Error("lm-tool-body inesperado: " + pagina);
        },
      ],
      [
        "div.lm-exercise",
        (no, api) => {
          const achar = (n, t) => (n.name === t ? n : (n.children || []).filter((c) => c.type === "tag").map((c) => achar(c, t)).find(Boolean));
          const notas = achar(no, "button").attribs["data-notes"];
          return `<Exercicio titulo=${JSON.stringify(api.texto(achar(no, "b")))} notas={[${notas}]}>${api.texto(achar(no, "small"))}</Exercicio>`;
        },
      ],
      ["div.lm-svg-wrap", (no) => (/gregoriana/.test(no.attribs["aria-label"]) ? "<PautaGregoriana />" : "<MapaDasNotas />")],
      ["div.lm-range-grid", () => "<ExtensaoVocal />"],
      ["p#lmVoiceRangeResult", () => ""],
      ["select#lmVoicePart", () => "<LinhaDeEstudo />"],
      ["div#lmVoiceTip", () => ""],
    ].map(([seletor, jsx]) => ({
      seletor,
      jsx: (no, api) => {
        api.importar(
          'import { AcoesDoHeroi, Afinador, Exercicio, ExtensaoVocal, Inicio, LaboratorioDePartitura, LinhaDeEstudo, MapaDasNotas, MenuDeEstudos, Painel, PautaGregoriana, Transcritor } from "./MusicaSacra";',
        );
        return jsx(no, api);
      },
    })),
    ajustar: (s) =>
      s
        .replace(/\n *<label htmlFor="lmVoicePart"><strong>Minha linha de estudo<\/strong><\/label>/, "")
        .replace(/ tabIndex="-1"/g, ""),
  },
  rosario: {
    lote: 4,
    raiz: "div.rs-shell",
    // A barra própria (A−/A+/tema) duplicava as ferramentas do cabeçalho do site.
    remover: ["header.rs-masthead"],
    componentes: [
      ...[
        ["aside.rs-today", "<MisteriosDoDia />"],
        ["div#rsSchedule", "<CalendarioSemanal />"],
        ["div.rs-tablist", "<CoroasDeMisterios />"],
        ["div#rsMysteryDays", ""],
        ["div#panel-mysteries", ""],
        ["div.rs-guide-shell", "<GuiaRosario />"],
      ].map(([seletor, jsx]) => ({
        seletor,
        jsx: (no, api) => {
          if (jsx) api.importar('import { CalendarioSemanal, CoroasDeMisterios, GuiaRosario, MisteriosDoDia } from "./Rosario";');
          return jsx;
        },
      })),
    ],
    ajustar: (s) =>
      s
        // ids sem acento (os links do índice e do herói apontam para eles)
        .replace(/mistérios"/g, 'misterios"')
        .replace(/"#orações"|id="orações"/g, (m) => m.replace("orações", "oracoes"))
        .replace(/<span className="rs-mark">/g, '<span className="rs-mark" aria-hidden="true">')
        .replace(/\*Rosarium Virginis Mariae\*/g, "<em>Rosarium Virginis Mariae</em>")
        .replace(/(<a className="rs-btn secondary" href="#misterios">Conhecer os mistérios<\/a>)/, (m) => m + '\n<Compartilhar titulo="Santo Rosário · Liturgia.br" texto="Roteiro completo para rezar o terço ou o Santo Rosário." className="rs-btn secondary" />')
        .replace(/^(import [^\n]*\n)/, (m) => m + 'import { Compartilhar } from "@/components/editorial/Compartilhar";\n'),
  },
  "sobre-nos": { lote: 1, documento: true, removerTitulo: true },
  "politica-de-privacidade": { lote: 1, documento: true, removerTitulo: true },
  "termos-e-condicoes-gerais-de-uso": { lote: 1, documento: true, removerTitulo: true },
  dsi: {
    lote: 1,
    desembrulhar: ["div.livro-container"],
    trocarTag: { "div.citacao-magisterio": "blockquote" },
    ajustar: (s) => s.replace(/(<\/p>)\n( *)([^<\n][^\n]*)\n( *)<\/blockquote>/g, (m, p, i, autor, i2) => `${p}\n${i}<cite>${autor.trim()}</cite>\n${i2}</blockquote>`),
    renomear: {
      "page-header": "ed-abertura", "latin-sub": "ed-sobretitulo", "drop-cap": "ed-capitular", "section-title": "",
      "section-divider": "ed-ornamento", "bento-grid": "ed-cartoes", "bento-card": "ed-cartao", "imagem-decorativa": "ed-imagem-abertura",
    },
  },
  "rito-tridentino": {
    lote: 1,
    raiz: "div.tratado-container",
    trocarTag: { "main.conteudo-principal": "div" },
    renomear: { "conteudo-principal": "ed-corpo", capitular: "ed-capitular" },
    remover: [".marca-site"],
    indice: "nav.indice-lateral",
    ajustar: (s) =>
      figuras("img-legenda")(s)
        .replace('<header id="introducao">', '<header id="introducao" className="ed-abertura">')
        .replace('className="subtitulo-master"', 'className="ed-latim"')
        .replace(/<p className="ed-capitular">A<\/p>\n *<p>conclusão/, '<p className="ed-capitular">A conclusão')
        // As duas imagens do Wikimedia apontavam para arquivos inexistentes (HTTP 400 já no Blogger).
        .replace(/src="https:\/\/upload\.wikimedia\.org[^"]*Tridentine_Mass_Elevation[^"]*"/,
          'src="https://commons.wikimedia.org/wiki/Special:FilePath/Elevation_Tridentine_Mass_2.jpg?width=1024"')
        .replace("A Elevação da Sagrada Hóstia no momento da Consagração.</figcaption>",
          "A Elevação da Sagrada Hóstia no momento da Consagração. <small>Foto: JoeJ10, CC BY-SA 4.0, via Wikimedia Commons.</small></figcaption>")
        .replace(/src="https:\/\/upload\.wikimedia\.org[^"]*Mass_of_Saint_Gregory[^"]*"/,
          'src="https://commons.wikimedia.org/wiki/Special:FilePath/Mass_of_Saint_Gregory_(1440)_by_Robert_Campin.jpg?width=800"')
        .replace(/(jorrando sobre o altar\.)<\/figcaption>/, "$1 <small>Robert Campin, c. 1440. Domínio público.</small></figcaption>"),
  },
  "santa-missa": { lote: 1, ...BLOG_PADRAO },
  "ritos-iniciais": { lote: 2 },
  "liturgia-da-palavra": { lote: 2 },
  "liturgia-eucaristica": { lote: 2 },
  eucaristia: { lote: 1, ...BLOG_PADRAO },
  "missal-romano": {
    lote: 1,
    ...BLOG_PADRAO,
    // Três itens do índice apontavam para páginas que nunca existiram no Blogger.
    ajustar: (s) =>
      s.replace(/(<div className="index-item">)<Link href="(\/igmr|\/rito-da-comunhao|\/ritos-finais)">(.*?)<\/Link>/g, '$1<span className="index-titulo">$3</span>')
        .replace(/(<div className="index-item">)<Link href="([^"]+)">(.*?)<\/Link>/g, '$1<Link href="$2" className="index-titulo">$3</Link>'),
  },
  "igreja-local": {
    lote: 1, ...SIDEBAR_VATICANO,
    trocarTag: { ...SIDEBAR_VATICANO.trocarTag, "div.temple-title": "h3" },
  },
  "ministerio-petrino": {
    lote: 1,
    remover: ["footer", ".tiara-icon", ".keys-cross"],
    desembrulhar: ["main", "div.content-wrapper"],
    adicionarClasse: { header: "ed-abertura" },
    trocarTag: {
      "div.quote-block": "blockquote", "div.image-frame": "figure", "div.image-caption": "figcaption",
      "div.gallery-item": "figure", "div.gallery-caption": "figcaption",
    },
    renomear: {
      "drop-cap": "ed-capitular-letra", "section-title": "", "titles-grid": "ed-cartoes", "title-card": "ed-cartao",
      "image-frame": "ed-figura", "image-caption": "", "gallery-caption": "", "theology-box": "ed-nota",
    },
  },
  "conclave-escolha-do-papa": {
    lote: 1,
    raiz: "div.container-papel",
    remover: [".btn-voltar"],
    indice: "nav.nav-interna",
    adicionarClasse: { header: "ed-abertura" },
    ajustar: (s) =>
      indiceNoInicio(
        s
          .replace(/( *)<div>\n *<div><strong>Fumata Nera<\/strong><br \/> \(Fumaça Preta\)<br \/> (.*?)<\/div>\n *<div><strong>Fumata Bianca<\/strong><br \/> \(Fumaça Branca\)<br \/> (.*?)<\/div>\n *<\/div>/,
            (m, i, a, b) => `${i}<div className="fumatas">\n${i}  <div className="fumata fumata--nera"><strong>Fumata Nera</strong> <span>Fumaça preta</span> <p>${a}</p></div>\n${i}  <div className="fumata fumata--bianca"><strong>Fumata Bianca</strong> <span>Fumaça branca</span> <p>${b}</p></div>\n${i}</div>`)
          .replace(/\n *<div><\/div>\n/, "\n")
          .replace(/(<h1>Conclave<\/h1>\n( *))<div>(.*?)<\/div>/, "$1<p>$3</p>"),
      ),
  },
  "papa-leao-xiv": {
    lote: 1,
    raiz: "div.page-wrapper",
    trocarTag: { "main.content-area": "div" },
    renomear: { "main-header": "ed-abertura", "pope-name": "", "pope-subtitle": "ed-latim", "content-area": "ed-corpo", sidebar: "papa-lateral", "drop-cap": "ed-capitular" },
  },
  "objetos-liturgicos": {
    lote: 1, ...SIDEBAR_VATICANO,
    trocarTag: { ...SIDEBAR_VATICANO.trocarTag, "div.obj-nome": "h3" },
    // A foto da cruz processional (fabricadehostias.com.br) responde 403 a sites externos.
    ajustar: (s) =>
      s.replace(/src="https:\/\/www\.fabricadehostias\.com\.br[^"]*"/,
        'src="https://commons.wikimedia.org/wiki/Special:FilePath/Processional_Cross_MET_DP112974.jpg?width=600"'),
  },
  vestes: {
    lote: 1, ...SIDEBAR_VATICANO,
    estilos: { "amostra-cor": ["background"] },
    trocarTag: { ...SIDEBAR_VATICANO.trocarTag, "span.veste-nome": "h3", "span.nome-cor": "h3" },
  },
  // Lote 3 — páginas com abas e interações
  sacramentos: { lote: 3, ...livro() },
  "igreja-catolica": { lote: 3, ...livro() },
  latim: {
    lote: 3,
    ...livro({
      // As duas fotos do Unsplash foram retiradas do ar (404): trocadas por imagens de domínio
      // público do Wikimedia Commons.
      ajustar: (s) =>
        s
          .replace(/src="https:\/\/images\.unsplash\.com\/photo-1594953922370[^"]*" alt="[^"]*"/, 'src="https://commons.wikimedia.org/wiki/Special:FilePath/Graduale_Aboense_2.jpg?width=1200" alt="Página de um gradual medieval (Graduale Aboense, séc. XV)"')
          .replace(/src="https:\/\/images\.unsplash\.com\/photo-1548102245[^"]*" alt="[^"]*"/, 'src="https://commons.wikimedia.org/wiki/Special:FilePath/Gregorian_chant.gif?width=1200" alt="Notação de canto gregoriano"'),
      componentes: [
        { seletor: "div.controles-busca", jsx: () => "" },
        {
          // Tabela filtrada por script → <Glossario> (busca + categorias em React)
          seletor: "table#tabelaLatim",
          jsx: (no, api) => {
            const termos = [];
            const linhas = (n) => (n.children || []).forEach((c) => {
              if (c.type !== "tag") return;
              if (c.name === "tr") {
                const tds = c.children.filter((x) => x.type === "tag" && x.name === "td");
                termos.push({ termo: api.texto(tds[0]), significado: api.texto(tds[1]), categoria: c.attribs["data-cat"] });
              } else linhas(c);
            });
            linhas(no);
            api.importar('import { Glossario } from "@/components/editorial/Glossario";');
            const categorias = [
              { id: "missa", rotulo: "Liturgia" },
              { id: "teologia", rotulo: "Dogma e Teologia" },
              { id: "titulos", rotulo: "Títulos Sagrados" },
            ];
            return `<Glossario categorias={${JSON.stringify(categorias)}} termos={${JSON.stringify(termos, null, 1).replace(/\n\s*/g, " ")}} />`;
          },
        },
      ],
    }),
  },
  "lectio-divina": {
    lote: 3,
    raiz: "div#lectio-divina-wrapper",
    renomear: { capitular: "ed-capitular-letra", ornamento: "ed-ornamento" },
    componentes: [
      {
        seletor: "header",
        jsx: (no, api) => {
          const h1 = no.children.find((c) => c.name === "h1");
          const h2 = no.children.find((c) => c.name === "h2");
          const i = "  ".repeat(api.nivel);
          return `<header className="ed-abertura">\n${i}  <h1>${api.texto(h1)}</h1>\n${i}  <p className="ed-latim">${api.texto(h2)}</p>\n${i}</header>`;
        },
      },
      {
        // Guia de oração: os blocos #passo-N viram filhos de <Passos> (estado React)
        seletor: "section.guia-interativo",
        jsx: async (no, api) => {
          const i = "  ".repeat(api.nivel);
          const tags = no.children.filter((c) => c.type === "tag");
          const passos = tags.filter((c) => /passo-conteudo/.test(c.attribs.class || ""));
          const botoes = passos.map((p) => api.texto(p.children.find((c) => c.name === "button")));
          const rotulos = ["Preparação", "Lectio", "Meditatio", "Oratio", "Contemplatio"];
          api.importar('import { Passos } from "@/components/editorial/Passos";');
          const intro = tags.find((c) => c.name === "p");
          let out = `<section className="guia-interativo" id="guia-oracao" aria-labelledby="guia-titulo">\n`;
          out += `${i}  <h2 id="guia-titulo">Guia Prático de Oração</h2>\n`;
          out += `${i}  <p className="guia-intro">${api.texto(intro)}</p>\n`;
          out += `${i}  <Passos botoes={${JSON.stringify(botoes)}} rotulos={${JSON.stringify(rotulos)}}>\n`;
          for (const p of passos) out += `${i}    <div>\n${await api.filhos(p, api.nivel + 3)}\n${i}    </div>\n`;
          return out + `${i}  </Passos>\n${i}</section>`;
        },
      },
    ],
    ajustar: (s) =>
      s
        .replace("A</span> venerable", "A</span> venerável")
        .replaceAll("<h3>", "<h2>").replaceAll("</h3>", "</h2>")
        .replaceAll("<h4>", "<h3>").replaceAll("</h4>", "</h3>"),
  },
  episcopado: {
    lote: 3,
    raiz: "body",
    remover: ["footer", "div.hero-icon"],
    renomear: { "drop-cap": "ed-capitular-letra", "section-title": "", container: "" },
    componentes: [
      {
        seletor: "header",
        jsx: (no, api) => {
          const h1 = no.children.find((c) => c.name === "h1");
          const p = no.children.find((c) => c.name === "p");
          const i = "  ".repeat(api.nivel);
          return `<header className="ed-abertura">\n${i}  <div className="ed-abertura__icone" aria-hidden="true"><i className="fas fa-crown"></i></div>\n${i}  <h1>${api.texto(h1)}</h1>\n${i}  <p className="ed-latim">${api.texto(p)}</p>\n${i}</header>`;
        },
      },
      {
        // Menu + área preenchida por carregarInsignia() → abas geradas em ./insignias.tsx
        seletor: "div.nav-grid",
        jsx: (no, api) => {
          api.importar('import { Insignias } from "./insignias";');
          return "<Insignias />";
        },
      },
      { seletor: "div.display-area", jsx: () => "" },
    ],
    // "Os Graus dentro do Episcopado" é subtítulo da seção; os cartões ficam um nível abaixo.
    ajustar: (s) =>
      s
        .replace(/<h3>Os Graus dentro do Episcopado<\/h3>/, '<h3 className="graus-titulo">Os Graus dentro do Episcopado</h3>')
        .replace(/<p>(Embora sacramentalmente)/, '<p className="graus-intro">$1')
        .replace(/(<div className="hier-card[^"]*">\s*)<h3>/g, "$1<h4>")
        .replace(/(<h4>[^<]*)<\/h3>/g, "$1</h4>"),
  },
  "posicoes-liturgicas": {
    lote: 3,
    raiz: "main",
    renomear: { "sessao-missa": "sessao", citacao: "citacao" },
    componentes: [
      {
        // definirCorLiturgica() → selo com o tempo de hoje (calendário calculado de verdade)
        seletor: "div.hero",
        jsx: (no, api) => {
          const h1 = no.children.find((c) => c.name === "h1");
          const p = no.children.find((c) => c.name === "p");
          const i = "  ".repeat(api.nivel);
          api.importar('import { SeloTempoLiturgico } from "@/components/liturgia/TempoLiturgico";');
          return `<header className="ed-abertura">\n${i}  <h1>${api.texto(h1)}</h1>\n${i}  <p className="ed-lead">${api.texto(p)}</p>\n${i}  <SeloTempoLiturgico alvo=".pg-posicoes" />\n${i}</header>`;
        },
      },
    ],
    // O original trazia marcações de Markdown que o Blogger mostrava literalmente.
    ajustar: (s) =>
      s
        .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
        .replace(/(\s)\*([^*\s][^*]*)\*/g, "$1<em>$2</em>")
        .replace(/<h4>/g, "<h3>").replace(/<\/h4>/g, "</h3>"),
  },
  apologetica: {
    lote: 3,
    raiz: "body",
    remover: ["header.site-header", "footer.site-footer", "div.progress-bar"],
    indice: "nav.toc-bar",
    renomear: { "site-container": "", "page-section": "secao", dropcap: "ed-capitular", "section-title": "", open: "" },
    // Acordeões (toggleAcc/toggleQA) → <details name="..."> nativo: abre um por vez, sem script.
    trocarTag: { "div.acc-item": "details", "div.qa-item": "details", "div.acc-header": "summary", "div.qa-question": "summary" },
    componentes: [
      {
        // Credo "digitado" (setTimeout + innerHTML) → <TextoDigitado>
        seletor: "div.credo-typed-wrap",
        jsx: (no, api) => {
          api.importar('import { TextoDigitado } from "@/components/editorial/TextoDigitado";');
          return `<TextoDigitado className="credo-typed-wrap" frases={FRASES_DO_CREDO} />`;
        },
      },
    ],
    ajustar: (s) => {
      const html = fs.readFileSync("content/blogger-raw/apologetica.html", "utf8");
      const frases = vm.runInNewContext(html.match(/var verses = (\[[\s\S]*?\]);/)[1]);
      return s
        .replace(/(<Indice[^\n]*\/>)/, `$1
      <div className="ed-corpo">
      <header className="ed-abertura">
        <p className="ed-sobretitulo">Defesa racional da fé</p>
        <h1>Apologética Católica</h1>
      </header>`)
        .replace(/<span className="(acc|qa)-chevron">▼<\/span>/g, '<span className="$1-chevron" aria-hidden="true"></span>')
        .replace(/<div className="qa-q-icon">\?<\/div>/g, '<div className="qa-q-icon" aria-hidden="true">?</div>')
        .replace(/\n    <\/>\n  \);\n\}\s*$/, "\n      </div>\n    </>\n  );\n}\n")
        .replace(/<details className="acc-item"/g, '<details name="dogmas" className="acc-item"')
        .replace(/<details className="qa-item"/g, '<details name="objecoes" className="qa-item"')
        .replace(/(\/\/ Conteúdo convertido)/, `const FRASES_DO_CREDO = ${JSON.stringify(frases, null, 2)};\n\n$1`);
    },
  },
  "livros-liturgicos": {
    lote: 3,
    raiz: "div.app-layout",
    remover: ["svg", "div.brand"],
    renomear: { "app-content": "livros-conteudo", active: "", "text-body": "", "section-title": "", "page-title": "", "tab-pane": "" },
    componentes: [
      {
        // Menu lateral (abrirAba) → <ListaAbas vertical> com os grupos do original
        seletor: "aside.app-sidebar",
        jsx: (no, api) => {
          const abas = [];
          const visitar = (n, grupo) => (n.children || []).forEach((c) => {
            if (c.type !== "tag") return;
            if (/nav-group/.test(c.attribs.class || "")) {
              const rotulo = c.children.find((x) => x.type === "tag" && /nav-label/.test(x.attribs.class || ""));
              visitar(c, api.texto(rotulo));
            } else if (c.name === "button") {
              abas.push({ id: /'([^']+)'\)/.exec(c.attribs.onclick)[1], rotulo: api.texto(c), grupo });
            } else visitar(c, grupo);
          });
          visitar(no);
          estadoLivros.ids = abas.map((a) => a.id);
          api.importar('import { GrupoAbas, ListaAbas, PainelAba } from "@/components/editorial/Abas";');
          const i = "  ".repeat(api.nivel);
          return `<header className="ed-abertura">
${i}  <p className="ed-sobretitulo">Acervo Sagrado</p>
${i}  <h1>Livros Litúrgicos</h1>
${i}  <p className="ed-latim">Fons et Culmen — A fonte e o ápice.</p>
${i}</header>
${i}<GrupoAbas inicial="intro" ids={${JSON.stringify(estadoLivros.ids)}} className="livros">
${i}<ListaAbas vertical rotulo="Livros litúrgicos" abas={${JSON.stringify(abas)}} />`;
        },
      },
      {
        seletor: "section.tab-pane",
        jsx: async (no, api) => `<PainelAba id="${no.attribs.id}">\n${await api.filhos()}\n${"  ".repeat(api.nivel)}</PainelAba>`,
      },
      {
        // abrirModalPDF(url, título) → <LeitorDocumento>; sem endereço → cartão "em breve"
        seletor: "a.book-card",
        jsx: async (no, api) => {
          let [, url, titulo] = /abrirModalPDF\('([^']*)',\s*'([^']*)'\)/.exec(no.attribs.onclick);
          url = LIVROS_TROCAS[url] ?? url;
          const valido = url && !LIVROS_QUEBRADOS.includes(url);
          const classe = (no.attribs.class || "").trim();
          const corpo = (await api.filhos()).replace(/\s*<div className="book-action">[^<]*<\/div>/, valido
            ? "" // o componente desenha o botão
            : '\n' + "  ".repeat(api.nivel + 1) + '<p className="book-action">Em breve no acervo</p>');
          const i = "  ".repeat(api.nivel);
          if (!valido) return `<div className="${classe} is-indisponivel">\n${corpo}\n${i}</div>`;
          api.importar('import { LeitorDocumento } from "@/components/editorial/LeitorDocumento";');
          return `<LeitorDocumento className="${classe}" url="${url}" titulo="${titulo}">\n${corpo}\n${i}</LeitorDocumento>`;
        },
      },
      { seletor: "div.modal-overlay", jsx: () => "" },
    ],
    ajustar: (s) =>
      s
        .replace(/\s*<h2>Livros Litúrgicos<\/h2>\s*<span className="page-subtitle">[^<]*<\/span>/, "")
        .replace(/(<\/PainelAba>\s*<\/main>)/, "$1\n      </GrupoAbas>")
        .replace(/<main className="livros-conteudo">/, '<div className="livros-conteudo">').replace("</main>", "</div>"),
  },
  "ano-liturgico": {
    lote: 3,
    raiz: "body",
    remover: ["header.site-topbar", "footer.site-footer", "div.hero-breadcrumb"],
    indice: "nav.sticky-nav",
    // As cores de cada tempo vinham em estilos inline: são conteúdo, ficam.
    estilos: { "wheel-dot": ["background"], "tempo-header": ["background"], "tempo-cor": ["background"], "cor-swatch": ["background"] },
    renomear: { reveal: "", "reveal-delay-1": "", "reveal-delay-2": "", "reveal-delay-3": "", container: "", "section-title": "", "page-section": "secao", active: "" },
    componentes: [
      {
        // Hero: o selo do tempo atual (setLiturgicalTheme) também pinta a página com a cor do tempo
        seletor: "section.hero",
        jsx: (no, api) => {
          api.importar('import { SeloTempoLiturgico } from "@/components/liturgia/TempoLiturgico";');
          const i = "  ".repeat(api.nivel);
          return `<header className="ed-abertura ano-abertura">
${i}  <h1>O <em>Ano Litúrgico</em> da Igreja Católica</h1>
${i}  <p className="ed-lead">A Igreja santifica o tempo celebrando o Mistério Pascal de Cristo ao longo de um ciclo anual de festas, tempos e memórias. Conheça cada etapa desta jornada sagrada.</p>
${i}  <SeloTempoLiturgico alvo=".pg-ano" prefixo="Tempo atual" />
${i}  <ul className="ano-abertura__selos">
${i}    <li>6 Tempos Litúrgicos</li>
${i}    <li>Ciclos A, B e C</li>
${i}    <li>4 Semanas do Saltério</li>
${i}    <li>7 Horas Canônicas</li>
${i}  </ul>
${i}</header>`;
        },
      },
      {
        seletor: "div.ciclo-badge",
        jsx: (no, api) => {
          api.importar('import { SeloCiclo, TabelaAnoLiturgico } from "./Calendario";');
          return `<SeloCiclo ciclo="${no.attribs.id.slice(-1).toUpperCase()}" />`;
        },
      },
      {
        // buildTable() → tabela calculada no navegador
        seletor: "div.tabela-wrap",
        jsx: (no, api) => {
          api.importar('import { SeloCiclo, TabelaAnoLiturgico } from "./Calendario";');
          return "<TabelaAnoLiturgico />";
        },
      },
    ],
    ajustar: (s) =>
      s
        .replace(/(<Indice[^\n]*\/>)/, "$1\n      <div className=\"ed-corpo\">")
        .replace(/\n    <\/>\n  \);\n\}\s*$/, "\n      </div>\n    </>\n  );\n}\n")
        .replace(/(<header className="ed-abertura ano-abertura">[\s\S]*?<\/header>)\s*(<Indice[^\n]*\/>)\n(\s*)<div className="ed-corpo">/, "$2\n$3<div className=\"ed-corpo\">\n$3$1"),
  },
};
