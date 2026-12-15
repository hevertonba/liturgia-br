"use client";

import Link from "next/link";
import { useEffect, useId, useState, useSyncExternalStore } from "react";
import { useConta } from "@/components/conta/Conta";

// Lembretes no celular por Web Push. A inscrição é criada pelo próprio navegador; o site guarda
// só ela e os horários escolhidos. Não há cadastro, e-mail ou telefone.

const CHAVE_PUBLICA = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY ?? "";
const HORAS = [
  { id: "laudes", nome: "Laudes", hora: "6h", sub: "oração da manhã" },
  { id: "tercia", nome: "Tércia", hora: "9h", sub: "hora média" },
  { id: "sexta", nome: "Sexta", hora: "12h", sub: "meio-dia" },
  { id: "noa", nome: "Noa", hora: "15h", sub: "hora nona" },
  { id: "vesperas", nome: "Vésperas", hora: "18h", sub: "oração da tarde" },
  { id: "completas", nome: "Completas", hora: "21h", sub: "antes de dormir" },
];
type Prefs = { evangelho: number | null; angelus: number[]; horas: string[]; comunidade: boolean };
const PADRAO: Prefs = { evangelho: 7, angelus: [12], horas: [], comunidade: false };
type Suporte = "carregando" | "ok" | "ios-instalar" | "sem-suporte" | "sem-chave";

const nada = () => () => {};
function lerSuporte(): Suporte {
  if (!CHAVE_PUBLICA) return "sem-chave";
  const ios = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  const instalado = matchMedia("(display-mode: standalone)").matches || (navigator as { standalone?: boolean }).standalone === true;
  if (ios && !instalado) return "ios-instalar";
  if (!("serviceWorker" in navigator) || !("PushManager" in window) || !("Notification" in window)) return "sem-suporte";
  return "ok";
}
function chaveEmBytes(base64: string) {
  const pad = "=".repeat((4 - (base64.length % 4)) % 4);
  const bruto = atob((base64 + pad).replace(/-/g, "+").replace(/_/g, "/"));
  return Uint8Array.from(bruto, (c) => c.charCodeAt(0));
}
async function pedir(corpo: Record<string, unknown>) {
  const r = await fetch("/api/lembretes", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(corpo) });
  const j = (await r.json().catch(() => ({}))) as { erro?: string; prefs?: Prefs | null };
  if (!r.ok) throw new Error(j.erro ?? "Não foi possível concluir.");
  return j;
}

