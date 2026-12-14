import Link from "next/link";

const titles: Record<string, string> = {
  liturgia: "Liturgia Diária", "santo-do-dia": "Santo do Dia", rosario: "Santo Rosário",
  "vela-virtual": "Vela Virtual", "musicas-para-missa": "Músicas para Missa",
  "ano-liturgico": "Ano Litúrgico", "santa-missa": "Estrutura da Santa Missa",
  "sobre-nos": "Sobre Nós", "politica-de-privacidade": "Política de Privacidade",
  "termos-e-condicoes-gerais-de-uso": "Termos de Uso", oracoes: "Orações",
};

export default async function PaginaInterna({ params }: { params: Promise<{ pagina: string }> }) {
  const { pagina } = await params;
  const titulo = titles[pagina] ?? pagina.replace(/[-_]/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
  return (
    <main className="min-h-screen px-6 py-16" style={{ background: "var(--fundo, #f7f5f0)", color: "var(--texto, #1a1714)" }}>
      <div className="mx-auto max-w-3xl">
        <Link href="/" className="mb-10 inline-block" style={{ color: "var(--liturgica, #2e7d32)" }}>← Início</Link>
        <p className="mb-2 text-xs uppercase tracking-[.2em]" style={{ color: "var(--ouro, #8a6d1f)" }}>Liturgia.br</p>
        <h1 className="mb-4 text-4xl" style={{ fontFamily: "var(--serif, Georgia, serif)" }}>{titulo}</h1>
        <p style={{ color: "var(--texto-sub, #6b6560)" }}>Esta página será migrada para a nova plataforma. O conteúdo está sendo organizado para publicação.</p>
      </div>
    </main>
  );
}
