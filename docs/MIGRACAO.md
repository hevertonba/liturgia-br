# Migração Blogger → Next.js — diagnóstico e inventário

Levantamento feito em 14/12/2026 a partir do repositório (`main` @ 1c2bd07) e do feed
`https://liturgia-br.blogspot.com/feeds/pages/default` (56 páginas publicadas).

## 1. Estado do projeto

| Item | Situação |
|---|---|
| Stack | Next.js 16.5.1 (App Router, `cacheComponents`), React 19.3, Tailwind 4.3, TypeScript |
| Build local | `next build` passa (68 rotas geradas) |
| Deploy | `liturgia-br.vercel.app` responde **404 `DEPLOYMENT_NOT_FOUND`** em todas as rotas, inclusive `/` |
| `/` (início) | Client component que injeta um template HTML via `innerHTML` e carrega `public/liturgia-home.js` (516 linhas, funções globais chamadas por `onclick="..."`) |
| `/liturgia` | **Convertida em 24/12/2026**: `src/app/(conteudo)/liturgia/` (React, sem HTML injetado nem Firebase no navegador; regras em `src/lib/liturgia-diaria.ts`). Antes: client component que baixa `public/liturgia-conteudo.html`, injeta via `innerHTML` e carrega Firebase 8 + YouTube + `public/liturgia.js` (1.784 linhas) |
| `/[...slug]` | Rota genérica: baixa o feed **inteiro** do Blogger (2,4 MB, `no-store`) a cada requisição, sanitiza e injeta com `dangerouslySetInnerHTML`. Scripts e `onclick` são removidos → páginas interativas quebram |
| `/p/[...slug]` | Redireciona `/p/x.html` → `/x` (só tem efeito se um domínio próprio apontar para a Vercel) |
| `sitemap.ts` | Gera URLs a partir de `FRIENDLY_SLUGS`, inclui páginas obsoletas (`home`, `chat`, `liturgiadiaria`) e `/papas`, que não existe |
| Fontes | `globals.css` usa `Cormorant Garamond` e `Outfit`, mas **nenhuma das duas é carregada**; o layout carrega Geist, que não é usada. Hoje o site cai em Georgia/system-ui |
| Ícones | Font Awesome 6.4 via CDN no `<head>` do layout |

### Defeitos encontrados na implementação atual
1. **Feed paginado**: o Blogger devolve no máximo ~52 entradas por chamada; `getBloggerPages()` não pagina e perde
   `ano-liturgico`, `posicoes-liturgicas`, `simbolos-liturgicos` e `liturgia`. `/ano-liturgico` está no menu, no rodapé e no sitemap e dá 404.
2. Cada visita a uma página genérica baixa 2,4 MB do Blogger no servidor — custo, latência e dependência total do Blogger.
3. Menu e sitemap apontam para `/papas` (não existe no Blogger).
4. Identidade tipográfica não aplicada (fontes não carregadas).
5. Configuração do Firebase (`decide-brasil`) está em `public/liturgia.js`. A chave web do Firebase não é segredo em si, mas a
   segurança depende inteiramente das *Database Rules* — ver §4.

## 2. Inventário completo das páginas do Blogger (56)

Legenda de complexidade: **E** = editorial estático · **E+** = editorial com interações simples (abas, acordeões, filtros) ·
**I** = interativo com estado local/dados públicos · **X** = depende de backend externo com escrita · **—** = já migrada/obsoleta.

| Slug Blogger (`/p/…html`) | Título | Rota nova proposta | Tipo | Recursos / observações |
|---|---|---|---|---|
| home | Início | `/` | — | Já migrada (preservar) |
| liturgia | Liturgia Diária | `/liturgia` | — | Já migrada (preservar) |
| liturgiadiaria | Liturgia Diária (versão jan/2026) | → redirect `/liturgia` | — | Versão antiga, sem JS |
| santo-do-dia | Santo do Dia | `/santo-do-dia` | X | Google Apps Script (`script.google.com/macros/.../exec`) + links Vatican News |
| vela-virtual | Vela Virtual | `/vela-virtual` | X | Firebase RTDB `velas_v4_final` (leitura pública, `push`/`remove` do cliente), formulário |
| musicas-para-missa | Músicas para Missa | `/musicas-para-missa` | X | Firebase 10 compat + **Auth e painel admin no cliente**, YouTube nocookie, formulário, localStorage |
| chat | Comunidade | `/comunidade` (avaliar) | X | Firebase `lbr_canais_v5`, `lbr_perfis_v5`, `lbr_denuncias_v5`; moderação feita no cliente (34 `remove()`), canvas, áudio |
| musica-sacra_01557338060 | Música Sacra | `/musica-sacra` | I | 18k de texto, iframe quickstave.app, script jsDelivr |
| biblia | Bíblia | `/biblia` | I | Carrega `hevertonba.github.io/biblia-scraper/bibliaAveMaria.json`, localStorage |
| liturgia-das-horas | Liturgia das Horas | `/liturgia-das-horas` | I | Texto do Ofício por `/api/liturgia-das-horas` (cache de 6 h) |
| rosario | Santo Rosário | `/rosario` | I | 13k de texto, contador/estado em localStorage |
| viasacra | Via-Sacra | `/via-sacra` | I | 14 estações, localStorage, imagens *hotlinkadas* de porciunculaniteroi.com.br |
| intencoes-da-missa | Intenções da Missa | `/intencoes-da-missa` | I | Gerador local, localStorage, imagens de flaticon/wikimedia |
| ano-liturgico | O Ano Litúrgico | `/ano-liturgico` | E+ | 17k de texto, calendário/tabs (fora do feed atual) |
| simbolos-liturgicos | Símbolos Litúrgicos | `/simbolos-liturgicos` | E+ | Conteúdo montado por JS (fora do feed atual) |
| posicoes-liturgicas | Posições e Gestos | `/posicoes-liturgicas` | E+ | (fora do feed atual) |
| apologetica | Apologética Católica | `/apologetica` | E+ | 39k de texto, abas/acordeões |
| sacramentos | Os Sacramentos | `/sacramentos` | E+ | abas |
| latim | Latim Litúrgico | `/latim` | E+ | abas, 2 imagens |
| igreja-catolica | A Igreja Católica | `/igreja-catolica` | E+ | abas, 2 imagens |
| livros-liturgicos | Livros Litúrgicos | `/livros-liturgicos` | E+ | abas, 2 imagens |
| episcopado | O Episcopado | `/episcopado` | E+ | interações, imagens de terceiros (tcdn, cloudfront, thumbnails Google) |
| lectio-divina | Lectio Divina | `/lectio-divina` | E+ | passos interativos |
| confissao | Guia de Confissão | `/confissao` | E+ | exame de consciência interativo |
| oracoes_11 | Orações | `/oracoes` | E | 16k de texto |
| dsi | Doutrina Social da Igreja | `/dsi` | E | |
| rito-tridentino | Rito Tridentino | `/rito-tridentino` | E | |
| igreja-local | A Igreja Local | `/igreja-local` | E | |
| ministerio-petrino | Ministério Petrino | `/ministerio-petrino` | E | |
| conclave-escolha-do-papa | O Conclave | `/conclave` | E | |
| papa-leao-xiv | Papa Leão XIV | `/papa-leao-xiv` | E | |
| santa-missa | A Santa Missa | `/santa-missa` | E | |
| ritos-iniciais | Ritos Iniciais | `/santa-missa/ritos-iniciais` | E | 16k de texto |
| liturgia-da-palavra | Liturgia da Palavra | `/santa-missa/liturgia-da-palavra` | E | |
| liturgia-eucaristica | Liturgia Eucarística | `/santa-missa/liturgia-eucaristica` | E | |
| eucaristia | A Eucaristia | `/eucaristia` | E | |
| missal-romano | Missal Romano | `/missal-romano` | E | |
| objetos-liturgicos | Objetos Litúrgicos | `/objetos-liturgicos` | E | 18 imagens |
| vestes | Vestes Litúrgicas | `/vestes` | E | 11 imagens |
| prefacio | Prefácios | `/prefacios` | E | |
| oracao-eucaristica | Orações Eucarísticas (índice) | `/oracoes-eucaristicas` | E | |
| oracao-eucaristica-i … v (5) | Orações Eucarísticas I–V | `/oracoes-eucaristicas/[id]` | E | HTML colado do Word/Docs com lixo (iframes de anúncios do Google em II e V) |
| oracao-eucaristica-div-i … iv (4) | Diversas Circunstâncias I–IV | `/oracoes-eucaristicas/[id]` | E | mesmo modelo de dados |
| oracao-eucaristica-rec-i, ii (2) | Reconciliação I–II | `/oracoes-eucaristicas/[id]` | E | |
| oracao-eucaristica-criancas | Para Crianças | `/oracoes-eucaristicas/criancas` | E | |
| sobre-nos | Sobre Nós | `/sobre-nos` | E | |
| politica-de-privacidade | Política de Privacidade | `/politica-de-privacidade` | E | revisar (Firebase, YouTube, analytics) |
| termos-e-condicoes-gerais-de-uso | Termos de Uso | `/termos-e-condicoes-gerais-de-uso` | E | |

