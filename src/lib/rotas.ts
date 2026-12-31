// Mapa único de endereços do Liturgia.br.
// Usado pelos redirects (next.config.ts), pelo sitemap, pelo menu do acervo e pelo
// conversor de conteúdo (scripts/migracao). Mantenha sem imports para que o Node
// consiga carregar este arquivo diretamente.

export type Rota = {
  /** Slug da página no Blogger (/p/<slug>.html); vazio nas páginas criadas no site novo. */
  blogger: string;
  /** Endereço na nova aplicação. */
  caminho: string;
  titulo: string;
  /** true quando a página já tem rota própria (não depende do Blogger). */
  migrada: boolean;
};

export const ROTAS: Rota[] = [
  { blogger: "home", caminho: "/", titulo: "Início", migrada: true },
  { blogger: "liturgia", caminho: "/liturgia", titulo: "Liturgia Diária", migrada: true },
  { blogger: "liturgiadiaria", caminho: "/liturgia", titulo: "Liturgia Diária", migrada: true },

  // Lote 1 — editoriais
  { blogger: "sobre-nos", caminho: "/sobre-nos", titulo: "Sobre Nós", migrada: true },
  { blogger: "politica-de-privacidade", caminho: "/politica-de-privacidade", titulo: "Política de Privacidade", migrada: true },
  { blogger: "termos-e-condicoes-gerais-de-uso", caminho: "/termos-e-condicoes-gerais-de-uso", titulo: "Termos e Condições Gerais de Uso", migrada: true },
  { blogger: "dsi", caminho: "/dsi", titulo: "Doutrina Social da Igreja", migrada: true },
  { blogger: "rito-tridentino", caminho: "/rito-tridentino", titulo: "Rito Tridentino", migrada: true },
  { blogger: "santa-missa", caminho: "/santa-missa", titulo: "A Santa Missa", migrada: true },
  { blogger: "ritos-iniciais", caminho: "/ritos-iniciais", titulo: "Ritos Iniciais", migrada: true },
  { blogger: "liturgia-da-palavra", caminho: "/liturgia-da-palavra", titulo: "Liturgia da Palavra", migrada: true },
  { blogger: "liturgia-eucaristica", caminho: "/liturgia-eucaristica", titulo: "Liturgia Eucarística", migrada: true },
  { blogger: "eucaristia", caminho: "/eucaristia", titulo: "A Eucaristia", migrada: true },
  { blogger: "missal-romano", caminho: "/missal-romano", titulo: "Missal Romano", migrada: true },
  { blogger: "igreja-local", caminho: "/igreja-local", titulo: "A Igreja Local", migrada: true },
  { blogger: "ministerio-petrino", caminho: "/ministerio-petrino", titulo: "Ministério Petrino", migrada: true },
  { blogger: "conclave-escolha-do-papa", caminho: "/conclave", titulo: "O Conclave", migrada: true },
  { blogger: "papa-leao-xiv", caminho: "/papa-leao-xiv", titulo: "Papa Leão XIV", migrada: true },
  { blogger: "objetos-liturgicos", caminho: "/objetos-liturgicos", titulo: "Objetos Litúrgicos", migrada: true },
  { blogger: "vestes", caminho: "/vestes", titulo: "Vestes Litúrgicas", migrada: true },

  // Ainda servidas pela rota genérica (src/app/[...slug]) até serem convertidas
  { blogger: "prefacio", caminho: "/prefacio", titulo: "Prefácios", migrada: true },
  { blogger: "oracao-eucaristica", caminho: "/oracao-eucaristica", titulo: "Orações Eucarísticas", migrada: true },
  { blogger: "oracao-eucaristica-i", caminho: "/oracao-eucaristica-i", titulo: "Oração Eucarística I", migrada: true },
  { blogger: "oracao-eucaristica-ii", caminho: "/oracao-eucaristica-ii", titulo: "Oração Eucarística II", migrada: true },
  { blogger: "oracao-eucaristica-iii", caminho: "/oracao-eucaristica-iii", titulo: "Oração Eucarística III", migrada: true },
  { blogger: "oracao-eucaristica-iv", caminho: "/oracao-eucaristica-iv", titulo: "Oração Eucarística IV", migrada: true },
  { blogger: "oracao-eucaristica-v", caminho: "/oracao-eucaristica-v", titulo: "Oração Eucarística V", migrada: true },
  { blogger: "oracao-eucaristica-div-i", caminho: "/oracao-eucaristica-div-i", titulo: "Oração Eucarística para Diversas Circunstâncias I", migrada: true },
  { blogger: "oracao-eucaristica-div-ii", caminho: "/oracao-eucaristica-div-ii", titulo: "Oração Eucarística para Diversas Circunstâncias II", migrada: true },
  { blogger: "oracao-eucaristica-div-iii", caminho: "/oracao-eucaristica-div-iii", titulo: "Oração Eucarística para Diversas Circunstâncias III", migrada: true },
  { blogger: "oracao-eucaristica-div-iv", caminho: "/oracao-eucaristica-div-iv", titulo: "Oração Eucarística para Diversas Circunstâncias IV", migrada: true },
  { blogger: "oracao-eucaristica-rec-i", caminho: "/oracao-eucaristica-rec-i", titulo: "Oração Eucarística sobre a Reconciliação I", migrada: true },
  { blogger: "oracao-eucaristica-rec-ii", caminho: "/oracao-eucaristica-rec-ii", titulo: "Oração Eucarística sobre a Reconciliação II", migrada: true },
  { blogger: "oracao-eucaristica-criancas", caminho: "/oracao-eucaristica-criancas", titulo: "Orações Eucarísticas para Missas com Crianças", migrada: true },
  { blogger: "ano-liturgico", caminho: "/ano-liturgico", titulo: "O Ano Litúrgico", migrada: true },
  { blogger: "simbolos-liturgicos", caminho: "/simbolos-liturgicos", titulo: "Símbolos Litúrgicos", migrada: true },
  { blogger: "posicoes-liturgicas", caminho: "/posicoes-liturgicas", titulo: "Posições e Gestos", migrada: true },
  { blogger: "apologetica", caminho: "/apologetica", titulo: "Apologética Católica", migrada: true },
  { blogger: "sacramentos", caminho: "/sacramentos", titulo: "Os Sacramentos", migrada: true },
  { blogger: "latim", caminho: "/latim", titulo: "Latim Litúrgico", migrada: true },
  { blogger: "igreja-catolica", caminho: "/igreja-catolica", titulo: "A Igreja Católica", migrada: true },
  { blogger: "livros-liturgicos", caminho: "/livros-liturgicos", titulo: "Livros Litúrgicos", migrada: true },
  { blogger: "episcopado", caminho: "/episcopado", titulo: "O Episcopado", migrada: true },
  { blogger: "lectio-divina", caminho: "/lectio-divina", titulo: "Lectio Divina", migrada: true },
  { blogger: "confissao", caminho: "/confissao", titulo: "Guia de Confissão", migrada: true },
  { blogger: "oracoes_11", caminho: "/oracoes", titulo: "Orações", migrada: true },
  { blogger: "rosario", caminho: "/rosario", titulo: "Santo Rosário", migrada: true },
  { blogger: "viasacra", caminho: "/via-sacra", titulo: "Via-Sacra", migrada: true },
  { blogger: "liturgia-das-horas", caminho: "/liturgia-das-horas", titulo: "Liturgia das Horas", migrada: true },
  { blogger: "biblia", caminho: "/biblia", titulo: "Bíblia", migrada: true },
  { blogger: "intencoes-da-missa", caminho: "/intencoes-da-missa", titulo: "Intenções da Missa", migrada: true },
  { blogger: "musica-sacra_01557338060", caminho: "/musica-sacra", titulo: "Música Sacra", migrada: true },
  { blogger: "santo-do-dia", caminho: "/santo-do-dia", titulo: "Santo do Dia", migrada: true },
  { blogger: "vela-virtual", caminho: "/vela-virtual", titulo: "Vela Virtual", migrada: true },
  { blogger: "musicas-para-missa", caminho: "/musicas-para-missa", titulo: "Músicas para Missa", migrada: true },
  { blogger: "chat", caminho: "/comunidade", titulo: "Comunidade", migrada: true },
  // Páginas novas, sem equivalente no Blogger.
  { blogger: "", caminho: "/plano-de-leitura", titulo: "Plano de Leitura da Bíblia", migrada: true },
  { blogger: "", caminho: "/apoie", titulo: "Apoie o Liturgia.br", migrada: true },
  { blogger: "", caminho: "/lembretes", titulo: "Lembretes de Oração", migrada: true },
  { blogger: "", caminho: "/novenas", titulo: "Novenas", migrada: true },
  { blogger: "", caminho: "/liturgia-das-horas/ordinario", titulo: "Ordinário da Liturgia das Horas", migrada: true },
  { blogger: "", caminho: "/publicacoes", titulo: "Publicações", migrada: true },
  { blogger: "", caminho: "/coroa-do-advento", titulo: "Coroa do Advento", migrada: true },
  { blogger: "", caminho: "/indulgencias", titulo: "Guia das Indulgências", migrada: true },
  // Uma por novena (mesmos ids de src/lib/novenas.ts).
  { blogger: "", caminho: "/novenas/sao-jose", titulo: "Novena a São José", migrada: true },
  { blogger: "", caminho: "/novenas/divina-misericordia", titulo: "Novena da Divina Misericórdia", migrada: true },
  { blogger: "", caminho: "/novenas/espirito-santo", titulo: "Novena ao Espírito Santo", migrada: true },
  { blogger: "", caminho: "/novenas/santo-antonio", titulo: "Novena a Santo Antônio", migrada: true },
  { blogger: "", caminho: "/novenas/sagrado-coracao", titulo: "Novena ao Sagrado Coração de Jesus", migrada: true },
  { blogger: "", caminho: "/novenas/nossa-senhora-aparecida", titulo: "Novena a Nossa Senhora Aparecida", migrada: true },
  { blogger: "", caminho: "/novenas/imaculada-conceicao", titulo: "Novena da Imaculada Conceição", migrada: true },
  { blogger: "", caminho: "/novenas/natal", titulo: "Novena de Natal", migrada: true },
];

const PORTAL = /^https?:\/\/liturgia-br\.blogspot\.com/i;

/** Converte um link do Blogger (absoluto ou relativo) no endereço novo. Retorna null se não for interno. */
export function caminhoDoLink(href: string): string | null {
  const relativo = href.replace(PORTAL, "");
  if (relativo === href && /^[a-z]+:/i.test(href)) return null; // externo
  if (relativo === "" || relativo === "/") return "/";
  const pagina = relativo.match(/^\/p\/([^/?#]+?)(?:\.html)?(#.*)?$/);
  if (pagina) {
    const rota = ROTAS.find((r) => r.blogger === decodeURIComponent(pagina[1]));
    return (rota ? rota.caminho : `/${pagina[1]}`) + (pagina[2] ?? "");
  }
  return relativo.startsWith("/") || relativo.startsWith("#") ? relativo : null;
}

/** Endereços servidos pela aplicação (sem duplicatas). */
export function caminhosPublicos(): string[] {
  return Array.from(new Set(ROTAS.map((r) => r.caminho)));
}
