
const acervo = [
  {
    titulo: "Fundamentos",
    links: [
      ["A Igreja Católica", "/p/igreja-catolica.html"],
      ["Os Sacramentos", "/p/sacramentos.html"],
      ["Os Santos", "/p/santo-do-dia.html"],
      ["O Ano Litúrgico", "/p/ano-liturgico.html"],
      ["Doutrina Social da Igreja", "/p/dsi.html"],
    ],
  },
  {
    titulo: "A Santa Missa",
    links: [
      ["A Eucaristia", "/p/eucaristia.html"],
      ["Estrutura da Missa", "/p/santa-missa.html"],
      ["Missal Romano", "/p/missal-romano.html"],
      ["Livros Litúrgicos", "/p/livros-liturgicos.html"],
      ["Objetos Sagrados", "/p/objetos-liturgicos.html"],
    ],
  },
  {
    titulo: "Espiritualidade",
    links: [
      ["Bíblia", "/p/biblia.html"],
      ["Liturgia Diária", "/p/liturgia.html"],
      ["Guia de Confissão", "/p/confissao.html"],
      ["Lectio Divina", "/p/lectio-divina.html"],
      ["Orações", "/p/oracoes_11.html"],
      ["O Santo Rosário", "/p/rosario.html"],
    ],
  },
  {
    titulo: "Música",
    links: [
      ["Músicas para Missa", "/p/musicas-para-missa.html"],
      ["Música Sacra", "/p/musica-sacra_01557338060.html"],
    ],
  },
];

const acessos = [
  {
    titulo: "Liturgia Diária",
    descricao: "A Palavra de Deus para hoje",
    simbolo: "✝",
    href: "/p/liturgia.html",
  },
  {
    titulo: "Santo do Dia",
    descricao: "A vida dos intercessores",
    simbolo: "♱",
    href: "/p/santo-do-dia.html",
  },
  {
    titulo: "Vela Virtual",
    descricao: "Acenda uma chama de fé",
    simbolo: "♨",
    href: "/p/vela-virtual.html",
  },
  {
    titulo: "Músicas para Missa",
    descricao: "Cantos para a celebração",
    simbolo: "♫",
    href: "/p/musicas-para-missa.html",
  },
];

export default function Home() {
  return (
    <>
      <header className="site-header">
        <div className="container flex min-h-[76px] items-center justify-between gap-6">
          <a href="/" className="block">
            <h1 className="serif text-3xl font-bold tracking-tight">
              Liturgia<span className="italic text-[var(--green)]">.br</span>
            </h1>
            <p className="text-[10px] tracking-[3px] text-muted uppercase">
              Pax Vobiscum
            </p>
          </a>

          <nav className="hidden items-center gap-6 text-sm font-medium md:flex">
            <a href="/p/liturgia.html">Liturgia</a>
            <a href="/p/santo-do-dia.html">Santos</a>
            <a href="/p/rosario.html">Rosário</a>
            <a href="#acervo">Acervo</a>
          </nav>

          <a
            href="https://www.instagram.com/liturgia.br/"
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-full border border-[var(--border)] px-4 py-2 text-sm"
          >
            Instagram
          </a>
        </div>
      </header>

      <main className="container py-10">
        <section className="grid overflow-hidden rounded-xl border border-[var(--border)] bg-white md:grid-cols-2">
          <div className="flex flex-col justify-center border-l-4 border-[var(--green)] p-8 md:p-12">
            <span className="text-xs font-bold uppercase tracking-[2px] text-muted">
              Formação e espiritualidade católica
            </span>

            <h2 className="serif mt-5 text-5xl font-semibold leading-tight">
              A beleza da fé celebrada na liturgia.
            </h2>

            <p className="mt-5 max-w-md text-sm leading-7 text-muted">
              Um espaço dedicado à Sagrada Liturgia, à Palavra de Deus,
              à tradição da Igreja e à formação do povo de Deus.
            </p>

            <a
              href="/p/liturgia.html"
              className="mt-8 inline-flex w-fit items-center gap-3 rounded-full bg-[var(--green)] px-6 py-3 text-sm font-semibold text-white transition hover:opacity-90"
            >
              Acessar a Liturgia Diária →
            </a>
          </div>

          <div className="flex min-h-[300px] flex-col justify-center bg-[#f0ede8] p-8 text-center md:p-12">
            <span className="text-5xl text-[var(--gold)]">✠</span>
            <p className="serif mt-6 text-3xl italic text-[var(--green)]">
              Ad Maiorem Dei Gloriam
            </p>
            <p className="mt-3 text-sm text-muted">
              Para a maior glória de Deus.
            </p>
          </div>
        </section>

        <section className="mt-12">
          <div className="mb-6">
            <h2 className="serif text-3xl font-semibold">
              Explore o Liturgia.br
            </h2>
            <p className="mt-1 text-sm text-muted">
              Acesse nossos principais conteúdos e recursos.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
            {acessos.map((item) => (
              <a
                key={item.titulo}
                href={item.href}
                className="card flex flex-col gap-3 p-5 transition hover:-translate-y-1 hover:border-[var(--green)]"
              >
                <span className="text-3xl text-[var(--gold)]">
                  {item.simbolo}
                </span>
                <strong className="serif text-xl">{item.titulo}</strong>
                <span className="text-xs text-muted">
                  {item.descricao}
                </span>
              </a>
            ))}
          </div>
        </section>

        <section className="mt-14" id="acervo">
          <div className="mb-6">
            <h2 className="serif text-3xl font-semibold">
              Nosso Acervo
            </h2>
            <p className="mt-1 text-sm text-muted">
              Conhecimento, formação e espiritualidade.
            </p>
          </div>

          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {acervo.map((grupo) => (
              <div key={grupo.titulo}>
                <h3 className="serif mb-4 border-b border-[var(--border)] pb-2 text-xl font-bold text-[var(--green)]">
                  {grupo.titulo}
                </h3>

                <ul className="space-y-3">
                  {grupo.links.map(([nome, link]) => (
                    <li key={nome}>
                      <a
                        href={link}
                        className="text-sm text-muted transition hover:text-[var(--green)]"
                      >
                        {nome} →
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>
      </main>

      <footer className="site-footer mt-10 py-10">
        <div className="container text-center">
          <p className="serif text-2xl italic text-[var(--gold)]">
            Ad Maiorem Dei Gloriam
          </p>

          <p className="mt-4 text-xs text-muted">
            © 2026 Liturgia.br — Conteúdo para oração, formação e serviço à Igreja.
          </p>

          <div className="mt-5 flex justify-center gap-6 text-sm">
            <a href="https://www.instagram.com/liturgia.br/">Instagram</a>
            <a href="https://www.tiktok.com/@liturgia.br">TikTok</a>
          </div>
        </div>
      </footer>
    </>
  );
}
