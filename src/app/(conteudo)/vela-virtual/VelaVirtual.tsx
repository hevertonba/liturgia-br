'use client';

import { useEffect, useMemo, useRef, useState, type CSSProperties, type FormEvent } from "react";
import { limitToLast, onValue, push, query, ref } from "firebase/database";
import { musicasDb } from "@/lib/firebase/musicas";
import styles from "./vela-virtual.module.css";

type Vela = {
  name: string;
  city: string;
  state: string;
  motive: string;
  timestamp: number;
};

type Formulario = Pick<Vela, "name" | "city" | "state" | "motive">;
type TempoLiturgico = { nome: string; cor: string };

const CAMINHO_VELAS = "velas_v4_final";
const UFS = ["AC", "AL", "AP", "AM", "BA", "CE", "DF", "ES", "GO", "MA", "MT", "MS", "MG", "PA", "PB", "PR", "PE", "PI", "RJ", "RN", "RS", "RO", "RR", "SC", "SP", "SE", "TO"];
const FORMULARIO_VAZIO: Formulario = { name: "", city: "", state: "", motive: "" };

function textoSeguro(valor: unknown, limite: number) {
  return String(valor ?? "").trim().slice(0, limite);
}

function pascoa(ano: number) {
  const a = ano % 19;
  const b = Math.floor(ano / 100);
  const c = ano % 100;
  const d = Math.floor(b / 4);
  const e = b % 4;
  const f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4);
  const k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const mes = Math.floor((h + l - 7 * m + 114) / 31);
  const dia = ((h + l - 7 * m + 114) % 31) + 1;
  return new Date(ano, mes - 1, dia);
}

function somarDias(data: Date, quantidade: number) {
  const resultado = new Date(data);
  resultado.setDate(resultado.getDate() + quantidade);
  return resultado;
}

function tempoLiturgicoAtual(): TempoLiturgico {
  const dataAtual = new Date();
  const hoje = new Date(dataAtual.getFullYear(), dataAtual.getMonth(), dataAtual.getDate());
  const ano = hoje.getFullYear();
  const pascoaDoAno = pascoa(ano);
  const quartaDeCinzas = somarDias(pascoaDoAno, -46);
  const pentecostes = somarDias(pascoaDoAno, 49);
  const inicioAdvento = (anoAlvo: number) => {
    const trintaDeNovembro = new Date(anoAlvo, 10, 30);
    return somarDias(trintaDeNovembro, (7 - trintaDeNovembro.getDay()) % 7);
  };
  const advento = inicioAdvento(ano);
  const natal = new Date(ano, 11, 25);
  let nome: string;
  let cor: string;

  if (hoje >= quartaDeCinzas && hoje < pascoaDoAno) {
    nome = "Quaresma";
    cor = "#70458a";
  } else if (hoje >= pascoaDoAno && hoje <= pentecostes) {
    nome = "Tempo Pascal";
    cor = "#b38a45";
  } else if (hoje >= advento && hoje < natal) {
    nome = "Advento";
    cor = "#70458a";
  } else if (hoje >= natal || hoje < advento) {
    const seisDeJaneiro = new Date(ano, 0, 6);
    const batismoDoSenhor = somarDias(seisDeJaneiro, (7 - seisDeJaneiro.getDay()) % 7 || 7);
    if (hoje >= natal && hoje <= somarDias(batismoDoSenhor, 1)) {
      nome = "Tempo do Natal";
      cor = "#b38a45";
    } else {
      nome = "Tempo Comum";
      cor = "#455d49";
    }
  } else {
    nome = "Tempo Comum";
    cor = "#455d49";
  }

  if (hoje > pentecostes && hoje < advento) {
    nome = "Tempo Comum";
    cor = "#455d49";
  }
  return { nome, cor };
}

function tempoRelativo(timestamp: number, agora: number) {
  const segundos = Math.max(0, Math.floor((agora - (timestamp || agora)) / 1000));
  if (segundos < 60) return "Agora mesmo";
  const minutos = Math.floor(segundos / 60);
  if (minutos < 60) return minutos === 1 ? "Há 1 minuto" : `Há ${minutos} minutos`;
  const horas = Math.floor(minutos / 60);
  if (horas < 24) return horas === 1 ? "Há 1 hora" : `Há ${horas} horas`;
  const dias = Math.floor(horas / 24);
  return dias === 1 ? "Ontem" : `Há ${dias} dias`;
}