Totais: 2 já migradas · 1 obsoleta · 4 com backend externo (X) · 6 interativas (I) · 10 editoriais com interação (E+) · 33 editoriais (E).

## 3. Estratégia de conversão

- **Fonte única versionada**: um script (`scripts/blogger-export.mjs`) baixa o feed *paginado* uma única vez e salva o HTML bruto
  de cada página em `content/blogger-raw/` (referência, fora do bundle). A aplicação **não** consulta mais o Blogger em tempo de execução.
- **Páginas E / E+**: conversão manual para TSX (server components), com o CSS de cada página reescrito em um
  `page.module.css` ou em utilitários Tailwind sobre os tokens de `globals.css`. Abas/acordeões viram pequenos client components
  compartilhados (`<Tabs>`, `<Accordion>`) ou `<details>` nativo.
- **Orações Eucarísticas (12 páginas)**: o HTML do Blogger vem de Word/Docs com `span` e estilos inline. Extrair o texto para
  dados estruturados (`content/oracoes-eucaristicas/*.ts`: rubricas, partes do sacerdote, respostas do povo) e renderizar
  com um único componente de layout litúrgico — mesmo conteúdo, marcação limpa.
- **Páginas I**: client components com `useState`/`useEffect`; dados públicos (JSON do GitHub Pages) buscados com cache no servidor
  quando possível; imagens de terceiros copiadas para `public/` (verificando licença) ou substituídas.
- **Páginas X**: reimplementar o acesso ao backend em Route Handlers / Server Actions, para que regras de escrita, limites e
  moderação fiquem no servidor (ver §4).
- **Casca comum**: extrair cabeçalho, menu do acervo e rodapé da página inicial para um layout compartilhado de páginas internas,
  sem alterar `/` nem `/liturgia`.
- Ao final, remover `src/app/[...slug]`, `src/lib/blogger.ts`, `blogger-page.css` e a dependência `sanitize-html`.

## 4. Segurança e integrações externas

| Integração | Uso | Risco / decisão necessária |
|---|---|---|
| Firebase RTDB `decide-brasil` | Liturgia, Vela Virtual, Músicas, Comunidade | Leitura pública confirmada (`velas_v4_final`). Precisamos ver as *Database Rules*: se a escrita é pública, qualquer um pode apagar velas/mensagens. Projeto compartilhado com outro app ("decide-brasil")? |
| Firebase Auth (Músicas para Missa) | painel admin no navegador | Aceitável **se** as regras exigem `auth.uid` de admin; caso contrário, migrar o admin para rota protegida no servidor |
| Comunidade (`chat`) | chat com perfis e denúncias | Moderação no cliente; maior risco do site. Sugestão: decidir se continua existindo antes de migrar |
| Google Apps Script (Santo do Dia) | API própria | Manter, chamando do servidor com cache diário |
| GitHub Pages (`hevertonba/liturgia-api`, `biblia-scraper`) | dados públicos | Manter; Bíblia pode ser servida a partir de JSON local/estático |
| `liturgia.up.railway.app` | API da liturgia | Já usada por `/liturgia`; manter |
| YouTube / quickstave.app | embeds | Manter com `youtube-nocookie` e `title` nos iframes |

## 5. SEO e endereços

- O Next só pode redirecionar `/p/x.html` se o domínio público apontar para a Vercel. As URLs `liturgia-br.blogspot.com/p/…` continuam
  sob controle do Blogger: para transferir autoridade é preciso (a) um domínio próprio, ou (b) redirecionamentos no tema do Blogger
  (`<link rel=canonical>` + meta refresh/JS para a nova URL).
- `metadataBase` e o sitemap usam `liturgia-br.vercel.app`; definir o domínio final antes de publicar os canonicals.
- Metadados (title, description, Open Graph) passam a ser escritos por página, não extraídos do HTML.

## 6. Ordem de trabalho proposta

0. Fundação: exportação versionada do Blogger, fontes da identidade, layout compartilhado das páginas internas,
   redirects/sitemap corrigidos, componentes `<Tabs>`/`<Accordion>`.
1. Lote editorial (E): institucionais, Santa Missa e subpáginas, Eucaristia, Missal, Igreja/Governo da Igreja, Objetos, Vestes, DSI, Rito Tridentino.
2. Orações Eucarísticas e Prefácios (modelo de dados + componente).
3. Lote E+: Ano Litúrgico, Sacramentos, Apologética, Latim, Livros, Símbolos, Posições, Episcopado, Lectio Divina, Confissão.
4. Lote I: Orações, Rosário, Via-Sacra, Liturgia das Horas, Bíblia, Intenções, Música Sacra.
5. Lote X: Santo do Dia, Vela Virtual, Músicas para Missa, Comunidade.
6. Remoção da rota genérica, revisão de links internos, sitemap/robots, testes em desktop/mobile e build final.

