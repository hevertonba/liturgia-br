# Migração da página inicial Liturgia.br

Copie os arquivos mantendo os caminhos:
- `src/app/page.tsx`
- `src/app/globals.css`
- `src/app/[pagina]/page.tsx`
- `public/liturgia-home.js`

O CSS original foi preservado. A marcação HTML original é renderizada pelo componente React sem redesenho, e o JavaScript legado é carregado depois da montagem. Os links de páginas do Blogger foram convertidos para rotas internas.

A integração de publicações ainda lê o feed público do Blogger; isso é apenas a fonte de conteúdo temporária, não um destino de navegação. Algumas páginas internas ainda aparecem como provisórias até serem migradas.