export function Lembretes() {
  const ids = useId();
  const suporte = useSyncExternalStore<Suporte>(nada, lerSuporte, () => "carregando");
  const { usuario } = useConta();
  const [inscricao, setInscricao] = useState<PushSubscription | null | undefined>(undefined);
  const [prefs, setPrefs] = useState<Prefs>(PADRAO);
  const [salvo, setSalvo] = useState<Prefs | null>(null);
  const [ocupado, setOcupado] = useState(false);
  const [mensagem, setMensagem] = useState<{ tipo: "ok" | "erro"; texto: string } | null>(null);

  // Registra o service worker e lê a inscrição que este aparelho já tenha.
  useEffect(() => {
    if (suporte !== "ok") return;
    let vivo = true;
    navigator.serviceWorker
      .register("/sw.js", { scope: "/", updateViaCache: "none" })
      .then((reg) => reg.pushManager.getSubscription())
      .then(async (sub) => {
        if (!vivo) return;
        setInscricao(sub);
        if (!sub) return;
        const j = await pedir({ acao: "ler", endpoint: sub.endpoint }).catch(() => null);
        if (vivo && j?.prefs) {
          const p: Prefs = { comunidade: !!j.prefs.comunidade, angelus: j.prefs.angelus ?? [], horas: j.prefs.horas ?? [], evangelho: j.prefs.evangelho ?? null };
          setPrefs(p);
          setSalvo(p);
        }
      })
      .catch(() => vivo && setInscricao(null));
    return () => {
      vivo = false;
    };
  }, [suporte]);

  const ativo = !!inscricao && !!salvo;
  const mudou = JSON.stringify(prefs) !== JSON.stringify(salvo);
  const algum = prefs.evangelho !== null || prefs.angelus.length > 0 || prefs.horas.length > 0 || prefs.comunidade;
  const alternar = <K extends "angelus" | "horas">(k: K, v: Prefs[K][number]) =>
    setPrefs((p) => ({ ...p, [k]: (p[k] as (typeof v)[]).includes(v) ? (p[k] as (typeof v)[]).filter((x) => x !== v) : [...(p[k] as (typeof v)[]), v] }));

  async function salvar() {
    setOcupado(true);
    setMensagem(null);
    try {
      if (Notification.permission === "denied") throw new Error("As notificações estão bloqueadas para este site. Libere nas configurações do navegador e tente de novo.");
      if ((await Notification.requestPermission()) !== "granted") throw new Error("Sem permissão para notificações, os lembretes não podem ser enviados.");
      const reg = await navigator.serviceWorker.ready;
      const sub = (await reg.pushManager.getSubscription()) ?? (await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: chaveEmBytes(CHAVE_PUBLICA) }));
      await pedir({ acao: "salvar", inscricao: sub.toJSON(), prefs });
      setInscricao(sub);
      setSalvo(prefs);
      setMensagem({ tipo: "ok", texto: "Lembretes salvos neste aparelho. 🙏" });
    } catch (e) {
      setMensagem({ tipo: "erro", texto: (e as Error).message });
    } finally {
      setOcupado(false);
    }
  }
  async function desativar() {
    if (!inscricao) return;
    setOcupado(true);
    try {
      await pedir({ acao: "remover", endpoint: inscricao.endpoint }).catch(() => {});
      await inscricao.unsubscribe();
      setInscricao(null);
      setSalvo(null);
      setPrefs(PADRAO);
      setMensagem({ tipo: "ok", texto: "Lembretes desativados neste aparelho." });
    } finally {
      setOcupado(false);
    }
  }
  async function testar() {
    if (!inscricao) return;
    setOcupado(true);
    try {
      await pedir({ acao: "testar", endpoint: inscricao.endpoint });
      setMensagem({ tipo: "ok", texto: "Notificação de teste enviada. Se não aparecer em 1 minuto, confira nas configurações do celular se as notificações do navegador estão permitidas (e o modo Não perturbe desligado)." });
    } catch (e) {
      setMensagem({ tipo: "erro", texto: (e as Error).message });
    } finally {
      setOcupado(false);
    }
  }

  if (suporte === "carregando") return <p className="lb-nota">Verificando este aparelho…</p>;
  if (suporte === "sem-chave") return <p className="lb-aviso">Os lembretes ainda não foram configurados neste site.</p>;
  if (suporte === "ios-instalar")
    return (
      <div className="lb-aviso lb-aviso--passos">
        <h2>No iPhone, instale o Liturgia.br primeiro</h2>
        <p>A Apple só permite lembretes para sites adicionados à tela de início (iOS 16.4 ou mais recente):</p>
        <ol>
          <li>
            Toque em <strong>Compartilhar</strong> <span aria-hidden="true">⎋</span> no Safari;
          </li>
          <li>
            escolha <strong>Adicionar à Tela de Início</strong>;
          </li>
          <li>abra o Liturgia.br pelo novo ícone e volte a esta página.</li>
        </ol>
      </div>
    );
  if (suporte === "sem-suporte") return <p className="lb-aviso">Este navegador não aceita notificações de sites. No celular, use o Chrome (Android) ou o Safari (iPhone, com o site instalado).</p>;

  return (
    <div className="lb-painel">
      {ativo ? <p className="lb-estado">✓ Lembretes ativos neste aparelho.</p> : null}

      <fieldset className="lb-grupo">
        <legend>
          <span aria-hidden="true">✠</span> Evangelho do dia
        </legend>
        <p>O trecho do Evangelho de hoje, com o link para a liturgia completa.</p>
        <label className="lb-linha">
          <input type="checkbox" checked={prefs.evangelho !== null} onChange={(e) => setPrefs((p) => ({ ...p, evangelho: e.target.checked ? 7 : null }))} />
          <span>Receber pela manhã, às</span>
          <select
            aria-label="Horário do Evangelho"
            value={prefs.evangelho ?? 7}
            disabled={prefs.evangelho === null}
            onChange={(e) => setPrefs((p) => ({ ...p, evangelho: Number(e.target.value) }))}
          >
            {[5, 6, 7, 8, 9].map((h) => (
              <option key={h} value={h}>
                {h}h
              </option>
            ))}
          </select>
        </label>
      </fieldset>

      <fieldset className="lb-grupo">
        <legend>
          <span aria-hidden="true">🔔</span> Ângelus
        </legend>
        <p>O convite para rezar o Ângelus (no Tempo Pascal, o Regina Caeli).</p>
        <div className="lb-opcoes">
          {[
            [6, "6h"],
            [12, "Meio-dia"],
            [18, "18h"],
          ].map(([h, rotulo]) => (
            <label key={h} className="lb-chip">
              <input type="checkbox" checked={prefs.angelus.includes(h as number)} onChange={() => alternar("angelus", h as number)} />
              <span>{rotulo}</span>
            </label>
          ))}
        </div>
      </fieldset>

      <fieldset className="lb-grupo">
        <legend>
          <span aria-hidden="true">🕰</span> Liturgia das Horas
        </legend>
        <p>Escolha as horas que você reza.</p>
        <div className="lb-opcoes lb-opcoes--horas">
          {HORAS.map((h) => (
            <label key={h.id} className="lb-chip">
              <input type="checkbox" checked={prefs.horas.includes(h.id)} onChange={() => alternar("horas", h.id)} />
              <span>
                <strong>{h.nome}</strong> {h.hora}
                <small>{h.sub}</small>
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      <fieldset className="lb-grupo" id="comunidade">
        <legend>
          <span aria-hidden="true">💬</span> Comunidade
        </legend>
        <p>Aviso quando alguém responder a você ou mandar uma mensagem privada.</p>
        {usuario ? (
          <label className="lb-linha">
            <input type="checkbox" checked={prefs.comunidade} onChange={(e) => setPrefs((p) => ({ ...p, comunidade: e.target.checked }))} />
            <span>Avisar neste aparelho ({usuario.nome})</span>
          </label>
        ) : (
          <p className="lb-nota">
            <Link href="/comunidade">Entre na Comunidade</Link> para ativar estes avisos.
          </p>
        )}
      </fieldset>

      <div className="lb-acoes" aria-describedby={`${ids}-m`}>
        <button type="button" className="ed-botao" disabled={ocupado || !algum || (ativo && !mudou)} onClick={salvar}>
          {ativo ? "Salvar alterações" : "Ativar lembretes"}
        </button>
        {ativo ? (
          <>
            <button type="button" className="ed-botao ed-botao--secundario" disabled={ocupado} onClick={testar}>
              Enviar um teste
            </button>
            <button type="button" className="ed-botao ed-botao--secundario" disabled={ocupado} onClick={desativar}>
              Desativar
            </button>
          </>
        ) : null}
      </div>
      <p id={`${ids}-m`} className={`lb-mensagem${mensagem?.tipo === "erro" ? " lb-mensagem--erro" : ""}`} role="status" aria-live="polite">
        {mensagem?.texto}
      </p>
    </div>
  );
}