## 7. Andamento

### Fundação (concluída)

- `scripts/blogger-export.mjs` exporta o feed paginado para `content/blogger-raw/` (56 páginas + `index.json`).
  É só referência: o site publicado não consulta esse material.
- `src/lib/rotas.ts` é a fonte única de rotas: endereço no Blogger, rota nova, título e situação (`migrada`).
  A partir dele saem os redirecionamentos (`src/lib/redirecionamentos.ts`, usados em `next.config.ts`), o sitemap e a
  lista de páginas que ainda passam pela rota transitória `[...slug]`.
- Rotas definitivas: slugs curtos e sem hierarquia (`/conclave`, `/via-sacra`, `/oracoes`, `/prefacio`, `/chat`...),
  em vez das rotas aninhadas propostas na seção 3.
- Fontes Cormorant Garamond e Outfit carregadas por `next/font`. Tema escuro e tamanho de letra aplicados antes da
  pintura (script inline no `layout.tsx`) e preservados entre páginas.
- Grupo `src/app/(conteudo)` com cabeçalho, rodapé e estilos editoriais compartilhados (`editorial.css`).
  Componentes: `SiteHeader`, `SiteFooter`, `LinkInterno`, `PaginaEditorial`, `Indice`.
- `LinkInterno` usa `<a>` comum para `/` e `/liturgia`, que injetam scripts globais. Assim a navegação até elas faz
  carga completa e não reexecuta `liturgia-home.js` (erro "Identifier '$' has already been declared").
- Conversor `scripts/migracao/html-para-tsx.mjs` + configuração por página em `scripts/migracao/paginas.mjs`.
  Toda correção manual fica numa função `ajustar` da página, para que uma nova conversão não a desfaça.

### Lote 1 (concluído)

Páginas estáticas, cada uma com rota, metadados, canonical e CSS próprios: `/sobre-nos`, `/politica-de-privacidade`,
`/termos-e-condicoes-gerais-de-uso`, `/dsi`, `/rito-tridentino`, `/santa-missa`, `/eucaristia`, `/missal-romano`,
`/igreja-local`, `/ministerio-petrino`, `/conclave`, `/papa-leao-xiv`, `/objetos-liturgicos`, `/vestes`.

Verificado: build de produção, lint, layout em 1280 px e 375 px sem rolagem horizontal, um `h1` por página, temas
claro e escuro, índice lateral com destaque da seção visível, busca e menu do acervo, redirecionamentos
(`/p/vestes.html` → `/vestes`, `/viasacra` → `/via-sacra`, `/home` → `/`).

Ajustes feitos durante a verificação:

- No celular o cabeçalho deixou de ser fixo (ocupava ~140 px e cobria os títulos das âncoras) e o índice começa recolhido.
- Rito Tridentino: as duas imagens do Wikimedia já davam erro 400 no Blogger. Foram trocadas por arquivos existentes
  do Commons, com crédito na legenda (JoeJ10, CC BY-SA 4.0; Robert Campin, domínio público).
- Objetos Litúrgicos: a foto da cruz processional (fabricadehostias.com.br) recusa uso externo (403). Foi trocada por
  uma peça do Metropolitan Museum em domínio público (CC0).

Ritos Iniciais, Liturgia da Palavra e Liturgia Eucarística passaram para o lote 2 (texto do Ordinário vindo de OCR).

### Lote 2 (concluído)

Textos litúrgicos: `/ritos-iniciais`, `/liturgia-da-palavra`, `/liturgia-eucaristica`, `/oracao-eucaristica` (índice),
as 12 Orações Eucarísticas (`/oracao-eucaristica-i` a `-v`, `-rec-i`, `-rec-ii`, `-div-i` a `-div-iv`, `-criancas`)
e `/prefacio`.

- No Blogger, a função de cada trecho só aparecia pela cor (vermelho = rubrica/sigla, negrito = assembleia, azul =
  referência). Agora o texto é dado estruturado (`src/lib/texto-liturgico.ts`): título, rubrica (com o número do
  parágrafo do Missal), fala (com sigla CP/CC/1C…/AS/T/℣/℟ e marca da assembleia), palavras da consagração, nota.
- `scripts/migracao/liturgico.mjs` lê as cores do HTML original e gera `src/app/(conteudo)/<rota>/texto.ts`. As
  correções ficam no script: erros de OCR do Ordinário (`gue`→que, `peguei`→pequei, `®` solto, número 4 trocado
  com ℟ nas invocações, `g.`→9.), linhas partidas reunidas, “PRA REMISSÃO” na OE I.
- Apresentação única em `src/components/liturgia/` (`PaginaLiturgica`, `TextoLiturgico`, `liturgico.css`): rubricas
  em vermelho, coluna de siglas com legenda, assembleia em negrito, versos com recuo, consagração destacada, navegação
  anterior/seguinte e índice lateral (Ritos Iniciais e Missas com Crianças).
- Catálogo das orações em `src/lib/oracoes-eucaristicas.ts`, na ordem de páginas do Missal (usado no índice e na navegação).
- Conferência automática: todas as palavras do original estão nos dados gerados, exceto cabeçalhos de origem e
  as palavras corrigidas.
- Textos novos, que não existiam no Blogger: a introdução do índice das Orações Eucarísticas e da página de
  Prefácios, e a nota sobre o uso das orações para Missas com Crianças no cabeçalho da página.
- Prefácios: a página original era só um catálogo com links `#` (sem textos). Foi mantida como catálogo, sem links,
  com aviso de que os textos ainda não estão publicados.

### Lote 3 (concluído)

Onze páginas com abas, acordeões e scripts próprios. Cada script do Blogger foi reescrito como componente React;
nenhum HTML é injetado e nenhum script antigo é executado.

| Página | Script original | Agora |
| --- | --- | --- |
| `/sacramentos`, `/igreja-catolica`, `/latim` | `mudarAba()` | `Abas.tsx` (WAI-ARIA, setas do teclado, aba no `#hash`) |
| `/latim` (glossário) | `filtrarGlossario()`, `filtrarCategoria()` | `Glossario.tsx`: busca sem acentos + categorias |
| `/lectio-divina` | `proximoPasso()` | `Passos.tsx`: guia com barra de etapas |
| `/episcopado` | `carregarInsignia()` + objeto `insignias` | abas renderizadas no servidor (`insignias.tsx`, gerado) |
| `/posicoes-liturgicas` | `definirCorLiturgica()` (tempo "adivinhado" pelo mês) | `SeloTempoLiturgico` + `src/lib/calendario-liturgico.ts` |
| `/apologetica` | `toggleAcc()`, `toggleQA()`, Credo "digitado" | `<details name>` nativo; `TextoDigitado.tsx`; índice lateral |
| `/livros-liturgicos` | `abrirAba()`, `abrirModalPDF()` | abas verticais com grupos; `LeitorDocumento.tsx` (`<dialog>`) |
| `/confissao` | assistente de 4 passos, `limparTudo()` | `GuiaConfissao.tsx`; dados só na memória da aba |
| `/simbolos-liturgicos` | grade, filtros e janela montados com `innerHTML` | `CatalogoSimbolos.tsx` + dados em `simbolos.ts` |
| `/ano-liturgico` | tema, ciclos e tabela calculados no navegador | `Calendario.tsx` + `calendario-liturgico.ts` |

