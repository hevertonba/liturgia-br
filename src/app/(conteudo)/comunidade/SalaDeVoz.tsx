"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { Canal, Perfil } from "@/lib/comunidade";
import { TercoEmGrupo, type Terco } from "./TercoEmGrupo";

// Sala de voz com transmissão de tela. Cada participante se conecta diretamente a cada um dos
// outros (WebRTC em malha, bom para salas pequenas). O servidor do site só repassa as ofertas e
// respostas de conexão (SDP completo, sem "trickle") e guarda quem está na sala.

type Presente = { uid: string; nome: string; mudo: boolean; tela: boolean; desde: number };
type Sinal = { id: string; de: string; tipo: "offer" | "answer" | "expulso"; sdp: string };
type Par = { pc: RTCPeerConnection; ofertando: boolean; polido: boolean; criado: number };
type Remoto = { audio: MediaStream | null; video: MediaStream | null };

const SINCRONIZAR_A_CADA = 1500;

async function pedirVoz<T = Record<string, unknown>>(corpo: Record<string, unknown>): Promise<T> {
  const r = await fetch("/api/comunidade/voz", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(corpo) });
  const j = (await r.json().catch(() => ({}))) as T & { erro?: string };
  if (!r.ok) throw new Error(j.erro ?? "Não foi possível falar com a sala.");
  return j;
}
/** Espera juntar os candidatos de rede e devolve a descrição completa (sem trickle). */
async function descricaoCompleta(pc: RTCPeerConnection) {
  if (pc.iceGatheringState !== "complete")
    await new Promise<void>((ok) => {
      const t = setTimeout(ok, 3000);
      const aoMudar = () => {
        if (pc.iceGatheringState === "complete") {
          clearTimeout(t);
          pc.removeEventListener("icegatheringstatechange", aoMudar);
          ok();
        }
      };
      pc.addEventListener("icegatheringstatechange", aoMudar);
    });
  return pc.localDescription?.sdp ?? "";
}
export const telaDisponivel = () => typeof navigator !== "undefined" && !!navigator.mediaDevices && "getDisplayMedia" in navigator.mediaDevices;

