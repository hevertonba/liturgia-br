#!/usr/bin/env node
// Exporta as páginas do Blogger para content/blogger-raw/ (referência da migração).
// O site NÃO lê esses arquivos em tempo de execução: eles servem de fonte para a conversão
// manual de cada página em TSX. Uso: node scripts/blogger-export.mjs
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

const FEED = "https://liturgia-br.blogspot.com/feeds/pages/default";
const OUT = path.join(process.cwd(), "content", "blogger-raw");
const PAGE_SIZE = 25;

async function fetchAll() {
  const entries = [];
  for (let start = 1; ; start += PAGE_SIZE) {
    const url = `${FEED}?alt=json&start-index=${start}&max-results=${PAGE_SIZE}`;
    const res = await fetch(url);
    if (!res.ok) throw new Error(`Blogger respondeu ${res.status} em ${url}`);
    const data = await res.json();
    const batch = data.feed?.entry ?? [];
    entries.push(...batch);
    const total = Number(data.feed?.openSearch$totalResults?.$t ?? 0);
    if (!batch.length || entries.length >= total) break;
  }
  return entries;
}

const entries = await fetchAll();
await mkdir(OUT, { recursive: true });
const index = [];
for (const e of entries) {
  const href = e.link?.find((l) => l.rel === "alternate")?.href ?? "";
  const slug = decodeURIComponent(href.match(/\/p\/([^/?#]+)\.html/)?.[1] ?? "");
  if (!slug) continue;
  await writeFile(path.join(OUT, `${slug}.html`), e.content?.$t ?? "", "utf8");
  index.push({
    slug,
    title: e.title?.$t ?? "",
    url: href,
    published: e.published?.$t ?? null,
    updated: e.updated?.$t ?? null,
  });
}
index.sort((a, b) => a.slug.localeCompare(b.slug));
await writeFile(path.join(OUT, "index.json"), JSON.stringify(index, null, 2) + "\n", "utf8");
console.log(`${index.length} páginas exportadas para ${path.relative(process.cwd(), OUT)}`);
