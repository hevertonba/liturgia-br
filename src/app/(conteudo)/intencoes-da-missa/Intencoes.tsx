"use client";

import { useId, useState, type FormEvent } from "react";
import { useArmazenado } from "@/lib/armazenamento";

// Folha de intenções para a Santa Missa. No Blogger, os nomes iam para a folha com innerHTML
// (um nome com "<" quebrava a página e permitia injetar código) e um onclick montado em texto.
// Aqui tudo é estado React; os dados ficam só neste navegador (localStorage), como no original.

const CATEGORIAS = ["Falecidos", "Saúde", "Ações de Graças"] as const;
type Categoria = (typeof CATEGORIAS)[number];
type Nome = { id: string; nome: string; obs: string };
type Lista = Record<Categoria, Nome[]>;

const TITULOS = [
  { valor: "Intenções para a Santa Missa", rotulo: "Ordinária" },
  { valor: "Missa “Pro Populo”", rotulo: "Pro Populo" },
  { valor: "Missa de Exéquias", rotulo: "Exéquias" },
];
const CORES = [
  { valor: "#000000", rotulo: "Preto" },
  { valor: "#8a0b0b", rotulo: "Vermelho" },
  { valor: "#2d5a27", rotulo: "Verde" },
  { valor: "#9c7a35", rotulo: "Dourado" },
];
// Brasão da Santa Sé (Wikimedia Commons, domínio público). O endereço do original deixou de existir.
const BRASAO_PADRAO = "https://commons.wikimedia.org/wiki/Special:FilePath/Coat_of_arms_of_the_Holy_See.svg?width=240";

type Timbre = { paroquia: string; diocese: string; cidade: string; cor: string; brasao1: string; brasao2: string; rodape: string };
type Missa = { titulo: string; data: string; hora: string };

const LISTA_VAZIA: Lista = { Falecidos: [], Saúde: [], "Ações de Graças": [] };
const TIMBRE_PADRAO: Timbre = { paroquia: "", diocese: "", cidade: "", cor: "#000000", brasao1: BRASAO_PADRAO, brasao2: "", rodape: "" };

/** Só endereços http(s) viram <img src>: nada de "javascript:" ou "data:" vindos do formulário. */
const imagemSegura = (url: string) => (/^https?:\/\/\S+$/i.test(url.trim()) ? url.trim() : "");
const dataBR = (iso: string) => iso.split("-").reverse().join("/");