export function SalaDeVoz({
  canal, eu, visivel, Avatar, aoVoltar, aoSair, avisar,
}: {
  canal: Canal;
  eu: Perfil;
  visivel: boolean;
  Avatar: (p: { uid: string; nome: string }) => React.ReactNode;
  aoVoltar: () => void;
  aoSair: () => void;
  avisar: (m: string) => void;
}) {
  const [estado, setEstado] = useState<"entrando" | "dentro" | "erro">("entrando");
  const [erro, setErro] = useState("");
  const [presentes, setPresentes] = useState<Presente[]>([]);
  const [remotos, setRemotos] = useState<Record<string, Remoto>>({});
  const [mudo, setMudo] = useState(false);
  const [tela, setTela] = useState<MediaStream | null>(null);
  const [falando, setFalando] = useState<Set<string>>(new Set());
  const [permissoes, setPermissoes] = useState({ podeFalar: false, podeTela: false, moderador: false });
  const [destaque, setDestaque] = useState<string | null>(null);
  const [terco, setTerco] = useState<Terco | null>(null);
  const tercoMexido = useRef(0);

  const pares = useRef(new Map<string, Par>());
  const microfone = useRef<MediaStream | null>(null);
  const telaRef = useRef<MediaStream | null>(null);
  const mudoRef = useRef(false);
  const ice = useRef<RTCIceServer[]>([]);
  const vistos = useRef(new Map<string, number>());
  const audioCtx = useRef<AudioContext | null>(null);
  const medidores = useRef(new Map<string, AnalyserNode>());
  const saindo = useRef(false);
  const [conectados, setConectados] = useState<Set<string>>(new Set());
  // Funções do componente pai guardadas em ref: mudar a identidade delas não reinicia a chamada.
  const aoSairRef = useRef(aoSair);
  const avisarRef = useRef(avisar);
  useEffect(() => {
    aoSairRef.current = aoSair;
    avisarRef.current = avisar;
  }, [aoSair, avisar]);
  const marcarConexao = useCallback((uid: string, ok: boolean) => setConectados((c) => {
    if (c.has(uid) === ok) return c;
    const n = new Set(c);
    if (ok) n.add(uid);
    else n.delete(uid);
    return n;
  }), []);

  const medir = useCallback((uid: string, stream: MediaStream) => {
    const ctx = audioCtx.current;
    if (!ctx || !stream.getAudioTracks().length) return;
    try {
      const fonte = ctx.createMediaStreamSource(stream);
      const a = ctx.createAnalyser();
      a.fftSize = 512;
      fonte.connect(a);
      medidores.current.set(uid, a);
    } catch {
      /* sem medidor para este fluxo */
    }
  }, []);

  /* ---------- conexões ---------- */
  const enviarSinal = useCallback((para: string, tipo: "offer" | "answer", sdp: string) => pedirVoz({ acao: "sinal", canal: canal.id, para, tipo, sdp }).catch(() => {}), [canal.id]);

  const fecharPar = useCallback((uid: string) => {
    pares.current.get(uid)?.pc.close();
    pares.current.delete(uid);
    medidores.current.delete(uid);
    marcarConexao(uid, false);
    setRemotos((r) => {
      if (!r[uid]) return r;
      const n = { ...r };
      delete n[uid];
      return n;
    });
  }, [marcarConexao]);

  const criarPar = useCallback(
    (outro: string) => {
      const existente = pares.current.get(outro);
      if (existente) return existente;
      const pc = new RTCPeerConnection({ iceServers: ice.current });
      const par: Par = { pc, ofertando: false, polido: eu.uid > outro, criado: Date.now() };
      pares.current.set(outro, par);
      const mic = microfone.current;
      if (mic) for (const t of mic.getAudioTracks()) pc.addTrack(t, mic);
      else pc.addTransceiver("audio", { direction: "recvonly" });
      const t = telaRef.current;
      if (t) for (const v of t.getVideoTracks()) pc.addTrack(v, t);
      pc.ontrack = (e) => {
        const fluxo = e.streams[0] ?? new MediaStream([e.track]);
        if (e.track.kind === "audio") {
          setRemotos((r) => ({ ...r, [outro]: { video: r[outro]?.video ?? null, audio: fluxo } }));
          medir(outro, fluxo);
        } else {
          const so = new MediaStream([e.track]);
          setRemotos((r) => ({ ...r, [outro]: { audio: r[outro]?.audio ?? null, video: so } }));
          e.track.addEventListener("ended", () => setRemotos((r) => (r[outro]?.video === so ? { ...r, [outro]: { ...r[outro], video: null } } : r)));
        }
      };
      pc.onnegotiationneeded = async () => {
        try {
          par.ofertando = true;
          await pc.setLocalDescription();
          const sdp = await descricaoCompleta(pc);
          if (pc.signalingState !== "closed") await enviarSinal(outro, "offer", sdp);
        } catch {
          /* tenta de novo na próxima mudança */
        } finally {
          par.ofertando = false;
        }
      };
      pc.onconnectionstatechange = () => {
        marcarConexao(outro, pc.connectionState === "connected");
        if (pc.connectionState === "failed") {
          // Recomeça a conexão com esse participante.
          fecharPar(outro);
          vistos.current.set(outro, 0);
        }
      };
      return par;
    },
    [eu.uid, enviarSinal, fecharPar, medir, marcarConexao],
  );

  const tratarSinal = useCallback(
    async (s: Sinal) => {
      if (s.tipo === "expulso") {
        avisarRef.current("A moderação tirou você desta sala de voz.");
        saindo.current = true;
        aoSairRef.current();
        return;
      }
      const par = s.tipo === "offer" ? criarPar(s.de) : pares.current.get(s.de);
      if (!par) return;
      const { pc } = par;
      try {
        if (s.tipo === "offer") {
          const colisao = par.ofertando || pc.signalingState !== "stable";
          if (colisao && !par.polido) return; // o outro lado cede
          await pc.setRemoteDescription({ type: "offer", sdp: s.sdp });
          await pc.setLocalDescription();
          await enviarSinal(s.de, "answer", await descricaoCompleta(pc));
        } else if (pc.signalingState === "have-local-offer") {
          await pc.setRemoteDescription({ type: "answer", sdp: s.sdp });
        }
      } catch {
        /* sinal fora de ordem: a próxima negociação acerta */
      }
    },
    [criarPar, enviarSinal],
  );

  /* ---------- entrar, sincronizar e sair ---------- */
  useEffect(() => {
    let vivo = true;
    let relogio: ReturnType<typeof setInterval> | undefined;
    let medidorRelogio: ReturnType<typeof setInterval> | undefined;
    const paresAtuais = pares.current;
    const medidoresAtuais = medidores.current;

    async function sincronizar() {
      try {
        const r = await pedirVoz<{ presentes: Presente[]; sinais: Sinal[]; terco: Terco | null }>({ acao: "sync", canal: canal.id, mudo: mudoRef.current, tela: !!telaRef.current });
        if (!vivo) return;
        // Uma mudança feita aqui há pouco vale mais que a resposta que já estava a caminho.
        if (Date.now() - tercoMexido.current > 2500) setTerco(r.terco);
        for (const s of r.sinais) await tratarSinal(s);
        const outros = r.presentes.filter((p) => p.uid !== eu.uid);
        const ids = new Set(outros.map((p) => p.uid));
        for (const uid of [...pares.current.keys()]) if (!ids.has(uid)) fecharPar(uid);
        for (const p of outros) {
          if (!vistos.current.get(p.uid)) vistos.current.set(p.uid, Date.now());
          // Quem tem o id menor começa; se o outro lado demorar, começa mesmo assim.
          const esperaDemais = Date.now() - (vistos.current.get(p.uid) ?? Date.now()) > 6000;
          if (!pares.current.has(p.uid) && (eu.uid < p.uid || esperaDemais)) criarPar(p.uid);
        }
        setPresentes(r.presentes);
      } catch {
        /* rede instável: tenta de novo no próximo ciclo */
      }
    }

    (async () => {
      try {
        const r = await pedirVoz<{ presentes: Presente[]; ice: RTCIceServer[]; podeFalar: boolean; podeTela: boolean; moderador: boolean; terco: Terco | null }>({ acao: "entrar", canal: canal.id });
        if (!vivo) return;
        ice.current = r.ice;
        audioCtx.current = new AudioContext();
        void audioCtx.current.resume().catch(() => {});
        let falar = r.podeFalar;
        if (falar) {
          try {
            microfone.current = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } });
            medir(eu.uid, microfone.current);
          } catch {
            falar = false;
            avisarRef.current("Sem acesso ao microfone: você entrou só para ouvir. Libere o microfone no navegador para falar.");
          }
        }
        if (!vivo) {
          microfone.current?.getTracks().forEach((t) => t.stop());
          return;
        }
        setPermissoes({ podeFalar: falar, podeTela: falar && r.podeTela, moderador: r.moderador });
        mudoRef.current = !falar;
        setMudo(!falar);
        setPresentes(r.presentes);
        setTerco(r.terco);
        setEstado("dentro");
        await sincronizar();
        relogio = setInterval(sincronizar, SINCRONIZAR_A_CADA);
        // Quem está falando: volume de cada fluxo a cada 200 ms.
        const buffer = new Uint8Array(256);
        medidorRelogio = setInterval(() => {
          const agora = new Set<string>();
          for (const [uid, a] of medidores.current) {
            if (uid === eu.uid && mudoRef.current) continue;
            a.getByteTimeDomainData(buffer);
            let soma = 0;
            for (const v of buffer) soma += (v - 128) ** 2;
            if (Math.sqrt(soma / buffer.length) > 6) agora.add(uid);
          }
          setFalando((f) => (f.size === agora.size && [...agora].every((u) => f.has(u)) ? f : agora));
        }, 200);
      } catch (e) {
        if (!vivo) return;
        setErro((e as Error).message);
        setEstado("erro");
      }
    })();

    const aoFechar = () => {
      void fetch("/api/comunidade/voz", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ acao: "sair", canal: canal.id }), keepalive: true });
    };
    window.addEventListener("pagehide", aoFechar);
    return () => {
      vivo = false;
      clearInterval(relogio);
      clearInterval(medidorRelogio);
      window.removeEventListener("pagehide", aoFechar);
      for (const p of paresAtuais.values()) p.pc.close();
      paresAtuais.clear();
      medidoresAtuais.clear();
      microfone.current?.getTracks().forEach((t) => t.stop());
      telaRef.current?.getTracks().forEach((t) => t.stop());
      telaRef.current = null;
      void audioCtx.current?.close().catch(() => {});
      aoFechar();
    };
  }, [canal.id, eu.uid, criarPar, fecharPar, medir, tratarSinal]);

  /* ---------- controles ---------- */
  function alternarMudo() {
    const novo = !mudo;
    mudoRef.current = novo;
    setMudo(novo);
    microfone.current?.getAudioTracks().forEach((t) => (t.enabled = !novo));
  }
  const pararTela = useCallback(() => {
    const t = telaRef.current;
    if (!t) return;
    telaRef.current = null;
    setTela(null);
    for (const { pc } of pares.current.values())
      for (const s of pc.getSenders()) if (s.track && s.track.kind === "video") pc.removeTrack(s);
    t.getTracks().forEach((x) => x.stop());
  }, []);
  async function alternarTela() {
    if (telaRef.current) return pararTela();
    try {
      const t = await navigator.mediaDevices.getDisplayMedia({ video: { frameRate: 15 }, audio: false });
      telaRef.current = t;
      setTela(t);
      const v = t.getVideoTracks()[0];
      v.addEventListener("ended", pararTela);
      for (const { pc } of pares.current.values()) pc.addTrack(v, t);
    } catch {
      /* a pessoa cancelou a escolha da tela */
    }
  }
  function agirTerco(op: "iniciar" | "mover" | "assumir" | "encerrar", extra: Record<string, unknown> = {}) {
    tercoMexido.current = Date.now();
    if (op === "mover") setTerco((t) => (t ? { ...t, ...(extra as { passo: number; conta: number }) } : t));
    if (op === "encerrar") setTerco(null);
    pedirVoz<{ terco: Terco | null }>({ acao: "terco", canal: canal.id, op, ...extra })
      .then((r) => {
        tercoMexido.current = Date.now();
        setTerco(r.terco);
      })
      .catch((e: Error) => {
        tercoMexido.current = 0;
        avisar(e.message);
      });
  }
  async function expulsar(p: Presente) {
    if (!confirm(`Tirar ${p.nome} da sala de voz?`)) return;
    await pedirVoz({ acao: "expulsar", canal: canal.id, uid: p.uid }).then(() => avisar(`${p.nome} saiu da sala.`)).catch((e: Error) => avisar(e.message));
  }

  const telas = presentes.filter((p) => (p.uid === eu.uid ? !!tela : p.tela && remotos[p.uid]?.video));
  const emDestaque = telas.find((p) => p.uid === destaque) ?? telas[0];
  const fluxoDestaque = emDestaque ? (emDestaque.uid === eu.uid ? tela : remotos[emDestaque.uid]?.video) : null;

  // Áudio dos outros participantes: fica tocando mesmo com a sala minimizada.
  const audios = Object.entries(remotos).map(([uid, r]) =>
    r.audio ? (
      <audio
        key={uid}
        autoPlay
        ref={(el) => {
          if (el && el.srcObject !== r.audio) el.srcObject = r.audio;
        }}
      />
    ) : null,
  );

  if (!visivel)
    return (
      <div className="cm-voz-mini" role="region" aria-label="Chamada em andamento">
        {audios}
        <span className="cm-voz-mini__ponto" aria-hidden="true" />
        <button type="button" className="cm-voz-mini__nome" onClick={aoVoltar}>
          {canal.emoji} {canal.nome} <small>{presentes.length} na sala{terco ? " · 📿 Terço" : ""}</small>
        </button>
        {permissoes.podeFalar ? (
          <button type="button" className="cm-icone" onClick={alternarMudo} aria-pressed={mudo} aria-label={mudo ? "Ativar microfone" : "Silenciar microfone"}>
            {mudo ? "🔇" : "🎙"}
          </button>
        ) : null}
        <button type="button" className="cm-icone cm-voz-sair" onClick={aoSair} aria-label="Sair da sala de voz">
          ✕
        </button>
      </div>
    );

  return (
    <div className="cm-voz">
      {audios}
      {estado === "entrando" ? (
        <p className="cm-carregando">Entrando na sala… (o navegador pode pedir acesso ao microfone)</p>
      ) : estado === "erro" ? (
        <div className="cm-voz-portao">
          <p role="alert">{erro}</p>
          <button type="button" className="cm-botao" onClick={aoSair}>
            Voltar
          </button>
        </div>
      ) : (
        <>
          {fluxoDestaque && emDestaque ? (
            <figure className="cm-voz-tela">
              <video
                autoPlay
                playsInline
                muted
                ref={(el) => {
                  if (el && el.srcObject !== fluxoDestaque) el.srcObject = fluxoDestaque;
                }}
              />
              <figcaption>
                🖥 {emDestaque.uid === eu.uid ? "Sua tela" : `Tela de ${emDestaque.nome}`}
                {telas.length > 1 ? (
                  <span className="cm-voz-tela__trocar">
                    {telas.map((p) => (
                      <button key={p.uid} type="button" aria-pressed={p.uid === emDestaque.uid} onClick={() => setDestaque(p.uid)}>
                        {p.uid === eu.uid ? "Você" : p.nome}
                      </button>
                    ))}
                  </span>
                ) : null}
                <button type="button" className="cm-voz-tela__cheia" onClick={(e) => void e.currentTarget.closest("figure")?.querySelector("video")?.requestFullscreen?.().catch(() => {})}>
                  ⛶ Tela cheia
                </button>
              </figcaption>
            </figure>
          ) : null}
          <TercoEmGrupo
            terco={terco}
            euUid={eu.uid}
            podeConduzir={permissoes.podeFalar}
            moderador={permissoes.moderador}
            condutorNaSala={!!terco && presentes.some((p) => p.uid === terco.condutor)}
            agir={agirTerco}
          />
          <ul className="cm-voz-grade" aria-label="Participantes">
            {presentes.map((p) => {
              const conectado = p.uid === eu.uid || conectados.has(p.uid);
              return (
                <li key={p.uid} className="cm-voz-pessoa" data-falando={falando.has(p.uid) || undefined} data-conectando={!conectado || undefined}>
                  {Avatar({ uid: p.uid, nome: p.nome })}
                  <strong>{p.uid === eu.uid ? `${p.nome} (você)` : p.nome}</strong>
                  <small>
                    {p.mudo ? "🔇 mudo" : "🎙"} {p.tela ? " · 🖥 tela" : ""} {!conectado ? " · conectando…" : ""}
                  </small>
                  {permissoes.moderador && p.uid !== eu.uid ? (
                    <button type="button" className="cm-voz-pessoa__tirar" onClick={() => void expulsar(p)} aria-label={`Tirar ${p.nome} da sala`} title="Tirar da sala">
                      ✕
                    </button>
                  ) : null}
                </li>
              );
            })}
          </ul>
          <div className="cm-voz-controles">
            {permissoes.podeFalar ? (
              <button type="button" className="cm-voz-botao" onClick={alternarMudo} aria-pressed={mudo}>
                {mudo ? "🔇 Ativar microfone" : "🎙 Silenciar"}
              </button>
            ) : (
              <span className="cm-voz-ouvinte">Você está como ouvinte</span>
            )}
            {permissoes.podeTela && telaDisponivel() ? (
              <button type="button" className="cm-voz-botao" onClick={() => void alternarTela()} aria-pressed={!!tela}>
                {tela ? "⏹ Parar transmissão" : "🖥 Transmitir tela"}
              </button>
            ) : null}
            <button type="button" className="cm-voz-botao cm-voz-botao--sair" onClick={aoSair}>
              ✆ Sair da sala
            </button>
          </div>
          {presentes.length <= 1 ? <p className="cm-lado__nota cm-voz-nota">Você é o primeiro na sala. Quando outras pessoas entrarem, a conversa começa sozinha.</p> : null}
        </>
      )}
    </div>
  );
}