- **Calendário litúrgico** (`src/lib/calendario-liturgico.ts`): Páscoa (Meeus), Advento, Epifania e Ascensão no
  domingo (Brasil), Batismo do Senhor, ciclos A/B/C e I/II, cor do dia. Conferido para 2025–2027. Corrige dois
  erros do original: Posições escolhia o tempo só pelo mês (fevereiro sempre Quaresma); o Ano Litúrgico punha o
  Batismo do Senhor no domingo após 6 de janeiro, que no Brasil é errado quando a Epifania cai em 7 ou 8.
- **Símbolos**: o texto do Blogger foi digitado sem acentos ("Simbolos Liturgicos", "a Cruz e o simbolo"). Os
  acentos foram restaurados por `scripts/migracao/acentos.mjs`, que usa o vocabulário das outras 55 páginas. Os
  288 casos ambíguos (e/é, esta/está, nos/nós, vos/vós, tem/têm) foram decididos um a um, em
  `scripts/migracao/simbolos-ambiguos.json`. **Vale uma revisão humana do texto.** O cabeçalho original anunciava
  "30 símbolos", mas há 26: agora o número é contado.
- **Confissão**: o que se marca fica só no estado do componente; nada vai para `localStorage` nem para a rede. A
  página avisa isso ao leitor. "Destruir roteiro" zera tudo, como no original.
- **Imagens trocadas**: duas fotos do Unsplash no Latim (404) viraram imagens de domínio público do Commons
  (Graduale Aboense; notação gregoriana). No caso de duas imagens do Blogger em Símbolos (INRI, Chi-Rho), que
  davam 404, ficou o glifo.
- **Documentos (Livros Litúrgicos)**: dos 21 cartões, só 4 tinham endereço. A IGMR só responde por `http`, então
  abre em nova aba (não pode ser embutida numa página `https`). O Ritual do Matrimônio (`paroquiadebarcelos.org`)
  dá 404 e virou "Em breve no acervo", como os outros sem documento.
- **Sem título principal no original**: a Apologética não tinha `<h1>`, e os Livros Litúrgicos usavam "Liturgia.br"
  como `<h1>`. As duas ganharam títulos tirados do `<title>` da própria página.
- Verificado: as 11 rotas a 375 px (sem rolagem horizontal, um `<h1>` cada), interações no navegador (abas por
  clique, teclado e `#hash`; glossário; guia da Lectio; leitor de PDF com Esc; assistente da Confissão até
  "destruir"; ficha dos Símbolos com setas), tema escuro, `eslint`, `tsc` e `next build` (todas estáticas).

### Lote 4 (concluído)

Sete páginas interativas. Cada script do Blogger virou componente React; nada é injetado com `innerHTML`, e os
serviços externos são consultados direto pelo navegador, só onde já eram no original.

| Página | Script original | Agora |
| --- | --- | --- |
| `/oracoes` | filtro com `innerHTML`, menu lateral, latim recolhido | dados em `oracoes.ts` (gerado por `scripts/migracao/oracoes.mjs`); `ListaOracoes.tsx` com busca sem acentos |
| `/rosario` | mistérios do dia, abas, guia de contas, tema próprio | `Rosario.tsx` (contexto do dia, abas WAI-ARIA, guia com 10 contas); dados e roteiro em `dados.ts`/`roteiro.ts` |
| `/via-sacra` | carrossel de 16 etapas, cronômetro, Stabat Mater | `ViaSacra.tsx`: etapa no `#hash`, setas e gesto, cronômetro, `<dialog>` do índice e do Stabat |
| `/intencoes-da-missa` | formulário que montava a folha com `innerHTML` | `Intencoes.tsx`: timbre e nomes no `localStorage`, prévia A4 e impressão por CSS |
| `/liturgia-das-horas` | `fetch` + `replace()` + `innerHTML` | `OracaoDasHoras.tsx`: Hora escolhida pelo relógio a cada minuto, texto formatado em elementos React |
| `/biblia` | ~60 funções, HTML montado em texto | `Biblia.tsx`: busca por referência e palavra, favoritos, leitura em voz alta, ajustes, `?livro=&capitulo=&versiculo=` |
| `/musica-sacra` | painéis por `[hidden]`, Web Audio, abcjs por CDN, SVG com `createElementNS` | `MusicaSacra.tsx`: painéis no `#hash`, afinador, vocalizes, pauta clicável; `abcjs` do npm, carregado só no laboratório |

- **Liturgia das Horas — fonte fora do ar.** A página lê `hevertonba.github.io/liturgia-api/liturgia_hoje.json`, que
  responde 404 (já quebrado no Blogger). No repositório `liturgia-api`, o `scraper.js` gera esse arquivo, mas o
  workflow só faz `git add` de `liturgia_cnbb.json` e `vaticano_dados.json`, e a última execução falhou. A página
  mostra "O texto de hoje ainda não está disponível" até o arquivo voltar a ser publicado; aceita tanto
  `hora_media` quanto `terca`/`sexta`/`nona`.
- **Bíblia — direitos do texto.** O texto (tradução Ave Maria) continua vindo do JSON publicado em
  `hevertonba.github.io/biblia-scraper`, baixado pelo navegador (6,6 MB, uma vez). Não foi copiado para este
  repositório nem gerado como páginas estáticas: a tradução tem direitos reservados e isso precisa de autorização.
  As abreviações (Jo, 1Cor, Eclo...) foram refeitas; as do original usavam algarismos que não casavam com os nomes
  ("I Samuel") do arquivo. "Jo" agora é João; Jó exige o acento.
- **Intenções da Missa — segurança.** O original inseria os nomes digitados com `innerHTML` (um nome como
  `<img onerror=...>` executava código). Agora todo texto é texto. Endereços de brasão só aceitam `http(s)`. O
  brasão padrão (Flaticon, sem licença clara) foi trocado pelo brasão da Santa Sé do Wikimedia Commons.
- **Música Sacra.** O transcritor QuickStave (iframe de terceiro) só é carregado quando o leitor clica; o link em
  nova aba continua. O áudio do microfone é processado só no navegador, como antes. A pauta clicável ganhou uso
  pelo teclado (↑/↓ e Enter). A extensão vocal mostra nomes das notas (o original mostrava números MIDI).