export function Intencoes() {
  const [lista, setLista] = useArmazenado<Lista>("liturgia:intencoes:nomes", LISTA_VAZIA);
  const [timbre, setTimbre] = useArmazenado<Timbre>("liturgia:intencoes:timbre", TIMBRE_PADRAO);
  const [missa, setMissa] = useState<Missa>({ titulo: TITULOS[0].valor, data: "", hora: "" });
  const [novo, setNovo] = useState<{ categoria: Categoria; nomes: string; obs: string }>({ categoria: "Falecidos", nomes: "", obs: "" });
  const id = useId();

  const t = { ...TIMBRE_PADRAO, ...timbre };
  const campoTimbre = (k: keyof Timbre) => ({
    id: `${id}-${k}`,
    value: t[k],
    onChange: (e: { target: { value: string } }) => setTimbre((a) => ({ ...TIMBRE_PADRAO, ...a, [k]: e.target.value })),
  });

  function lancar(e: FormEvent) {
    e.preventDefault();
    const nomes = novo.nomes
      .split(",")
      .map((n) => n.trim())
      .filter(Boolean);
    if (!nomes.length) return;
    setLista((l) => ({
      ...LISTA_VAZIA,
      ...l,
      [novo.categoria]: [...(l[novo.categoria] ?? []), ...nomes.map((nome) => ({ id: crypto.randomUUID(), nome, obs: novo.obs.trim() }))],
    }));
    setNovo((n) => ({ ...n, nomes: "", obs: "" }));
  }
  const remover = (c: Categoria, idNome: string) => setLista((l) => ({ ...LISTA_VAZIA, ...l, [c]: (l[c] ?? []).filter((n) => n.id !== idNome) }));
  function limparTudo() {
    if (window.confirm("Apagar todos os nomes lançados? Esta ação não pode ser desfeita.")) setLista(LISTA_VAZIA);
  }

  const total = CATEGORIAS.reduce((n, c) => n + (lista[c]?.length ?? 0), 0);
  const b1 = imagemSegura(t.brasao1);
  const b2 = imagemSegura(t.brasao2);

  return (
    <div className="intencoes">
      <div className="intencoes__painel">
        <section aria-labelledby={`${id}-timbre`}>
          <h2 id={`${id}-timbre`}>Timbre da paróquia</h2>
          <div className="intencoes__campos">
            <label htmlFor={`${id}-paroquia`}>
              Paróquia
              <input {...campoTimbre("paroquia")} placeholder="Ex.: Paróquia Santo Antônio" />
            </label>
            <label htmlFor={`${id}-diocese`}>
              Diocese
              <input {...campoTimbre("diocese")} placeholder="Ex.: Diocese de Barra" />
            </label>
            <label htmlFor={`${id}-cidade`}>
              Cidade/UF
              <input {...campoTimbre("cidade")} placeholder="Ex.: Ibotirama - BA" />
            </label>
            <label htmlFor={`${id}-cor`}>
              Cor do timbre
              <select {...campoTimbre("cor")}>
                {CORES.map((c) => (
                  <option key={c.valor} value={c.valor}>
                    {c.rotulo}
                  </option>
                ))}
              </select>
            </label>
            <label htmlFor={`${id}-brasao1`}>
              Brasão à esquerda (endereço da imagem)
              <input {...campoTimbre("brasao1")} type="url" inputMode="url" placeholder="https://…" />
            </label>
            <label htmlFor={`${id}-brasao2`}>
              Brasão à direita (endereço da imagem)
              <input {...campoTimbre("brasao2")} type="url" inputMode="url" placeholder="https://… (opcional)" />
            </label>
            <label htmlFor={`${id}-rodape`} className="intencoes__largo">
              Rodapé (endereço da paróquia)
              <input {...campoTimbre("rodape")} placeholder="Rua, número, bairro — telefone" />
            </label>
          </div>
        </section>

        <section aria-labelledby={`${id}-missa`}>
          <h2 id={`${id}-missa`}>Dados da Missa</h2>
          <div className="intencoes__campos">
            <label htmlFor={`${id}-titulo`}>
              Celebração
              <select id={`${id}-titulo`} value={missa.titulo} onChange={(e) => setMissa((m) => ({ ...m, titulo: e.target.value }))}>
                {TITULOS.map((o) => (
                  <option key={o.valor} value={o.valor}>
                    {o.rotulo}
                  </option>
                ))}
              </select>
            </label>
            <label htmlFor={`${id}-data`}>
              Data
              <input id={`${id}-data`} type="date" value={missa.data} onChange={(e) => setMissa((m) => ({ ...m, data: e.target.value }))} />
            </label>
            <label htmlFor={`${id}-hora`}>
              Hora
              <input id={`${id}-hora`} type="time" value={missa.hora} onChange={(e) => setMissa((m) => ({ ...m, hora: e.target.value }))} />
            </label>
          </div>
        </section>

        <section aria-labelledby={`${id}-nomes`}>
          <h2 id={`${id}-nomes`}>Lançar nomes</h2>
          <form className="intencoes__lancar" onSubmit={lancar}>
            <label htmlFor={`${id}-categoria`}>
              Intenção
              <select id={`${id}-categoria`} value={novo.categoria} onChange={(e) => setNovo((n) => ({ ...n, categoria: e.target.value as Categoria }))}>
                {CATEGORIAS.map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            </label>
            <label htmlFor={`${id}-nomes-campo`}>
              Nomes (separe por vírgula)
              <input id={`${id}-nomes-campo`} value={novo.nomes} onChange={(e) => setNovo((n) => ({ ...n, nomes: e.target.value }))} placeholder="Ex.: Maria José, João Pedro" />
            </label>
            <label htmlFor={`${id}-obs`}>
              Observação curta
              <input id={`${id}-obs`} value={novo.obs} maxLength={60} onChange={(e) => setNovo((n) => ({ ...n, obs: e.target.value }))} placeholder="Ex.: 7º dia" />
            </label>
            <button type="submit" className="ed-botao">
              Lançar
            </button>
          </form>

          {total ? (
            <div className="intencoes__lista">
              {CATEGORIAS.filter((c) => lista[c]?.length).map((c) => (
                <div key={c}>
                  <h3>
                    {c} <span>({lista[c].length})</span>
                  </h3>
                  <ul>
                    {lista[c].map((n) => (
                      <li key={n.id}>
                        <span>
                          {n.nome}
                          {n.obs ? <small> ({n.obs})</small> : null}
                        </span>
                        <button type="button" onClick={() => remover(c, n.id)} aria-label={`Remover ${n.nome}`}>
                          ✕
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
              <button type="button" className="intencoes__limpar" onClick={limparTudo}>
                Apagar todos os nomes
              </button>
            </div>
          ) : (
            <p className="intencoes__vazio">Nenhum nome lançado ainda.</p>
          )}
        </section>

        <button type="button" className="ed-botao intencoes__imprimir" onClick={() => window.print()}>
          <i className="fas fa-print" aria-hidden="true" /> Gerar PDF / imprimir
        </button>
        <p className="intencoes__nota">Os nomes e o timbre ficam salvos somente neste navegador, para a próxima Missa. Nada é enviado ao Liturgia.br.</p>
      </div>

      <div className="intencoes__previa" aria-label="Prévia da folha">
        <div className="folha" id="folha-intencoes">
          <header className="folha__timbre" style={{ color: t.cor, borderColor: t.cor }}>
            <div className="folha__brasao">
              {/* eslint-disable-next-line @next/next/no-img-element -- endereço escolhido pela paróquia */}
              {b1 ? <img src={b1} alt="" referrerPolicy="no-referrer" /> : null}
            </div>
            <div className="folha__cabecalho">
              <p className="folha__diocese">{t.diocese || "Diocese"}</p>
              <p className="folha__paroquia">{t.paroquia || "Nome da Paróquia"}</p>
              <p className="folha__cidade">{t.cidade || "Cidade - UF"}</p>
            </div>
            <div className="folha__brasao">
              {/* eslint-disable-next-line @next/next/no-img-element -- endereço escolhido pela paróquia */}
              {b2 ? <img src={b2} alt="" referrerPolicy="no-referrer" /> : null}
            </div>
          </header>
          <div className="folha__titulo">
            <p className="folha__celebracao">{missa.titulo}</p>
            <p className="folha__data">{missa.data ? `Missa de ${dataBR(missa.data)} às ${missa.hora || "00:00"}` : "Missa de __/__/____ às __:__"}</p>
          </div>
          {CATEGORIAS.filter((c) => lista[c]?.length).map((c) => (
            <div key={c} className="folha__bloco">
              <p className="folha__categoria">{c}</p>
              <p className="folha__nomes">
                {lista[c].map((n, i) => (
                  <span key={n.id}>
                    {n.nome}
                    {n.obs ? <small> ({n.obs})</small> : null}
                    {i === lista[c].length - 1 ? "." : "; "}
                  </span>
                ))}
              </p>
            </div>
          ))}
          <footer className="folha__rodape">
            {t.rodape ? (
              <>
                {t.rodape}
                <br />
              </>
            ) : null}
            <strong>Ad Maiorem Dei Gloriam</strong>
          </footer>
        </div>
      </div>
    </div>
  );
}
