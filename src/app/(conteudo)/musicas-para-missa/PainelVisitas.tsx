"use client";

import { useEffect, useState } from "react";
import type { ResumoDeVisitas } from "@/lib/visitas-tipos";

// Dashboard de visitas, no alto da aba "Página inicial" do painel.

const PERIODOS = [7, 30, 90] as const;
const NOMES_DAS_ORIGENS: Record<string, string> = {
  direto: "Direto (endereço, favorito ou aplicativo)", google: "Google", instagram: "Instagram", facebook: "Facebook",
  whatsapp: "WhatsApp", youtube: "YouTube", tiktok: "TikTok", outros: "Outros sites",
};
const num = (n: number) => n.toLocaleString("pt-BR");
const plural = (n: number, um: string, varios: string) => `${num(n)} ${n === 1 ? um : varios}`;
const emUTC = (k: string) => new Date(`${k}T12:00:00Z`);
const diaCurto = (k: string) => emUTC(k).toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit", timeZone: "UTC" });
const diaLongo = (k: string) => emUTC(k).toLocaleDateString("pt-BR", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" });
const menos = (k: string, dias: number) => new Date(emUTC(k).getTime() - dias * 86_400_000).toISOString().slice(0, 10);

function somar(listas: Record<string, number>[]) {
  const t: Record<string, number> = {};
  for (const l of listas) for (const [k, v] of Object.entries(l)) t[k] = (t[k] ?? 0) + v;
  return Object.entries(t).sort((a, b) => b[1] - a[1]);
}

/** Topo redondo do eixo, para a linha de referência do gráfico. */
function topo(maior: number) {
  if (maior <= 4) return 4;
  const base = 10 ** Math.floor(Math.log10(maior));
  return [1, 2, 4, 5, 10].map((m) => m * base).find((t) => t >= maior)!;
}

export function PainelVisitas() {
  const [resumo, setResumo] = useState<ResumoDeVisitas | null>(null);
  const [falha, setFalha] = useState("");
  const [vez, setVez] = useState(0);
  const [periodo, setPeriodo] = useState<number>(7);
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
    <button type="button" className="mm-botao" onClick={() => setVez((v) => v + 1)}>
      Atualizar
    </button>
  );
  if (!resumo)
    return (
      <section className="mm-visitas" aria-label="Visitas do site">
        <h3>Visitas do site</h3>
        {falha ? <p className="mm-ajuda mm-ajuda--erro" role="alert">{falha} {atualizar}</p> : <p className="mm-ajuda">Carregando as visitas…</p>}
      </section>
    );

  const porData = new Map(resumo.dias.map((d) => [d.data, d]));
  const primeiro = resumo.dias[0]?.data ?? resumo.hoje;
  const datas = Array.from({ length: periodo }, (_, i) => menos(resumo.hoje, periodo - 1 - i));
  const barras = datas.map((data) => ({ data, visitantes: porData.get(data)?.visitantes ?? 0, vistas: porData.get(data)?.vistas ?? 0 }));
  const noPeriodo = datas.flatMap((d) => porData.get(d) ?? []);
  const medidos = datas.filter((d) => d >= primeiro).length;
  const visitantes = noPeriodo.reduce((s, d) => s + d.visitantes, 0);
  const vistas = noPeriodo.reduce((s, d) => s + d.vistas, 0);
  const celular = noPeriodo.reduce((s, d) => s + d.celular, 0);
  const paginas = somar(noPeriodo.map((d) => d.paginas));
  const origens = somar(noPeriodo.map((d) => d.origens));
  const hoje = porData.get(resumo.hoje);
  const maximo = topo(Math.max(0, ...barras.map((b) => b.visitantes)));
  const lido = barras.find((b) => b.data === marcado);

  return (
    <section className="mm-visitas" aria-label="Visitas do site">
      <div className="mm-visitas__topo">
        <h3>Visitas do site</h3>
        <div className="mm-visitas__periodo" role="group" aria-label="Período">
          {PERIODOS.map((p) => (
            <button key={p} type="button" aria-pressed={periodo === p} onClick={() => setPeriodo(p)}>
              {p} dias
            </button>
          ))}
        </div>
        {atualizar}
      </div>
      {falha ? <p className="mm-ajuda mm-ajuda--erro" role="alert">{falha}</p> : null}

      <div className="mm-estatisticas">
        <div><strong>{num(hoje?.visitantes ?? 0)}</strong><span>Visitantes hoje</span></div>
        <div><strong>{num(hoje?.vistas ?? 0)}</strong><span>Páginas vistas hoje</span></div>
        <div><strong>{num(resumo.pessoasNoMes)}</strong><span>Pessoas neste mês</span></div>
        <div><strong>{num(Math.round(visitantes / Math.max(1, medidos)))}</strong><span>Média de visitantes por dia</span></div>
      </div>

      {!resumo.dias.length ? (
        <p className="mm-ajuda">Nenhuma visita contada ainda. A contagem começa quando esta novidade entra no ar; visitas anteriores não aparecem.</p>
      ) : (
        <>
          <div className="mm-visitas__cartao">
            <h4>Visitantes por dia</h4>
            <p className="mm-visitas__leitura" aria-live="polite">
              {lido
                ? `${diaLongo(lido.data)}: ${lido.data < primeiro ? "ainda sem contagem" : `${plural(lido.visitantes, "visitante", "visitantes")}, ${plural(lido.vistas, "página vista", "páginas vistas")}`}`
                : "Passe o mouse ou toque numa barra para ver o dia."}
            </p>
            <div className="mm-visitas__grafico" onPointerLeave={(e) => e.pointerType === "mouse" && setMarcado(null)}>
              <span className="mm-visitas__eixo" style={{ bottom: "100%" }}>{num(maximo)}</span>
              <span className="mm-visitas__eixo" style={{ bottom: "50%" }}>{num(maximo / 2)}</span>
              <div className="mm-visitas__barras" data-dias={periodo}>
                {barras.map((b) => (
                  <button
                    key={b.data}
                    type="button"
                    aria-label={`${diaLongo(b.data)}: ${plural(b.visitantes, "visitante", "visitantes")}`}
                    data-marcado={marcado === b.data || undefined}
                    onPointerEnter={() => setMarcado(b.data)}
                    onFocus={() => setMarcado(b.data)}
                    onClick={() => setMarcado(b.data)}
                  >
                    <i style={{ height: `${(b.visitantes / maximo) * 100}%` }} />
                  </button>
                ))}
              </div>
            </div>
            <div className="mm-visitas__datas">
              <span>{diaCurto(datas[0]!)}</span>
              <span>{diaCurto(datas[Math.floor(datas.length / 2)]!)}</span>
              <span>hoje</span>
            </div>
          </div>

          <div className="mm-visitas__colunas">
            <div className="mm-visitas__cartao">
              <h4>Páginas mais acessadas</h4>
              <p className="mm-visitas__leitura">{plural(vistas, "página vista", "páginas vistas")} em {periodo} dias</p>
              <ol className="mm-visitas__lista">
                {(todas ? paginas : paginas.slice(0, 10)).map(([caminho, v]) => (
                  <li key={caminho}>
                    <a href={caminho} target="_blank" rel="noopener">{caminho === "/" ? "Página inicial" : (resumo.titulos[caminho] ?? caminho)}</a>
                    <b>{num(v)}</b>
                    <i style={{ width: `${(v / paginas[0]![1]) * 100}%` }} />
                  </li>
                ))}
              </ol>
              {paginas.length > 10 ? (
                <button type="button" className="mm-botao" aria-expanded={todas} onClick={() => setTodas(!todas)}>
                  {todas ? "Mostrar só as 10 primeiras" : `Ver todas as ${paginas.length} páginas`}
                </button>
              ) : null}
            </div>
            <div className="mm-visitas__cartao">
              <h4>De onde as pessoas vêm</h4>
              <p className="mm-visitas__leitura">
                {visitantes ? `${Math.round((celular / visitantes) * 100)}% pelo celular, ${100 - Math.round((celular / visitantes) * 100)}% por computador ou tablet` : "Sem visitantes no período"}
              </p>
              <ol className="mm-visitas__lista">
                {origens.map(([o, v]) => (
                  <li key={o}>
                    <span>{NOMES_DAS_ORIGENS[o] ?? o}</span>
                    <b>{num(v)}</b>
                    <i style={{ width: `${(v / origens[0]![1]) * 100}%` }} />
                  </li>
                ))}
              </ol>
            </div>
          </div>
          <p className="mm-ajuda">
            Contagem desde {diaCurto(primeiro)}. Cada navegador vale um visitante por dia: a mesma pessoa no celular e no computador conta duas vezes.
          </p>
        </>
      )}
    </section>
  );
}