- **Rosário.** A barra própria (A−/A+/tema) foi retirada: o cabeçalho do site já tem essas funções.
- **Orações.** As seções seguem as categorias do menu lateral do original (8 seções, 30 orações e 6 jaculatórias).
- **Via-Sacra.** As 15 imagens vêm de `porciunculaniteroi` (terceiro): funcionam, mas valem a mesma ressalva das
  outras imagens externas. Se uma falhar, aparece uma cruz no lugar.
- Verificado: as 7 rotas a 375 px (sem rolagem horizontal, um `<h1>` cada), busca e atalhos da Bíblia, endereço
  `?livro=Jo&capitulo=3&versiculo=16`, favoritos e última leitura gravados no navegador; guia do Rosário até as dez
  contas; Via-Sacra por teclado e `#hash`; Intenções com nomes salvos após recarregar; laboratório de partitura
  desenhando, tocando e parando; `eslint`, `tsc` e `next build` (todas estáticas).

### Lote 5 (três de quatro páginas)

O navegador não carrega mais o SDK do Firebase nessas páginas: o servidor do site fala com o banco pela API REST
(`src/lib/firebase-rest.ts`, só no servidor). O endereço do banco pode ser trocado por `FIREBASE_DATABASE_URL`; com
`FIREBASE_DATABASE_AUTH` (segredo ou token, só no servidor), as regras do Firebase podem passar a negar escrita pública.

- **Santo do Dia** (`/santo-do-dia`): a ponte em Google Apps Script (iframe) foi trocada por uma rota do site
  (`/api/santo-do-dia/MM-DD`) que lê a página oficial do Vatican News, extrai nome, resumo, imagem (750 px) e link, e
  guarda em cache por um dia. Seletor de data, dia anterior/seguinte, `?data=AAAA-MM-DD`, crédito à fonte.
- **Vela Virtual** (`/vela-virtual`): mesmo nó do banco (`velas_v4_final`), então as velas antigas continuam.
  `GET /api/velas` (últimas 100) e `POST /api/velas` com validação: campos obrigatórios, limites do original
  (60/60/2/500), UF da lista, sem links, sem caracteres de controle, só da própria origem, campo-armadilha para robôs.
  Atualiza a cada 30 s com a aba visível (o original ouvia o banco em tempo real). Chama animada, busca, janela de
  detalhes, formulário em `<dialog>`, aviso "Sua prece foi elevada ao altar.", selo do tempo litúrgico.
  Não foi gravada nenhuma vela de teste no banco de produção: só os caminhos de rejeição foram testados.
- **Músicas para Missa** (`/musicas-para-missa`): catálogo e agenda lidos no servidor (`src/lib/musicas.ts`, cache de
  1 minuto), só músicas publicadas e só campos públicos (sem ids nem e-mails de quem editou). Mantidos: abertura com a
  celebração de hoje, atalhos (partes fixas, tempos, solenidades), agenda com calendário navegável por teclado, cantos
  e Liturgia da Palavra de cada dia (mesma API pública, `liturgia.up.railway.app`), próximas celebrações, busca sem
  acento e por voz, filtros, grade/lista, vistos recentemente, favoritos e repertório no aparelho, cópia e impressão do
  repertório (com ou sem letras), janela da música com letra/cifra/cifra melódica, transposição, tamanho do texto,
  vídeo do YouTube só ao clicar (nocookie), links `?musica=` e `?data=`. A cor de destaque segue a cor litúrgica do dia.
  **Não migrado: o painel administrativo** (login Firebase Auth, cadastro de músicas e agendas, backup). Ele continua
  funcionando na página do Blogger, que grava no mesmo banco; as mudanças aparecem aqui em até 1 minuto.
- Corrigido para o site todo: o reset global (`*{margin:0}`) descentralizava as janelas `<dialog>` (leitor de
  documentos, Símbolos, Via-Sacra). `dialog:modal { margin: auto }` em `editorial.css`.
- **Comunidade (`/chat`): não migrada, por segurança.** No sistema atual a senha de cada perfil fica gravada em texto
  puro em `lbr_perfis_v5/<id>/senha`, e esse nó tem leitura pública (verificado em 15/12/2026, só pela contagem:
  1 perfil, de administrador, com senha legível). O papel de administrador é um campo do perfil que o próprio navegador
  grava, e a "sessão" é o perfil copiado no `localStorage`; qualquer visitante pode se tornar administrador, apagar
  mensagens ou banir pessoas. Reproduzir isso no site novo seria levar o problema adiante. Ver decisões abaixo.
- Verificado: as três páginas a 375 px (sem rolagem horizontal, um `<h1>`), tema escuro, janelas centralizadas;
  `tsc`, `eslint` e `next build` (Músicas para Missa estática com revalidação de 1 minuto); em produção:
  `/api/santo-do-dia/02-29` devolve os dois santos, `/api/velas` responde 200 e recusa origem externa (403), links
  (422) e corpo inválido (400).

### Lote 5b: Comunidade e administração das Músicas (concluído)

- **Login seguro** (`src/lib/conta.ts`, `/api/conta`, `src/components/conta`): Firebase Authentication pela API REST,
  chamada só pelo servidor. A senha nunca é gravada no banco; a sessão fica em cookies `httpOnly` (`lbr_sessao` com
  o ID token, verificado com os certificados do Google; `lbr_renovacao` com o refresh token, 30 dias). Pedidos de
  outra origem são recusados; entrar, criar conta e recuperar senha têm limite por IP. A recuperação de senha não
  revela se o e-mail existe.
- **Administração das Músicas para Missa**: botão "Administração" na barra de atalhos (aparece também no celular).
  Sem sessão abre a janela de login; com conta de administrador vira "Painel". O painel reproduz o do Blogger: músicas
  (busca, filtro por status, cadastro/edição com todos os campos, importação de letra .txt, exclusão que também tira a
  música das agendas), agenda (montar a Missa de um dia, parte por parte, categoria especial, ordem das partes,
  duplicar para outra data), ferramentas (backup JSON compatível com o do Blogger, restauração, verificação de
  pendências). Em dia sem sugestões, administradores veem "Montar esta Missa". No celular o painel ocupa a tela toda.
  Toda gravação passa por `/api/musicas/admin`, que confere a sessão e se o uid está em `ADMIN_UIDS`, valida os
  campos e atualiza o catálogo público na hora (`revalidateTag`).