function dataFormatada(timestamp: number) {
  if (!timestamp) return "";
  return new Date(timestamp).toLocaleString("pt-BR", { dateStyle: "long", timeStyle: "short" });
}

function Castical() {
  return (
    <span className={styles.candle} aria-hidden="true">
      <span className={styles.wax}><span className={styles.wick} /><span className={styles.flame} /></span>
    </span>
  );
}

export default function VelaVirtual() {
  const [velas, setVelas] = useState<Vela[]>([]);
  const [busca, setBusca] = useState("");
  const [carregando, setCarregando] = useState(true);
  const [erroLeitura, setErroLeitura] = useState("");
  const [erroFormulario, setErroFormulario] = useState("");
  const [formulario, setFormulario] = useState<Formulario>(FORMULARIO_VAZIO);
  const [enviando, setEnviando] = useState(false);
  const [modal, setModal] = useState<"formulario" | "detalhe" | null>(null);
  const [selecionada, setSelecionada] = useState<Vela | null>(null);
  const [tempo, setTempo] = useState<TempoLiturgico | null>(null);
  const [agora, setAgora] = useState(0);
  const [aviso, setAviso] = useState("");
  const dialogRef = useRef<HTMLDialogElement>(null);
  const focoAnterior = useRef<HTMLElement | null>(null);
  const timerAviso = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    let cancelar: () => void = () => {};
    let erroAgendado: number | undefined;
    try {
      const velasRef = query(ref(musicasDb, CAMINHO_VELAS), limitToLast(100));
      cancelar = onValue(
        velasRef,
        (snapshot) => {
          const lista: Vela[] = [];
          snapshot.forEach((filho) => {
            const dado = (filho.val() ?? {}) as Record<string, unknown>;
            lista.push({
              name: textoSeguro(dado.name, 60),
              city: textoSeguro(dado.city, 60),
              state: textoSeguro(dado.state, 2),
              motive: textoSeguro(dado.motive, 500),
              timestamp: Number(dado.timestamp) || 0,
            });
          });
          lista.sort((a, b) => b.timestamp - a.timestamp);
          setVelas(lista);
          setCarregando(false);
          setErroLeitura("");
        },
        () => {
          setCarregando(false);
          setErroLeitura("Não foi possível carregar as intenções. Verifique sua conexão e tente novamente.");
        },
      );
    } catch {
      erroAgendado = window.setTimeout(() => {
        setCarregando(false);
        setErroLeitura("Não foi possível conectar ao velário. Tente novamente mais tarde.");
      }, 0);
    }
    return () => {
      cancelar();
      if (erroAgendado !== undefined) window.clearTimeout(erroAgendado);
    };
  }, []);

  useEffect(() => {
    const inicializacao = window.setTimeout(() => {
      setTempo(tempoLiturgicoAtual());
      setAgora(Date.now());
    }, 0);
    const relogio = window.setInterval(() => setAgora(Date.now()), 60_000);
    return () => {
      window.clearTimeout(inicializacao);
      window.clearInterval(relogio);
    };
  }, []);

  useEffect(() => {
    const dialogo = dialogRef.current;
    if (modal && dialogo && !dialogo.open) {
      dialogo.showModal();
      document.body.style.overflow = "hidden";
      const alvo = modal === "formulario"
        ? dialogo.querySelector<HTMLInputElement>("input")
        : dialogo.querySelector<HTMLButtonElement>("[data-fechar]");
      window.requestAnimationFrame(() => alvo?.focus());
    } else if (!modal) {
      if (dialogo?.open) dialogo.close();
      document.body.style.overflow = "";
      focoAnterior.current?.focus();
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [modal]);

  useEffect(() => () => {
    if (timerAviso.current) clearTimeout(timerAviso.current);
  }, []);

  const filtradas = useMemo(() => {
    const termo = busca.trim().toLocaleLowerCase("pt-BR");
    if (!termo) return velas;
    return velas.filter((vela) => [vela.name, vela.city, vela.state, vela.motive]
      .some((valor) => valor.toLocaleLowerCase("pt-BR").includes(termo)));
  }, [busca, velas]);

  function abrirFormulario(botao: HTMLElement) {
    focoAnterior.current = botao;
    setErroFormulario("");
    setModal("formulario");
  }

  function abrirDetalhe(vela: Vela, botao: HTMLElement) {
    focoAnterior.current = botao;
    setSelecionada(vela);
    setModal("detalhe");
  }

  function mostrarAviso(mensagem: string) {
    setAviso(mensagem);
    if (timerAviso.current) clearTimeout(timerAviso.current);
    timerAviso.current = setTimeout(() => setAviso(""), 3200);
  }

  function fecharModal() {
    setModal(null);
    setSelecionada(null);
  }

  async function enviarFormulario(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    const dados: Formulario = {
      name: textoSeguro(formulario.name, 60),
      city: textoSeguro(formulario.city, 60),
      state: textoSeguro(formulario.state, 2),
      motive: textoSeguro(formulario.motive, 500),
    };
    if (!dados.name || !dados.city || !dados.state || !dados.motive) {
      setErroFormulario("Preencha todos os campos para oferecer sua vela.");
      return;
    }

    setEnviando(true);
    setErroFormulario("");
    try {
      await push(ref(musicasDb, CAMINHO_VELAS), { ...dados, timestamp: Date.now() });
      setFormulario(FORMULARIO_VAZIO);
      fecharModal();
      mostrarAviso("Sua prece foi elevada ao altar.");
    } catch {
      setErroFormulario("Não foi possível acender a vela. Verifique sua conexão e tente novamente.");
    } finally {
      setEnviando(false);
    }
  }

  return (
    <div className={styles.page} style={{ "--vv-liturgical": tempo?.cor ?? "var(--liturgica)" } as CSSProperties}>
      <header className={styles.hero}>
        <div className={styles.heroInner}>
          <span className={styles.eyebrow}><span className={styles.dot} aria-hidden="true" />{tempo?.nome ?? "Tempo litúrgico"}</span>
          <h1>Velário Virtual</h1>
          <p className={styles.quote}>“Eu sou a luz do mundo; quem me segue não andará nas trevas, mas terá a luz da vida.”<cite>João 8,12</cite></p>
          <p className={styles.stats} aria-live="polite"><span aria-hidden="true">✦</span> Chamas iluminando o altar: <strong>{carregando ? "—" : velas.length}</strong></p>
        </div>
      </header>

      <section className={styles.wall} aria-labelledby="vv-wall-title">
        <div className={styles.sectionHeading}>
          <div><p className={styles.kicker}>Comunidade em oração</p><h2 id="vv-wall-title">Orações confiadas ao altar</h2><p>Una-se em oração às intenções da comunidade.</p></div>
        </div>
        <div className={styles.controls}>
          <label className={styles.searchWrap}>
            <span className={styles.srOnly}>Buscar por nome, cidade ou intenção</span>
            <svg aria-hidden="true" viewBox="0 0 24 24" className={styles.searchIcon}><circle cx="10.8" cy="10.8" r="6.8" /><path d="m16 16 4.2 4.2" /></svg>
            <input type="search" autoComplete="off" value={busca} onChange={(evento) => setBusca(evento.target.value)} placeholder="Buscar por nome, cidade ou intenção…" />
          </label>
          <button type="button" className={styles.primaryButton} onClick={(evento) => abrirFormulario(evento.currentTarget)}>
            <span aria-hidden="true">＋</span> Acender uma vela
          </button>
        </div>

        <div className={styles.grid} aria-live="polite" aria-busy={carregando}>
          {carregando ? (
            <div className={styles.empty}><strong>Preparando o altar…</strong>Carregando as intenções da comunidade.</div>
          ) : erroLeitura ? (
            <div className={styles.empty} role="status"><strong>Não foi possível conectar</strong>{erroLeitura}</div>
          ) : velas.length === 0 ? (
            <div className={styles.empty}><strong>O velário está vazio</strong>Seja a primeira pessoa a acender uma luz e confiar sua intenção ao altar.</div>
          ) : filtradas.length === 0 ? (
            <div className={styles.empty}><strong>Nenhuma vela encontrada</strong>Tente buscar por outro nome, cidade ou palavra da intenção.</div>
          ) : filtradas.map((vela, indice) => (
            <button
              type="button"
              className={styles.card}
              key={`${vela.timestamp}-${vela.name}-${indice}`}
              aria-label={`Ver intenção de ${vela.name || "oração"}`}
              onClick={(evento) => abrirDetalhe(vela, evento.currentTarget)}
            >
              <Castical />
              <strong className={styles.name}>{vela.name || "Intenção de oração"}</strong>
              <span className={styles.location}>{[vela.city, vela.state].filter(Boolean).join(" • ")}</span>
              <span className={styles.motive}>“{vela.motive}”</span>
              <span className={styles.ago}>{tempoRelativo(vela.timestamp, agora)}</span>
            </button>
          ))}
        </div>
      </section>

      <footer className={styles.footer}>“Ad Maiorem Dei Gloriam” · <span>Liturgia.br</span></footer>

      <dialog
        ref={dialogRef}
        className={styles.dialog}
        aria-modal="true"
        onClose={() => {
          setModal(null);
          setSelecionada(null);
          document.body.style.overflow = "";
        }}
        onClick={(evento) => { if (evento.target === evento.currentTarget) fecharModal(); }}
      >
        <div className={styles.modalCard}>
          <button type="button" className={styles.closeButton} data-fechar aria-label="Fechar janela" onClick={fecharModal}>×</button>
          {modal === "formulario" ? (
            <>
              <p className={styles.kicker}>Confie sua prece</p>
              <h2>Acender uma chama</h2>
              <form onSubmit={enviarFormulario}>
                <div className={styles.fieldRow}>
                  <label htmlFor="vv-name">Seu nome</label>
                  <input id="vv-name" name="name" type="text" maxLength={60} autoComplete="name" placeholder="Como deseja ser lembrado na prece?" required value={formulario.name} onChange={(e) => setFormulario({ ...formulario, name: e.target.value })} />
                </div>
                <div className={styles.cityRow}>
                  <div className={styles.fieldRow}>
                    <label htmlFor="vv-city">Cidade</label>
                    <input id="vv-city" name="city" type="text" maxLength={60} autoComplete="address-level2" placeholder="Sua cidade" required value={formulario.city} onChange={(e) => setFormulario({ ...formulario, city: e.target.value })} />
                  </div>
                  <div className={styles.fieldRow}>
                    <label htmlFor="vv-state">UF</label>
                    <select id="vv-state" name="state" autoComplete="address-level1" required value={formulario.state} onChange={(e) => setFormulario({ ...formulario, state: e.target.value })}>
                      <option value="">UF</option>
                      {UFS.map((uf) => <option key={uf} value={uf}>{uf}</option>)}
                    </select>
                  </div>
                </div>
                <div className={styles.fieldRow}>
                  <label htmlFor="vv-motive">Sua intenção</label>
                  <textarea id="vv-motive" name="motive" maxLength={500} placeholder="Escreva seu pedido, agradecimento ou oração…" required value={formulario.motive} onChange={(e) => setFormulario({ ...formulario, motive: e.target.value })} />
                </div>
                <p className={styles.privacy}>Ao oferecer a vela, sua intenção e o nome/cidade informados ficarão visíveis publicamente neste velário.</p>
                <p className={styles.formError} role="status" aria-live="polite">{erroFormulario}</p>
                <button className={styles.primaryButton} type="submit" disabled={enviando}>{enviando ? "Acendendo…" : "Oferecer vela"}</button>
              </form>
            </>
          ) : modal === "detalhe" && selecionada ? (
            <div className={styles.detail}>
              <Castical />
              <h2>{selecionada.name || "Intenção de oração"}</h2>
              <p className={styles.location}>{[selecionada.city, selecionada.state].filter(Boolean).join(" • ")}</p>
              <blockquote>{selecionada.motive}</blockquote>
              <p className={styles.date}>{selecionada.timestamp ? `Vela acesa em ${dataFormatada(selecionada.timestamp)}` : ""}</p>
            </div>
          ) : null}
        </div>
      </dialog>

      <div className={`${styles.toast} ${aviso ? styles.toastVisible : ""}`} role="status" aria-live="polite">{aviso}</div>
    </div>
  );
}
