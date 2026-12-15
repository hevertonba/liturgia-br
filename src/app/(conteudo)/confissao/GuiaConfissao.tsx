"use client";

import { useEffect, useId, useRef, useState } from "react";
import { EXAME, type Perfil } from "./exame";

// Guia de Confissão em quatro passos: preparação, estado de vida, exame de consciência e
// roteiro para o confessionário. Reescreve os scripts do Blogger (abrirPasso, avancarPara,
// selecionarPerfil, atualizarRoteiro, mudarAto, limparTudo) com estado React.
//
// Privacidade: o que a pessoa marca fica só na memória desta aba. Nada é gravado no
// aparelho nem enviado a lugar nenhum; fechar ou recarregar a página apaga tudo.

const PASSOS = ["Preparação Espiritual", "Estado de Vida", "Exame de Consciência", "No Confessionário"];
const NUMERAIS = ["I", "II", "III", "IV"];

const PERFIS: { id: Perfil; rotulo: string; icone: string }[] = [
  { id: "solteiro", rotulo: "Solteiro(a)", icone: "fas fa-user" },
  { id: "casado", rotulo: "Casado(a)", icone: "fas fa-ring" },
  { id: "jovem", rotulo: "Jovem / Adolescente", icone: "fas fa-child-reaching" },
];

const ATOS = {
  curto: {
    rotulo: "Ato de Contrição (fórmula curta)",
    texto:
      "Meu Deus, eu me arrependo de todo o coração de todos os meus pecados e os detesto, porque ofendi a Vós, sumo bem, digno de ser amado sobre todas as coisas. Proponho firmemente, com a ajuda da Vossa graça, não mais pecar e fugir das ocasiões de pecado. Amém.",
  },
  tradicional: {
    rotulo: "Ato de Contrição (tradicional)",
    texto:
      "Senhor meu Jesus Cristo, Deus e homem verdadeiro, Criador e Redentor meu: pesa-me de todo o meu coração de Vos ter ofendido. Pesa-me também de ter merecido o Inferno; e proponho firmemente emendar-me e nunca mais Vos ofender. Amém.",
  },
} as const;

const visivel = (publico: string[], perfil: Perfil | null) =>
  publico.includes("todos") || (perfil !== null && publico.includes(perfil));

