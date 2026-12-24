import Link from "@/components/site/LinkInterno";
import type { Grau, InfoDoDia } from "@/lib/liturgia-diaria";
import { ORACOES, sugerirOracao, sugerirPrefacio } from "@/lib/liturgia-sugestoes";

export function Eucaristica({ data, info, liturgia, grau, cor }: { data: Date; info: InfoDoDia; liturgia: string; grau: Grau; cor: string }) {
  const prefacio = sugerirPrefacio(info, liturgia, data);
  const { oracao, motivo } = sugerirOracao(info, grau);
  const semMissa = prefacio.categoria === "Sexta-feira Santa";
  return (
    <div className="ld-eucaristica">
      <p className="ed-lead">Sugestão indicativa, pelo tempo litúrgico e pelo grau da celebração. A escolha é sempre do celebrante, conforme o Missal Romano.</p>
      <div className="ld-sugestao">
        {semMissa ? null : (
          <section>
            <p className="ld-rotulo">Oração Eucarística sugerida</p>
            <h2>{oracao.nome}</h2>
            <p className="ld-sub">{oracao.subtitulo}</p>
            <p>{motivo}</p>
            <Link className="ed-botao" href={oracao.href}>
              Abrir o texto
            </Link>
          </section>
        )}
        <section>
          <p className="ld-rotulo">Prefácio sugerido · {prefacio.categoria}</p>
          <h2>{prefacio.nome}</h2>
          <p className="ld-sub">
            {info.nomeDoTempo} · {cor}
          </p>
          <p>{prefacio.motivo}</p>
          {semMissa ? null : (
            <Link className="ed-botao ed-botao--secundario" href="/prefacio">
              Ver os prefácios
            </Link>
          )}
        </section>
      </div>
      <h2>Todas as Orações Eucarísticas</h2>
      <div className="ld-lista">
        {ORACOES.map((o) => (
          <details key={o.id}>
            <summary>
              <span>
                <b>{o.nome}</b>
                <small>{o.subtitulo}</small>
              </span>
              {o.id === oracao.id && !semMissa ? <em>Sugerida</em> : null}
            </summary>
            <div>
              <p>{o.desc}</p>
              <p>
                <strong>Uso indicado:</strong> {o.uso}.
              </p>
              <p className="ld-marcadores">{o.caracteristicas.join(" · ")}</p>
              <Link href={o.href}>Abrir o texto</Link>
            </div>
          </details>
        ))}
      </div>
    </div>
  );
}
