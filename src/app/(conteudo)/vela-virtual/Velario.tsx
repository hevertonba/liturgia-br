"use client";

import { useDeferredValue, useEffect, useId, useRef, useState, type FormEvent } from "react";
import { semAcento } from "@/lib/texto";
import { LIMITES, UFS, type Vela } from "@/lib/velas";

// Velário Virtual: o script do Blogger (SDK do Firebase no navegador, cartões montados com
// createElement, janelas próprias) virou estado React; leitura e gravação passam por /api/velas.

const ATUALIZAR_A_CADA = 30_000;

function haQuanto(acesa: number, agora: number) {
  const s = Math.max(0, Math.floor((agora - acesa) / 1000));
  if (s < 60) return "Agora mesmo";
  const min = Math.floor(s / 60);
  if (min < 60) return min === 1 ? "Há 1 minuto" : `Há ${min} minutos`;
  const h = Math.floor(min / 60);
  if (h < 24) return h === 1 ? "Há 1 hora" : `Há ${h} horas`;
  const d = Math.floor(h / 24);
  return d === 1 ? "Ontem" : `Há ${d} dias`;
}
const lugar = (v: Vela) => [v.cidade, v.uf].filter(Boolean).join(" • ");

function Chama({ acesa = true }: { acesa?: boolean }) {
  return (
    <div className="lv-vela" aria-hidden="true">
      <div className="lv-cera">
        <i className="lv-pavio" />
        <i className={acesa ? "lv-chama lv-chama--acesa" : "lv-chama"} />
      </div>
    </div>
  );
}

type Estado = { tipo: "carregando" } | { tipo: "erro" } | { tipo: "pronto"; velas: Vela[]; agora: number };