- **Comunidade** (`/comunidade`; `/chat` e `/p/chat.html` redirecionam): refeita do zero. Conta própria (e-mail e
  senha, Firebase Auth), canais fixos (Praça Global, Intenções e Orações, Liturgia do Dia, Avisos só para a
  administração) e canais criados pela administração; respostas, edição, reações, mensagens fixadas, busca, perfil
  (nome e "sobre mim", avatar por iniciais), denúncia de mensagens e perfis, moderação (denúncias, suspensão, papéis
  membro/moderação/administração, apagar canais). Atualiza a cada 4 s com a aba visível. No celular os canais viram
  uma gaveta lateral.
  - Segurança: o navegador não fala com o Firebase. Quem é a pessoa vem do cookie de sessão; papel e suspensão ficam
    em `comunidade/papeis` e `comunidade/suspensos`, que só o servidor grava; cada ação confere permissão no servidor.
    O texto é exibido como texto (sem HTML); links abrem com `rel="nofollow ugc noopener"`. Limites de envio por pessoa.
  - Dados novos em `comunidade/*`. Os dados antigos (`lbr_*_v5`, com as senhas) **não** foram migrados.
  - Mensagens privadas e a moderação de conversas privadas só ficam ativas quando o servidor tem credencial própria
    (`FIREBASE_SERVICE_ACCOUNT`): sem isso o banco precisaria ficar aberto e as conversas seriam legíveis por qualquer um.
  - Não reproduzido do original: chamadas de voz/vídeo simuladas, envio de imagens e áudio, status "online",
    "digitando" e confirmação de leitura.
- Testado: sem sessão, `/api/conta` devolve `usuario: null`, `/api/musicas/admin` e `/api/comunidade/moderacao`
  devolvem 403 e `/api/comunidade` 401; login com senha errada devolve "E-mail ou senha incorretos". As telas (login,
  painel das Músicas, sala, gaveta, perfil, moderação) foram testadas a 375 px e 1280 px com respostas simuladas no
  navegador de teste. **Nada foi gravado no banco real e nenhuma conta foi criada**; o fluxo com uma conta de verdade
  precisa ser conferido pelo dono do projeto.

- **Rota genérica removida:** com todas as páginas migradas, saíram `src/app/[...slug]`, `src/lib/blogger.ts` e a
  dependência `sanitize-html`. Endereço desconhecido agora dá 404. Conferido em produção: `/chat` e `/p/chat.html`
  → `/comunidade` (308), `/p/vestes.html` → `/vestes`, sitemap com 55 endereços. Continua existindo
  `/api/blogger/posts`, que traz as **postagens** (não as páginas) do Blogger para a página inicial.

#### Variáveis de ambiente (Vercel)

| Variável | Para quê | Obrigatória? |
|---|---|---|
| `ADMIN_UIDS` | uids (separados por vírgula) com acesso à administração das Músicas e da Comunidade | Não: padrão é o uid que criou as músicas atuais |
| `FIREBASE_SERVICE_ACCOUNT` | JSON da conta de serviço do Firebase; o servidor passa a gravar com credencial própria | Recomendada: permite fechar o banco e ativa as mensagens privadas |
| `FIREBASE_DATABASE_AUTH` | alternativa antiga (segredo do banco) | Não |
| `FIREBASE_API_KEY`, `FIREBASE_PROJECT_ID` | chave web pública e projeto (`decide-brasil`) | Não: já têm padrão |

#### Regras do Realtime Database recomendadas (com `FIREBASE_SERVICE_ACCOUNT` configurada)

```json
{
  "rules": {
    ".read": false,
    ".write": false,
    "velas_v4_final": { ".read": true },
    "musicasParaMissa": { ".read": true },
    "agendaMissa": { ".read": true },
    "liturgia_diaria_audios": { ".read": true }
  }
}
```

A conta de serviço ignora as regras; tudo o que é escrito passa pelo servidor do site. Enquanto o painel e a
comunidade do Blogger estiverem no ar, eles deixam de gravar com essas regras: desativar as páginas antigas junto.
Sem conta de serviço, o servidor grava com o token da pessoa e as regras precisam permitir escrita a usuários
autenticados (`"auth != null"`) em `musicasParaMissa`, `agendaMissa` e `comunidade`; nesse caso alguém com conta
poderia gravar direto pela API do Firebase, sem passar pelas checagens do site.

### Decisões que dependem do dono do projeto

1. **Senha exposta da Comunidade:** trocar essa senha onde quer que ela também seja usada e apagar o campo `senha` de
   `lbr_perfis_v5` no console do Firebase. Isso vale já, independentemente da migração.
2. **Regras do Firebase:** negar leitura pública de `lbr_perfis_v5` e escrita pública em geral; se a Vela Virtual
   passar a gravar só pelo servidor, configurar `FIREBASE_DATABASE_AUTH` na Vercel.
3. **Futuro da Comunidade:** (a) encerrar; (b) refazer com login de verdade (Firebase Auth) e moderação no servidor;
   (c) trocar por um canal externo (grupo de WhatsApp/Telegram).
4. **Painel das Músicas:** manter no Blogger por enquanto ou migrar para uma área protegida do site novo.

### Pendências conhecidas

- O Ordinário publicado no Blogger termina na preparação das oferendas: não há páginas para o Rito da Comunhão nem
  para os Ritos Finais (os links do Missal para elas já estavam quebrados). Os textos dos prefácios também não existem.

- Links quebrados já no original, na página do Missal: `/igmr`, `/rito-da-comunhao`, `/ritos-finais` não existem no
  Blogger. Hoje aparecem como texto, sem link.
- Imagens servidas por sites de terceiros (miniaturas `encrypted-tbn0.gstatic.com`, lojas `magazord`, `tcdn`,
  `vtexassets`, `susercontent`, `cancaonova`, `civitatis`, `vatican.va`...). Funcionam hoje, mas podem sumir e têm
  direitos de uso incertos. Convém substituí-las por imagens próprias ou livres.
- `/liturgia` usa EB Garamond e Source Sans 3 em `liturgia.css`, fontes que não são carregadas (cai no fallback).
  A página não foi alterada.
- Em desenvolvimento, a home mostra "Identifier '$' has already been declared" (o modo estrito do React injeta o
  script duas vezes). O problema já existia. Em produção o efeito roda uma vez só, então deve sumir, mas isso não foi testado.
- Imagens de terceiros também no lote 3: mitra e anel do Episcopado (`encrypted-tbn0`), báculo e cruz (`tcdn`), a
  roda do Ano Litúrgico (`wixstatic`), a foto do Papa (`pucsp`), a do Missal (`boanovacj`).
- O texto de Símbolos Litúrgicos teve os acentos restaurados automaticamente e precisa de uma leitura de revisão.
- A Liturgia das Horas depende do arquivo `liturgia_hoje.json` do repositório `liturgia-api`, que não está sendo
  publicado (ver Lote 4).
- ~~O deploy `liturgia-br.vercel.app` responde `DEPLOYMENT_NOT_FOUND`.~~ Resolvido: o endereço real do projeto na Vercel é `liturgiabr.vercel.app` (sem hífen); `metadataBase`, sitemap, robots e lembretes foram corrigidos.

## 8. Recursos novos (depois da migração)

