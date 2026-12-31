"use client";

import { useEffect, useState } from "react";
import type { ResumoDeVisitas } from "@/lib/visitas-tipos";

// Dashboard de visitas da administração: o site todo ou uma página escolhida.

const PERIODOS = [7, 30, 90] as const;
const NOMES_DAS_ORIGENS: Record<string, string> = {
  direto: "Direto (endereço, favorito ou aplicativo)", google: "Google", instagram: "Instagram", facebook: "Facebook",
  whatsapp: "WhatsApp", youtube: "YouTube", tiktok: "TikTok", outros: "Outros sites",
};
const num = (n: number) => n.toLocaleString("pt-BR");
const plural = (n: number, um: string, varios: string) => `${num(n)} ${n === 1 ? um : varios}`;
const visitantesDe = (n: number) => plural(n, "visitante", "visitantes");
const vistasDe = (n: number) => plural(n, "página vista", "páginas vistas");
const acessosDe = (n: number) => plural(n, "acesso", "acessos");
const emUTC = (k: string) => new Date(`${k}T12:00:00Z`);
const diaCurto = (k: string) => emUTC(k).toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit", timeZone: "UTC" });
const diaLongo = (k: string) => emUTC(k).toLocaleDateString("pt-BR", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" });
const menos = (k: string, dias: number) => new Date(emUTC(k).getTime() - dias * 86_400_000).toISOString().slice(0, 10);

/** Topo redondo do eixo, para as linhas de referência do gráfico. */
function topo(maior: number) {
  if (maior <= 4) return 4;
  const base = 10 ** Math.floor(Math.log10(maior));
  return [1, 2, 4, 5, 10].map((m) => m * base).find((t) => t >= maior)!;
}

export function Visitas() {
  const [resumo, setResumo] = useState<ResumoDeVisitas | null>(null);
  const [falha, setFalha] = useState("");
  const [vez, setVez] = useState(0);
  const [periodo, setPeriodo] = useState<number>(7);
  /** Endereço da página consultada; vazio = o site todo. */
  const [pagina, setPagina] = useState("");
  const [todas, setTodas] = useState(false);
  const [marcado, setMarcado] = useState<string | null>(null);

  useEffect(() => {
    const c = new AbortController();
    fetch("/api/visitas", { cache: "no-store", signal: c.signal })
      .then(async (r) => {
        const j = (await r.json()) as ResumoDeVisitas & { erro?: string };
        if (!r.ok) throw new Error(j.erro ?? "Não foi possível ler as visitas.");
        setResumo(j);
        setFalha("");
      })
      .catch((e: Error) => {
        if (!c.signal.aborted) setFalha(e.message);
      });
    return () => c.abort();
  }, [vez]);

  const atualizar = (
    <button type="button" className="adm-botao" onClick={() => setVez((v) => v + 1)}>
      Atualizar
    </button>
  );
  if (!resumo) return falha ? <p className="adm-erro" role="alert">{falha} {atualizar}</p> : <p className="adm-nota">Carregando as visitas…</p>;

  const porData = new Map(resumo.dias.map((d) => [d.data, d]));
  const primeiro = resumo.dias[0]?.data ?? resumo.hoje;
  const datas = Array.from({ length: periodo }, (_, i) => menos(resumo.hoje, periodo - 1 - i));
  const noPeriodo = datas.flatMap((d) => porData.get(d) ?? []);
  const medidos = Math.max(1, datas.filter((d) => d >= primeiro).length);
  const visitantes = noPeriodo.reduce((s, d) => s + d.visitantes, 0);
  const vistas = noPeriodo.reduce((s, d) => s + d.vistas, 0);
  const celular = visitantes ? Math.round((noPeriodo.reduce((s, d) => s + d.celular, 0) / visitantes) * 100) : 0;
  const hoje = porData.get(resumo.hoje);

  // Todas as páginas do site, também as que ninguém abriu no período.
  const paginas = resumo.paginas
    .map((p) => ({ ...p, vistas: noPeriodo.reduce((s, d) => s + (d.paginas[p.caminho] ?? 0), 0) }))
    .sort((a, b) => b.vistas - a.vistas || a.titulo.localeCompare(b.titulo, "pt-BR"));
  const origens = Object.entries(
    noPeriodo.reduce<Record<string, number>>((t, d) => {
      for (const [o, v] of Object.entries(d.origens)) t[o] = (t[o] ?? 0) + v;
      return t;
    }, {}),
  ).sort((a, b) => b[1] - a[1]);
  const escolhida = paginas.find((p) => p.caminho === pagina);

  const barras = datas.map((data) => {
    const d = porData.get(data);
    const valor = (escolhida ? d?.paginas[escolhida.caminho] : d?.visitantes) ?? 0;
    const texto = data < primeiro ? "ainda sem contagem" : escolhida ? acessosDe(valor) : `${visitantesDe(valor)}, ${vistasDe(d?.vistas ?? 0)}`;
    return { data, valor, texto };
  });
  const maximo = topo(Math.max(0, ...barras.map((b) => b.valor)));
  const lido = barras.find((b) => b.data === marcado);
  const numeros: [string, string][] = escolhida
    ? [
        [num(hoje?.paginas[escolhida.caminho] ?? 0), "Acessos hoje"],
        [num(escolhida.vistas), `Acessos em ${periodo} dias`],
        [(escolhida.vistas / medidos).toLocaleString("pt-BR", { maximumFractionDigits: 1 }), "Média de acessos por dia"],
        [escolhida.vistas ? `${paginas.indexOf(escolhida) + 1}ª` : "–", `Posição entre as ${paginas.length} páginas`],
      ]
    : [
        [num(hoje?.visitantes ?? 0), "Visitantes hoje"],
        [num(hoje?.vistas ?? 0), "Páginas vistas hoje"],
        [num(resumo.pessoasNoMes), "Pessoas neste mês"],
        [(visitantes / medidos).toLocaleString("pt-BR", { maximumFractionDigits: 1 }), "Média de visitantes por dia"],
      ];

  return (
    <div className="adm-visitas">
      <div className="adm-filtros">
        <label>
          <span>Página</span>
          <select value={pagina} onChange={(e) => setPagina(e.target.value)}>
            <option value="">Todo o site</option>
            {[...paginas].sort((a, b) => a.titulo.localeCompare(b.titulo, "pt-BR")).map((p) => (
              <option key={p.caminho} value={p.caminho}>{p.titulo}</option>
            ))}
          </select>
        </label>
        <div className="adm-periodo" role="group" aria-label="Período">
          {PERIODOS.map((p) => (
            <button key={p} type="button" aria-pressed={periodo === p} onClick={() => setPeriodo(p)}>
              {p} dias
            </button>
          ))}
        </div>
        {atualizar}
      </div>
      {falha ? <p className="adm-erro" role="alert">{falha}</p> : null}

      <div className="adm-numeros">
        {numeros.map(([valor, nome]) => (
          <div key={nome}><strong>{valor}</strong><span>{nome}</span></div>
        ))}
      </div>

      <section className="adm-cartao">
        <div className="adm-cartao__topo">
          <h3>{escolhida ? `${escolhida.titulo}: acessos por dia` : "Visitantes por dia em todo o site"}</h3>
          {escolhida ? (
            <span>
              <a href={escolhida.caminho} target="_blank" rel="noopener">Abrir a página ↗</a>
              <button type="button" onClick={() => setPagina("")}>Ver todo o site</button>
            </span>
          ) : null}
        </div>
        <p className="adm-leitura" aria-live="polite">{lido ? `${diaLongo(lido.data)}: ${lido.texto}` : "Passe o mouse ou toque numa barra para ver o dia."}</p>
        <div className="adm-grafico" onPointerLeave={(e) => e.pointerType === "mouse" && setMarcado(null)}>
          <span className="adm-eixo" style={{ bottom: "100%" }}>{num(maximo)}</span>
          <span className="adm-eixo" style={{ bottom: "50%" }}>{num(maximo / 2)}</span>
          <div className="adm-barras" data-dias={periodo}>
            {barras.map((b) => (
              <button
                key={b.data}
                type="button"
                aria-label={`${diaLongo(b.data)}: ${b.texto}`}
                data-marcado={marcado === b.data || undefined}
                onPointerEnter={() => setMarcado(b.data)}
                onFocus={() => setMarcado(b.data)}
                onClick={() => setMarcado(b.data)}
              >
                <i style={{ height: `${(b.valor / maximo) * 100}%` }} />
              </button>
            ))}
          </div>
        </div>
        <div className="adm-datas">
          <span>{diaCurto(datas[0]!)}</span>
          <span>{diaCurto(datas[Math.floor(datas.length / 2)]!)}</span>
          <span>hoje</span>
        </div>
      </section>

      <div className="adm-colunas">
        <section className="adm-cartao">
          <h3>Páginas mais acessadas</h3>
          <p className="adm-leitura">{vistasDe(vistas)} em {periodo} dias. Toque numa página para consultar.</p>
          <ol className="adm-lista">
            {(todas ? paginas : paginas.slice(0, 10)).map((p) => (
              <li key={p.caminho}>
                <button type="button" aria-pressed={p.caminho === pagina} onClick={() => setPagina(p.caminho === pagina ? "" : p.caminho)}>
                  <span>{p.titulo}</span>
                  <b>{num(p.vistas)}</b>
                  <i style={{ width: `${paginas[0]!.vistas ? (p.vistas / paginas[0]!.vistas) * 100 : 0}%` }} />
                </button>
              </li>
            ))}
          </ol>
          <button type="button" className="adm-botao" aria-expanded={todas} onClick={() => setTodas(!todas)}>
            {todas ? "Mostrar só as 10 primeiras" : `Ver todas as ${paginas.length} páginas`}
          </button>
        </section>
        <section className="adm-cartao">
          <h3>De onde as pessoas vêm</h3>
          <p className="adm-leitura">Todo o site. {visitantes ? `${celular}% pelo celular, ${100 - celular}% por computador ou tablet.` : "Sem visitantes no período."}</p>
          <ol className="adm-lista">
            {origens.map(([o, v]) => (
              <li key={o}>
                <div>
                  <span>{NOMES_DAS_ORIGENS[o] ?? o}</span>
                  <b>{num(v)}</b>
                  <i style={{ width: `${(v / origens[0]![1]) * 100}%` }} />
                </div>
              </li>
            ))}
          </ol>
        </section>
      </div>
      <p className="adm-nota">
        Contagem desde {diaCurto(primeiro)}. Cada navegador vale um visitante por dia: a mesma pessoa no celular e no computador conta duas vezes.
      </p>
    </div>
  );
}