export function Velario() {
  const [estado, setEstado] = useState<Estado>({ tipo: "carregando" });
  const [busca, setBusca] = useState("");
  const termo = useDeferredValue(busca);
  const [detalhe, setDetalhe] = useState<Vela | null>(null);
  const [aviso, setAviso] = useState<string | null>(null);
  const formulario = useRef<HTMLDialogElement>(null);
  const janelaDetalhe = useRef<HTMLDialogElement>(null);
  const ids = useId();

  // Carrega e atualiza a cada 30 s enquanto a aba está visível (o original ouvia o banco em tempo real).
  useEffect(() => {
    const controle = new AbortController();
    const carregar = () =>
      fetch("/api/velas", { signal: controle.signal, cache: "no-store" })
        .then((r) => (r.ok ? (r.json() as Promise<{ velas: Vela[] }>) : Promise.reject(new Error(String(r.status)))))
        .then(({ velas }) => setEstado({ tipo: "pronto", velas, agora: Date.now() }))
        .catch(() => {
          if (!controle.signal.aborted) setEstado((e) => (e.tipo === "pronto" ? e : { tipo: "erro" }));
        });
    void carregar();
    const id = setInterval(() => document.visibilityState === "visible" && carregar(), ATUALIZAR_A_CADA);
    return () => {
      controle.abort();
      clearInterval(id);
    };
  }, []);

  useEffect(() => {
    if (!aviso) return;
    const t = setTimeout(() => setAviso(null), 3200);
    return () => clearTimeout(t);
  }, [aviso]);

  function abrirDetalhe(v: Vela) {
    setDetalhe(v);
    janelaDetalhe.current?.showModal();
  }

  const velas = estado.tipo === "pronto" ? estado.velas : [];
  const alvo = semAcento(termo.trim());
  const visiveis = alvo ? velas.filter((v) => semAcento(`${v.nome} ${v.cidade} ${v.uf} ${v.intencao}`).includes(alvo)) : velas;

  return (
    <>
      <p className="lv-total" aria-live="polite">
        <span aria-hidden="true">✦</span> Chamas iluminando o altar: <strong>{estado.tipo === "pronto" ? velas.length : "—"}</strong>
      </p>

      <section aria-labelledby={`${ids}-mural`} className="lv-mural">
        <div className="lv-cabeca">
          <div>
            <h2 id={`${ids}-mural`}>Orações confiadas ao altar</h2>
            <p>Una-se em oração às intenções da comunidade.</p>
          </div>
        </div>
        <div className="lv-controles">
          <label htmlFor={`${ids}-busca`} className="sr-only">
            Buscar velas
          </label>
          <input
            id={`${ids}-busca`}
            className="lv-busca"
            type="search"
            autoComplete="off"
            placeholder="Buscar por nome, cidade ou intenção…"
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
          />
          <button type="button" className="ed-botao" onClick={() => formulario.current?.showModal()}>
            <span aria-hidden="true">＋</span> Acender uma vela
          </button>
        </div>

        {estado.tipo === "carregando" ? (
          <p className="lv-vazio">
            <strong>Preparando o altar…</strong>Carregando as intenções da comunidade.
          </p>
        ) : estado.tipo === "erro" ? (
          <p className="lv-vazio" role="alert">
            <strong>Não foi possível carregar as velas</strong>Verifique sua conexão e tente novamente.
          </p>
        ) : !velas.length ? (
          <p className="lv-vazio">
            <strong>O velário está vazio</strong>Seja a primeira pessoa a acender uma luz e confiar sua intenção ao altar.
          </p>
        ) : !visiveis.length ? (
          <p className="lv-vazio">
            <strong>Nenhuma vela encontrada</strong>Tente buscar por outro nome, cidade ou palavra da intenção.
          </p>
        ) : (
          <ul className="lv-grade">
            {visiveis.map((v) => (
              <li key={v.id}>
                <button type="button" className="lv-cartao" onClick={() => abrirDetalhe(v)} aria-label={`Ver a intenção de ${v.nome || "um fiel"}`}>
                  <Chama />
                  <span className="lv-nome">{v.nome || "Intenção de oração"}</span>
                  <span className="lv-lugar">{lugar(v)}</span>
                  <span className="lv-intencao">“{v.intencao}”</span>
                  <span className="lv-quando">{haQuanto(v.acesa, estado.tipo === "pronto" ? estado.agora : v.acesa)}</span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>

      <FormularioVela
        janela={formulario}
        aoAcender={(nova) => {
          setEstado((e) => (e.tipo === "pronto" ? { ...e, velas: [nova, ...e.velas.filter((v) => v.id !== nova.id)] } : e));
          setAviso("Sua prece foi elevada ao altar.");
        }}
      />

      <dialog ref={janelaDetalhe} className="lv-janela lv-janela--detalhe" aria-labelledby={`${ids}-detalhe`} onClick={(e) => e.target === e.currentTarget && e.currentTarget.close()}>
        <button type="button" className="lv-fechar" onClick={() => janelaDetalhe.current?.close()} aria-label="Fechar">
          ×
        </button>
        {detalhe ? (
          <>
            <Chama />
            <h2 id={`${ids}-detalhe`}>{detalhe.nome || "Intenção de oração"}</h2>
            <p className="lv-lugar">{lugar(detalhe)}</p>
            <p className="lv-intencao-inteira">{detalhe.intencao}</p>
            {detalhe.acesa ? (
              <p className="lv-data">Vela acesa em {new Date(detalhe.acesa).toLocaleString("pt-BR", { dateStyle: "long", timeStyle: "short" })}</p>
            ) : null}
          </>
        ) : null}
      </dialog>

      <p className="lv-aviso" role="status" aria-live="polite" data-visivel={aviso ? "" : undefined}>
        {aviso}
      </p>
    </>
  );
}

function FormularioVela({ janela, aoAcender }: { janela: React.RefObject<HTMLDialogElement | null>; aoAcender: (v: Vela) => void }) {
  const [erro, setErro] = useState("");
  const [enviando, setEnviando] = useState(false);
  const ids = useId();

  async function enviar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const dados = Object.fromEntries(new FormData(form));
    if (!String(dados.nome).trim() || !String(dados.cidade).trim() || !dados.uf || !String(dados.intencao).trim()) {
      setErro("Preencha todos os campos para oferecer sua vela.");
      return;
    }
    setErro("");
    setEnviando(true);
    try {
      const r = await fetch("/api/velas", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(dados) });
      const resposta = (await r.json().catch(() => ({}))) as { vela?: Vela; erro?: string };
      if (!r.ok || !resposta.vela) throw new Error(resposta.erro ?? "Não foi possível acender a vela. Verifique sua conexão e tente novamente.");
      form.reset();
      janela.current?.close();
      aoAcender(resposta.vela);
    } catch (falha) {
      setErro(falha instanceof Error ? falha.message : "Não foi possível acender a vela.");
    } finally {
      setEnviando(false);
    }
  }

  return (
    <dialog ref={janela} className="lv-janela" aria-labelledby={`${ids}-titulo`} onClick={(e) => e.target === e.currentTarget && e.currentTarget.close()}>
      <button type="button" className="lv-fechar" onClick={() => janela.current?.close()} aria-label="Fechar">
        ×
      </button>
      <h2 id={`${ids}-titulo`}>Acender uma chama</h2>
      <form onSubmit={enviar} noValidate>
        <label htmlFor={`${ids}-nome`}>Seu nome</label>
        <input id={`${ids}-nome`} name="nome" type="text" maxLength={LIMITES.nome} autoComplete="name" placeholder="Como deseja ser lembrado na prece?" required />
        <div className="lv-linha">
          <div>
            <label htmlFor={`${ids}-cidade`}>Cidade</label>
            <input id={`${ids}-cidade`} name="cidade" type="text" maxLength={LIMITES.cidade} autoComplete="address-level2" placeholder="Sua cidade" required />
          </div>
          <div>
            <label htmlFor={`${ids}-uf`}>UF</label>
            <select id={`${ids}-uf`} name="uf" autoComplete="address-level1" required defaultValue="">
              <option value="">UF</option>
              {UFS.map((uf) => (
                <option key={uf}>{uf}</option>
              ))}
            </select>
          </div>
        </div>
        <label htmlFor={`${ids}-intencao`}>Sua intenção</label>
        <textarea id={`${ids}-intencao`} name="intencao" maxLength={LIMITES.intencao} rows={5} placeholder="Escreva seu pedido, agradecimento ou oração…" required />
        {/* Campo-armadilha para robôs: escondido de pessoas e de leitores de tela. */}
        <input className="lv-armadilha" name="site" type="text" tabIndex={-1} autoComplete="off" aria-hidden="true" />
        <p className="lv-privacidade">Ao oferecer a vela, sua intenção e o nome e a cidade informados ficarão visíveis publicamente neste velário.</p>
        <p className="lv-erro" aria-live="polite">
          {erro}
        </p>
        <button type="submit" className="ed-botao lv-enviar" disabled={enviando}>
          {enviando ? "Acendendo…" : "Oferecer vela"}
        </button>
      </form>
    </dialog>
  );
}