| Recurso | Onde | Observações |
|---|---|---|
| Atalho para a Comunidade | Página inicial (cartão antes das Próximas Festas), rodapé e menu Acervo | — |
| Player da página inicial editável | Músicas para Missa → Administração → aba "Página inicial" | Playlist do YouTube ou lista de faixas; grava em `playerInicial`; a página inicial lê `/api/player` (atualiza em até 1 min). |
| Busca única | `/busca`, campo do cabeçalho e da página inicial | Páginas, orações, estações da Via-Sacra, mistérios, santos (`src/data/santos-do-ano.json`, gerado por `scripts/santos-do-ano.mjs`), cantos e versículos. Sem acento e por voz. |
| Áudio | Evangelho (página inicial), Terço guiado (`/rosario`), Via-Sacra narrada | Voz do próprio aparelho (Web Speech); nada é gravado nem enviado. |
| Plano de leitura | `/plano-de-leitura` | Bíblia em 1 ano, Evangelhos em 90 dias, Salmos em 30 dias. Progresso só no aparelho (`localStorage`). |
| Comunidade | `/comunidade` | Ponto em canais/conversas com mensagens novas; sino com respostas e mensagens privadas; Evangelho do dia no topo do canal Liturgia do Dia; no canal Intenções, opção de acender a vela no Velário (mesma validação de `/api/velas`). |
| Lembretes no celular | `/lembretes` | Evangelho pela manhã (5h–9h), Ângelus (6h, 12h, 18h; Regina Caeli no Tempo Pascal), horas da Liturgia das Horas e avisos da Comunidade. Web Push com service worker (`public/sw.js`) e manifesto (`/manifest.webmanifest`). No iPhone, só com o site instalado na tela de início (iOS 16.4+). |

### Configuração necessária para os lembretes

1. **Vercel → Settings → Environment Variables** (os valores estão no `.env.local` deste computador, que não vai para o GitHub):
   - `NEXT_PUBLIC_VAPID_PUBLIC_KEY`
   - `VAPID_PRIVATE_KEY` (secreta)
   - `VAPID_SUBJECT` (endereço do site ou `mailto:`)
   - `CRON_SECRET` (secreta)
   Depois de cadastrar, publique de novo (a chave pública entra no código durante o build).
2. **GitHub → Settings → Secrets and variables → Actions**: segredo `CRON_SECRET` com o mesmo valor. O fluxo `.github/workflows/lembretes.yml` chama `/api/lembretes/enviar` a cada 15 minutos. O endereço padrão é `https://liturgiabr.vercel.app`; se o domínio mudar, crie a variável `SITE_URL`.
   - O agendamento do GitHub pode atrasar alguns minutos; o envio aceita até 90 minutos de atraso e nunca manda o mesmo horário duas vezes no dia (`lembretes/enviados/<data>`).
3. **Regras do Firebase**: o nó `lembretes` deve ficar fechado ao público (só o servidor lê e grava). Com as regras atuais abertas, a gravação funciona sem `FIREBASE_SERVICE_ACCOUNT`; ao fechar o banco, a conta de serviço passa a ser obrigatória.

Dados gravados: `lembretes/inscricoes/<hash>` (endereço de push do navegador, chaves e horários; `uid` só se a pessoa ativou os avisos da Comunidade), `comunidade/atividade` (horário da última mensagem por canal/conversa), `comunidade/avisos/<uid>` (últimos 40 avisos) e `comunidade/avisosLidos/<uid>`.

### Comunidade: imagens, perfis, canais configuráveis e voz

- **Imagens (só imagens; vídeo e arquivos ficaram de fora por decisão do dono):** o navegador reduz e
  converte a imagem (WebP, ou JPEG de reserva) antes de enviar. O servidor confere o tipo real pelos
  primeiros bytes (só JPG, PNG e WebP; SVG e HTML são recusados) e o tamanho máximo, e grava em
  `comunidade/imagens/<id>` (base64, com `dono` e `uso`). A imagem é servida por
  `/api/comunidade/imagem/<id>`, com cache longo, `nosniff` e CSP `sandbox`.
  Limites: mensagem 450 KB (lado maior 1600 px), foto de perfil 80 KB (400×400), banner 260 KB (1500×500).
  Colar uma imagem na caixa de texto também anexa. Quem tiver o endereço de uma imagem consegue abri-la,
  inclusive de conversas privadas (o endereço é aleatório e não aparece em lugar público).
- **Perfil:** foto e banner (`comunidade/perfis/<uid>/foto|banner`), trocados ou removidos na janela do próprio
  perfil; a imagem antiga é apagada.
- **Canais configuráveis (administração → Moderação → Canais):** nome, emoji, descrição, tipo (texto ou voz,
  só na criação), quem vê (todos ou só a equipe), quem escreve/fala, imagens permitidas, modo lento
  (`comunidade/ultimoEnvio`, só para membros), limite de pessoas e quem transmite a tela nas salas de voz,
  e ordem. Os canais padrão também podem ser configurados (gravado em `comunidade/canais/<id>`), mas não apagados.
- **Salas de voz** (canal padrão "Capela" e os que a administração criar): conexão direta entre os aparelhos
  (WebRTC em malha), com o servidor do site guardando quem está na sala (`comunidade/voz/<canal>/presentes`,
  expira em 20 s) e repassando as ofertas de conexão (`.../sinais/<uid>`). Microfone, silenciar, indicação de
  quem está falando, transmissão de tela (só em computador; celulares não permitem) e moderação podendo tirar
  alguém da sala. A chamada continua quando a pessoa abre outro canal.
  - Funciona bem até umas 6 pessoas. Em algumas redes (4G de certas operadoras, redes corporativas) a conexão
    direta falha; para isso existe a opção de um servidor TURN, nas variáveis `TURN_URLS` (separadas por vírgula),
    `TURN_USUARIO` e `TURN_SENHA` na Vercel. Sem elas, usa só o STUN público do Google.
  - Testado com duas abas e microfone/tela simulados: áudio nos dois sentidos, tela recebida pelo outro lado,
    chamada minimizada e saída da sala. Ainda não testado com dois aparelhos reais pela internet.

### Novenas, agenda, menções, busca e Terço em grupo

- **Novenas guiadas** (`/novenas` e `/novenas/<id>`): São José, Divina Misericórdia, Espírito Santo,
  Santo Antônio, Sagrado Coração, Nossa Senhora Aparecida, Imaculada Conceição e Natal. As datas saem do
  calendário litúrgico (as móveis, da Páscoa). Cada dia tem tema, leitura (link para a Bíblia do site),
  meditação, pedido e a oração da novena. **Os textos de meditação, pedidos e orações próprias foram
  escritos para o site** (as orações comuns são as da tradição) e merecem uma revisão do dono do projeto.
  O progresso fica só no aparelho (`liturgia:novenas`). Lembrete diário opcional, na hora escolhida,
  guardado na inscrição de push do aparelho (`lembretes/inscricoes/<id>/novena`), por nove dias.
