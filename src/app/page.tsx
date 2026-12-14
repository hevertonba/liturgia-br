
export default function Home() {
  return (
    <main className="min-h-screen flex flex-col items-center justify-center px-6 text-center"
      style={{
        background: "#f7f5f0",
        color: "#29251f",
      }}
    >
      <div className="max-w-xl">
        <p className="mb-5 text-sm uppercase tracking-[0.3em]"
          style={{ color: "#8a6d1f" }}
        >
          Liturgia.br
        </p>

        <h1 className="mb-5 text-5xl font-semibold"
          style={{ fontFamily: "Georgia, serif" }}
        >
          A fé celebrada todos os dias.
        </h1>

        <p className="mb-10 text-base leading-relaxed text-gray-600">
          Um espaço dedicado à liturgia da Igreja Católica,
          à oração e à vivência da fé.
        </p>

        <div className="border-t pt-6"
          style={{ borderColor: "#ded8ca" }}
        >
          <p className="text-sm" style={{ color: "#8a6d1f" }}>
            Estamos preparando uma nova experiência.
          </p>
          <p className="mt-2 text-xs text-gray-500">
            Em breve, novidades.
          </p>
        </div>
      </div>
    </main>
  );
}