export function GuiaConfissao() {
  const [aberto, setAberto] = useState(0);
  const [liberado, setLiberado] = useState(0);
  const [perfil, setPerfil] = useState<Perfil | null>(null);
  const [marcados, setMarcados] = useState<Set<string>>(() => new Set());
  const [ato, setAto] = useState<keyof typeof ATOS>("curto");
  const [aviso, setAviso] = useState("");
  const blocos = useRef<(HTMLElement | null)[]>([]);
  const rolar = useRef(false);
  const id = useId();

  // Depois de trocar de passo, leva o bloco aberto ao topo (como no original)
  useEffect(() => {
    if (!rolar.current) return;
    rolar.current = false;
    blocos.current[aberto]?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [aberto]);

  useEffect(() => {
    if (!aviso) return;
    const t = window.setTimeout(() => setAviso(""), 3000);
    return () => window.clearTimeout(t);
  }, [aviso]);

  function abrir(n: number) {
    if (n > liberado) return;
    rolar.current = true;
    setAberto(n);
  }
  function avancar(n: number) {
    setLiberado((l) => Math.max(l, n));
    rolar.current = true;
    setAberto(n);
  }
  function escolherPerfil(p: Perfil) {
    setPerfil(p);
    // Desmarca o que deixou de valer para o novo estado de vida
    const validos = new Set(EXAME.filter((g) => visivel(g.publico, p)).flatMap((g) => g.itens));
    setMarcados((m) => new Set([...m].filter((i) => validos.has(i))));
  }
  function alternar(item: string) {
    setMarcados((m) => {
      const n = new Set(m);
      if (n.has(item)) n.delete(item);
      else n.add(item);
      return n;
    });
  }
  function limparTudo() {
    setMarcados(new Set());
    setPerfil(null);
    setLiberado(0);
    setAto("curto");
    rolar.current = true;
    setAberto(0);
    setAviso("Dados apagados em paz.");
  }

  const roteiro = EXAME.filter((g) => visivel(g.publico, perfil)).flatMap((g) => g.itens.filter((i) => marcados.has(i)));
  const progresso = ((aberto + 1) / PASSOS.length) * 100;

  return (
    <div className="guia-confissao">
      <div
        className="guia-confissao__progresso"
        role="progressbar"
        aria-label="Progresso do guia"
        aria-valuemin={1}
        aria-valuemax={PASSOS.length}
        aria-valuenow={aberto + 1}
        aria-valuetext={`Passo ${aberto + 1} de ${PASSOS.length}: ${PASSOS[aberto]}`}
      >
        <span style={{ width: `${progresso}%` }} />
      </div>

      {PASSOS.map((titulo, n) => {
        const ativo = n === aberto;
        const bloqueado = n > liberado;
        return (
          <section
            key={titulo}
            ref={(el) => {
              blocos.current[n] = el;
            }}
            className={["passo-bloco", ativo && "is-ativo", bloqueado && "is-bloqueado"].filter(Boolean).join(" ")}
            aria-labelledby={`${id}-cab-${n}`}
          >
            <h2 className="passo-bloco__titulo">
              <button
                type="button"
                id={`${id}-cab-${n}`}
                className="passo-bloco__cabecalho"
                aria-expanded={ativo}
                aria-controls={`${id}-corpo-${n}`}
                aria-disabled={bloqueado || undefined}
                onClick={() => abrir(n)}
              >
                <span className="passo-bloco__numero" aria-hidden="true">
                  {NUMERAIS[n]}
                </span>
                <span className="passo-bloco__nome">{titulo}</span>
                <i className={bloqueado ? "fas fa-lock" : "fas fa-chevron-down"} aria-hidden="true" />
                {bloqueado ? <span className="sr-only"> (conclua o passo anterior)</span> : null}
              </button>
            </h2>
            <div id={`${id}-corpo-${n}`} className="passo-bloco__corpo" hidden={!ativo}>
              {n === 0 && (
                <>
                  <p className="guia-confissao__nota">Coloque-se na presença de Deus e reze antes de iniciar o seu exame.</p>
                  <blockquote className="texto-fala texto-fala--oracao">
                    “Senhor, iluminai a minha mente para que eu conheça os meus pecados; e tocai o meu coração para que eu me arrependa
                    sinceramente deles e os confesse com humildade. Vinde, Espírito Santo.”
                  </blockquote>
                  <div className="guia-confissao__acoes guia-confissao__acoes--centro">
                    <button type="button" className="btn-avancar" onClick={() => avancar(1)}>
                      Amém. Iniciar <i className="fas fa-arrow-right" aria-hidden="true" />
                    </button>
                  </div>
                </>
              )}

              {n === 1 && (
                <>
                  <p>
                    Para que o exame de consciência seja preciso, selecione o seu estado de vida atual. As perguntas serão adaptadas à sua
                    realidade.
                  </p>
                  <div className="perfil-grid" role="radiogroup" aria-label="Estado de vida">
                    {PERFIS.map((p) => (
                      <button
                        key={p.id}
                        type="button"
                        role="radio"
                        aria-checked={perfil === p.id}
                        className={perfil === p.id ? "perfil-card is-selecionado" : "perfil-card"}
                        onClick={() => escolherPerfil(p.id)}
                      >
                        <i className={p.icone} aria-hidden="true" />
                        {p.rotulo}
                      </button>
                    ))}
                  </div>
                  {perfil ? (
                    <div className="guia-confissao__acoes">
                      <button type="button" className="btn-avancar" onClick={() => avancar(2)}>
                        Ir para o exame <i className="fas fa-arrow-right" aria-hidden="true" />
                      </button>
                    </div>
                  ) : null}
                </>
              )}

              {n === 2 && (
                <>
                  <p className="instrucao guia-confissao__nota">
                    Revise sua vida com honestidade. Se um pecado for grave (mortal), lembre-se de informar ao padre aproximadamente quantas
                    vezes o cometeu.
                  </p>
                  {EXAME.filter((g) => visivel(g.publico, perfil)).map((g) => (
                    <fieldset key={g.titulo} className="mandamento-grupo">
                      <legend className="mandamento-titulo">{g.titulo}</legend>
                      {g.itens.map((item) => (
                        <label key={item} className="check-item">
                          <input type="checkbox" checked={marcados.has(item)} onChange={() => alternar(item)} />
                          <span>{item}</span>
                        </label>
                      ))}
                    </fieldset>
                  ))}
                  <div className="guia-confissao__acoes">
                    <span className="guia-confissao__contagem" aria-live="polite">
                      {marcados.size === 0 ? "Nenhum item marcado" : marcados.size === 1 ? "1 item marcado" : `${marcados.size} itens marcados`}
                    </span>
                    <button type="button" className="btn-avancar" onClick={() => avancar(3)}>
                      Concluir e ver roteiro <i className="fas fa-arrow-right" aria-hidden="true" />
                    </button>
                  </div>
                </>
              )}

              {n === 3 && (
                <>
                  <p>Leve este roteiro com você. Siga os passos diante do sacerdote.</p>
                  <div className="fala-bloco">
                    <span className="instrucao">Ajoelhe-se e faça o Sinal da Cruz:</span>
                    <span className="ator ator--penitente">Você:</span>
                    <div className="texto-fala">
                      “Em nome do Pai, e do Filho, e do Espírito Santo. Amém.
                      <br />
                      <br />
                      Abençoai-me, Padre, porque pequei. Minha última confissão foi há [diga o tempo]. Meu estado de vida é{" "}
                      {perfil ? `[${PERFIS.find((p) => p.id === perfil)!.rotulo.toLowerCase()}]` : "[casado/solteiro]"}. Desde então, estes são
                      os meus pecados:”
                    </div>
                  </div>
                  <div className="caixa-pecados">
                    {roteiro.length ? (
                      <ul>
                        {roteiro.map((i) => (
                          <li key={i}>{i}</li>
                        ))}
                      </ul>
                    ) : (
                      <p>Nenhum pecado específico foi marcado.</p>
                    )}
                  </div>
                  <div className="fala-bloco">
                    <span className="ator ator--penitente">Você conclui a acusação:</span>
                    <div className="texto-fala">
                      “Acuso-me destes pecados, dos que me esqueci e de todos os da minha vida passada. Peço a penitência e a absolvição.”
                    </div>
                  </div>
                  <div className="fala-bloco">
                    <span className="ator ator--padre">O Sacerdote:</span>
                    <div className="texto-fala texto-fala--padre">Dará o conselho espiritual e indicará a penitência.</div>
                  </div>
                  <div className="fala-bloco">
                    <span className="instrucao">Bata levemente no peito para o Ato de Contrição:</span>
                    <label className="ator ator--penitente" htmlFor={`${id}-ato`}>
                      Você:
                    </label>
                    <select id={`${id}-ato`} className="seletor-ato" value={ato} onChange={(e) => setAto(e.target.value as keyof typeof ATOS)}>
                      {Object.entries(ATOS).map(([chave, a]) => (
                        <option key={chave} value={chave}>
                          {a.rotulo}
                        </option>
                      ))}
                    </select>
                    <div className="texto-fala texto-fala--ato" aria-live="polite">
                      “{ATOS[ato].texto}”
                    </div>
                  </div>
                  <div className="fala-bloco">
                    <span className="ator ator--padre">A Absolvição Sagrada:</span>
                    <div className="texto-fala texto-fala--absolvicao">
                      “Deus, Pai de misericórdia… Eu te absolvo dos teus pecados, em nome do Pai, e do Filho, e do Espírito Santo.”
                    </div>
                  </div>
                  <div className="fala-bloco fala-bloco--final">
                    <p className="instrucao">
                      Por questão de sigilo e paz de consciência, apague seus dados após sair do confessionário.
                    </p>
                    <button type="button" className="btn-avancar btn-destruir" onClick={limparTudo}>
                      <i className="fas fa-trash-can" aria-hidden="true" /> Destruir roteiro e sair
                    </button>
                  </div>
                </>
              )}
            </div>
          </section>
        );
      })}

      <div className={aviso ? "guia-confissao__aviso is-visivel" : "guia-confissao__aviso"} role="status">
        {aviso}
      </div>
    </div>
  );
}
