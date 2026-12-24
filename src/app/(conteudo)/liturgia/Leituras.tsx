import { Fragment } from "react";
import type { Bloco } from "@/components/audio/Narrador";
import { paragrafos, textoCorrido, type Celebracao, type Leitura, type Opcao } from "@/lib/liturgia-diaria";

type Ouvir = (chave: string, blocos: Bloco[]) => void;
type Voz = { falando: string | null; ouvir?: Ouvir };

/** Leitura em voz alta: título, texto sem números de versículo e a conclusão própria. */
export function blocosDaLeitura(l: Leitura, op: Opcao): Bloco[] {
  const texto = textoCorrido(op.texto);
  const blocos: Bloco[] = [{ texto: `${op.titulo && l.tipo !== "salmo" ? op.titulo.replace(/✠/g, "") : l.rotulo}.`, pausa: 700 }];
  if (op.refrao) blocos.push({ texto: op.refrao, pausa: 600 });
  if (texto) blocos.push({ texto, pausa: 700 });
  if (l.tipo === "salmo" && op.refrao) blocos.push({ texto: op.refrao, pausa: 900 });
  if (l.tipo === "leitura") blocos.push({ texto: "Palavra do Senhor.", pausa: 1200 });
  if (l.tipo === "evangelho") blocos.push({ texto: "Palavra da Salvação.", pausa: 1200 });
  return blocos;
}

function BotaoOuvir({ chave, nome, blocos, falando, ouvir }: Voz & { chave: string; nome: string; blocos: () => Bloco[] }) {
  if (!ouvir) return null;
  const ativo = falando === chave;
  return (
    <button type="button" className="ld-ouvir" aria-pressed={ativo} aria-label={`${ativo ? "Parar" : "Ouvir"}: ${nome}`} onClick={() => ouvir(chave, blocos())}>
      <i className={`fas ${ativo ? "fa-stop" : "fa-play"}`} aria-hidden="true" /> {ativo ? "Parar" : "Ouvir"}
    </button>
  );
}

function Texto({ texto, salmo = false }: { texto: string; salmo?: boolean }) {
  return (
    <div className={salmo ? "ld-texto ld-texto--salmo" : "ld-texto"}>
      {paragrafos(texto).map((p, i) => (
        <p key={i}>
          {p.map((t, j) => (
            <Fragment key={j}>
              {t.versiculo ? <sup>{t.versiculo}</sup> : null}
              {t.texto}
            </Fragment>
          ))}
        </p>
      ))}
    </div>
  );
}

const V = () => <b className="ld-r">℣.</b>;
const R = () => <b className="ld-r">℟.</b>;

export function Leituras({ leituras, falando, ouvir }: Voz & { leituras: Leitura[] }) {
  if (!leituras.length) return <p className="ld-estado">Nenhuma leitura disponível para esta data.</p>;
  return leituras.map((l, i) => (
    <article key={`${l.rotulo}-${i}`} className={`ld-parte ld-parte--${l.tipo}`}>
      {l.opcoes.map((op, j) => {
        const paixao = /^paix[aã]o/i.test(op.titulo ?? "");
        const evangelista = /segundo\s+(.+)$/i.exec((op.titulo ?? "").replace(/✠/g, "").trim())?.[1];
        return (
          <Fragment key={j}>
            {j > 0 ? <p className="ld-ou">ou</p> : null}
            <header className="ld-parte__topo">
              <div>
                <h2>{l.rotulo}</h2>
                <p>
                  {l.tipo === "leitura" || l.tipo === "evangelho" ? <span className="ld-titulo">{op.titulo}</span> : null}
                  {op.referencia ? <span className="ld-ref">{op.referencia}</span> : null}
                </p>
              </div>
              <BotaoOuvir chave={`${i}-${j}`} nome={l.rotulo} blocos={() => blocosDaLeitura(l, op)} falando={falando} ouvir={ouvir} />
            </header>
            {l.tipo === "evangelho" && !paixao ? (
              <p className="ld-dialogo">
                <V /> O Senhor esteja convosco.
                <br />
                <R /> Ele está no meio de nós.
                <br />
                <V /> Proclamação do Evangelho de Jesus Cristo <b className="ld-r">✠</b>
                {evangelista ? ` segundo ${evangelista}` : ""}.
                <br />
                <R /> Glória a vós, Senhor.
              </p>
            ) : null}
            {op.refrao ? (
              <p className="ld-refrao">
                <R /> {op.refrao}
              </p>
            ) : null}
            <Texto texto={op.texto} salmo={l.tipo === "salmo" || l.tipo === "aclamacao"} />
            {l.tipo === "leitura" ? (
              <p className="ld-conclusao">
                <V /> Palavra do Senhor.
                <br />
                <R /> Graças a Deus.
              </p>
            ) : null}
            {l.tipo === "evangelho" ? (
              <p className="ld-conclusao">
                <V /> Palavra da Salvação.
                <br />
                <R /> Glória a vós, Senhor.
              </p>
            ) : null}
          </Fragment>
        );
      })}
    </article>
  ));
}

export function Missal({ celebracao, falando, ouvir }: Voz & { celebracao: Celebracao }) {
  const { oracoes: o, antifonas: a } = celebracao;
  const partes = [
    { titulo: "Antífona de Entrada", texto: a.entrada, antifona: true },
    { titulo: "Oração da Coleta", texto: o.coleta },
    { titulo: "Oração sobre as Oferendas", texto: o.oferendas },
    { titulo: "Antífona da Comunhão", texto: a.comunhao, antifona: true },
    { titulo: "Oração depois da Comunhão", texto: o.comunhao },
    ...(o.extras ?? []),
  ].filter((p): p is { titulo: string; texto: string; antifona?: boolean } => !!p.texto?.trim());
  if (!partes.length) return <p className="ld-estado">As orações desta celebração não estão disponíveis.</p>;
  return partes.map((p, i) => (
    <article key={i} className={`ld-parte${p.antifona ? " ld-parte--antifona" : ""}`}>
      <header className="ld-parte__topo">
        <h2>{p.titulo}</h2>
        <BotaoOuvir chave={`missal-${i}`} nome={p.titulo} blocos={() => [{ texto: `${p.titulo}.`, pausa: 500 }, { texto: textoCorrido(p.texto) }]} falando={falando} ouvir={ouvir} />
      </header>
      <Texto texto={p.texto} />
    </article>
  ));
}