- **Agenda de encontros** (Comunidade → 📅 Agenda): a equipe (moderação e administração) marca encontros
  únicos ou semanais, ligados a um canal, em horário de Brasília (`comunidade/agenda`). Leitura aberta em
  `/api/comunidade/agenda`. Quem quiser ativa um lembrete, que chega uns 15 minutos antes pelo mesmo
  agendador dos lembretes (`lembretes/inscricoes/<id>/agenda`).
- **Menções com @nome**: ao digitar @, aparecem sugestões de membros; a pessoa mencionada recebe um aviso
  no sino da Comunidade e, se ativou os avisos, no celular. Só em canais e para quem pode ver o canal.
- **Busca nas mensagens**: além do filtro das mensagens carregadas, procura nas últimas 300 mensagens da
  conversa ou de todos os canais de texto visíveis, sem acento.
- **Terço em grupo** nas salas de voz: quem pode falar inicia e conduz (mistérios e jaculatória de Fátima
  opcionais); todos na sala veem a mesma parte e a contagem das Ave-Marias (`comunidade/voz/<canal>/terco`).
  A moderação, ou qualquer um se quem conduz sair, pode assumir. Encerra sozinho quando a sala esvazia.
- **Página inicial**: bloco de destaques com a novena pessoal em andamento, a novena que a Igreja reza
  (ou a próxima, até 14 dias antes) e o próximo encontro da Comunidade (com aviso de "ao vivo").

### Liturgia das Horas

O `liturgia-api` não é alterado (é a fonte da Liturgia Diária). A página `/liturgia-das-horas` mostra o texto
completo de cada Hora (tradução oficial da CNBB), lido pela rota `/api/liturgia-das-horas?data=AAAA-MM-DD&hora=…`
(`oficio`, `laudes`, `terca`, `sexta`, `noa`, `vesperas`, `completas`). A rota consulta pelo servidor a API do
liturgiadashoras.online (`/api/v1/office`), reduz a resposta a partes simples (título, referência, antífonas e
texto) e guarda em cache por 6 horas (`src/lib/liturgia-das-horas.ts`). Parâmetro opcional `invitatorio=94|23|66|99` (só `oficio` e `laudes`): começa pelo Invitatório no lugar da
abertura comum. A página aceita `?hora=` e `?data=` (os cartões das Horas da página inicial levam a
`/liturgia-das-horas?hora=laudes` etc.). Datas que a origem ainda não cobre
voltam com `ok: false` e a página avisa. Se o formato da origem mudar, o ajuste é só em `secao()` e
`oficioDoDia()`.

## Coroa do Advento e Guia das Indulgências

- **`/coroa-do-advento`** (`src/lib/advento.ts`, `src/components/advento/`): coroa desenhada em SVG com as velas roxo, roxo, rosa (Gaudete) e roxo. A cada domingo do Advento o leitor acende a vela da semana (a chama nasce com um clarão) e aparece a oração da semana; as velas das semanas anteriores já estão acesas. Na véspera do Natal (24/12) as quatro ardem sob um céu estrelado; no Natal acende-se a vela branca de Cristo, com a estrela de Belém e faíscas douradas, e a coroa fica assim até o Batismo do Senhor. Fora do Advento, a página mostra a data do próximo 1º domingo. O que o leitor acendeu fica só no aparelho (`liturgia:coroa`). Para ver outro dia: `?data=AAAA-MM-DD`. As animações respeitam "reduzir movimento".
- **Página inicial:** no Advento e no Natal, uma coroa pequena aparece no canto do cartão do dia, com as velas da semana acesas; ao passar o dedo ou o mouse, mostra a vela da semana; leva à página da coroa. Fora desses tempos, não aparece.
- **`/indulgencias`** (`src/lib/indulgencias.ts`): o que são, as quatro condições, as obras de todos os dias e o calendário das indulgências plenárias ligadas a datas, com as móveis calculadas pela Páscoa (sextas da Quaresma, Tríduo, Divina Misericórdia, Pentecostes, Sagrado Coração, Cristo Rei). Base: *Manual das Indulgências* (4ª ed., 1999) e o decreto de 2002 sobre a Divina Misericórdia. Na página inicial, os destaques avisam quando há indulgência plenária hoje ou amanhã.

### Ordinário da Liturgia das Horas

- **`/liturgia-das-horas/ordinario`**: a parte fixa de cada Hora (Invitatório com os salmos 94, 23, 66 e 99; Ofício das Leituras com o Te Deum; Laudes com o Benedictus e os cinco Glória ao Pai para o canto; Hora Média com as regras da salmodia; Vésperas com o Magnificat; Completas com os hinos, o Nunc dimittis e as antífonas finais de Nossa Senhora). Rubricas em vermelho, V./R./*/† como no breviário e o latim em "Em latim", que se abre ao tocar.
- Dados em `src/lib/ordinario-das-horas.ts`, gerados do texto organizado pelo liturgiadashoras.online (tradução oficial da CNBB), com pequenas correções de digitação. O marcador do breviário (`marcas.tsx`) é o mesmo da página das Horas.
- Na Liturgia das Horas, cada Hora tem o link "Como se reza esta Hora? Veja o Ordinário", que abre na parte correspondente; o Ordinário também está no menu Acervo.

## Publicações (sistema próprio, substitui as postagens do Blogger)

- **Leitura pública:** `/publicacoes` (lista com busca e marcadores) e `/publicacoes/<slug>` (artigo). Os cartões "Últimas Publicações" da página inicial leem `/api/publicacoes` e mantêm o mesmo visual.
- **Painel:** `/painel/publicacoes`, fora do sitemap e com `noindex`. Acesso discreto: 5 toques seguidos no lema "Ad Maiorem Dei Gloriam" do rodapé. Só contas em `ADMIN_UIDS` passam.
- **Editor no estilo Blogger:** modos Escrever/HTML, formatação, links, imagens (enviadas ao banco já reduzidas), vídeo do YouTube, marcadores, data automática ou definida (data futura = agendada), link permanente, imagem de capa e descrição de pesquisa. Rascunho, publicar, atualizar, reverter para rascunho e excluir.
- **Segurança:** o HTML é limpo no servidor (sanitize-html, lista fechada de tags, estilos e iframes só do YouTube) antes de ser exibido; o editor também remove scripts e eventos antes de mostrar o HTML.
- **Endereços antigos:** `/AAAA/MM/nome.html` → `/publicacoes/nome` e `/search/label/X` → `/publicacoes?marcador=X`.
- **Importar do Blogger:** botão em Ferramentas, no painel (lê o feed e grava as postagens que ainda não foram importadas).
- **Banco:** `publicacoes/indice`, `publicacoes/textos` e `publicacoes/imagens`. Ao fechar as regras do Firebase, `publicacoes` deve ter leitura e escrita só pelo servidor (rascunhos ficam legíveis enquanto o banco estiver aberto).
