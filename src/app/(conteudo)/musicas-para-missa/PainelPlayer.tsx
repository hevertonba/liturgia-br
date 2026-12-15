"use client";

import { useId, useState, type FormEvent } from "react";

// Aba "Página inicial" do painel: o que o player de música sacra da página inicial toca.

export type Faixa = { video: string; titulo: string };
export type ConfigPlayer = { modo: "playlist" | "faixas"; playlist: string; faixas: Faixa[]; aleatorio: boolean; rotulo: string };

const idDoVideo = (s: string) => {
  const t = s.trim();
  if (/^[\w-]{11}$/.test(t)) return t;
  return /(?:youtube\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/|live\/)|youtu\.be\/)([\w-]{11})/.exec(t)?.[1] ?? "";
};
const linkDaPlaylist = (id: string) => (id ? `https://www.youtube.com/playlist?list=${id}` : "");

export function PainelPlayer({
  inicial, salvar,
}: {
  inicial: ConfigPlayer;
  salvar: (p: Record<string, unknown>) => Promise<boolean>;
}) {
  const ids = useId();
  const [modo, setModo] = useState(inicial.modo);
  const [playlist, setPlaylist] = useState(linkDaPlaylist(inicial.playlist));
  const [faixas, setFaixas] = useState<Faixa[]>(inicial.faixas);
  const [aleatorio, setAleatorio] = useState(inicial.aleatorio);
  const [rotulo, setRotulo] = useState(inicial.rotulo);
  const [novoLink, setNovoLink] = useState("");
  const [novoTitulo, setNovoTitulo] = useState("");
  const [erroNovo, setErroNovo] = useState("");
  const [salvando, setSalvando] = useState(false);
  const [tocando, setTocando] = useState<string | null>(null);

  function adicionar(e?: FormEvent) {
    e?.preventDefault();
    const video = idDoVideo(novoLink);
    if (!video) {
      setErroNovo("Cole um link de vídeo do YouTube (youtube.com/watch?v=… ou youtu.be/…).");
      return;
    }
    if (faixas.some((f) => f.video === video)) {
      setErroNovo("Este vídeo já está na lista.");
      return;
    }
    setFaixas((l) => [...l, { video, titulo: novoTitulo.trim() }]);
    setNovoLink("");
    setNovoTitulo("");
    setErroNovo("");
  }
  const mover = (i: number, d: -1 | 1) =>
    setFaixas((l) => {
      const n = [...l];
      [n[i], n[i + d]] = [n[i + d]!, n[i]!];
      return n;
    });

  async function enviar(e: FormEvent) {
    e.preventDefault();
    setSalvando(true);
    await salvar({ modo, playlist, faixas, aleatorio, rotulo });
    setSalvando(false);
  }

  return (
    <form className="mm-form mm-player-admin" onSubmit={enviar}>
      <h3>Player de música sacra da página inicial</h3>
      <p className="mm-ajuda mm-form__inteiro">
        É a música que toca pelo botão ▶ da página inicial (barra inferior no celular). As mudanças aparecem para os visitantes em até 1 minuto.
      </p>

      <fieldset className="mm-marcas mm-form__inteiro">
        <legend>O que tocar</legend>
        <label>
          <input type="radio" name={`${ids}-modo`} checked={modo === "playlist"} onChange={() => setModo("playlist")} /> Uma playlist do YouTube
        </label>
        <label>
          <input type="radio" name={`${ids}-modo`} checked={modo === "faixas"} onChange={() => setModo("faixas")} /> Uma lista de faixas montada aqui
        </label>
      </fieldset>

      {modo === "playlist" ? (
        <label className="mm-campo mm-form__inteiro">
          <span className="mm-form__rotulo">Link da playlist</span>
          <input value={playlist} onChange={(e) => setPlaylist(e.target.value)} placeholder="https://www.youtube.com/playlist?list=…" inputMode="url" />
          <span className="mm-ajuda">
            Abra a playlist no YouTube e copie o endereço (precisa conter “list=”). A playlist deve ser pública ou não listada.
            {playlist ? (
              <>
                {" "}
                <a href={playlist.startsWith("http") ? playlist : linkDaPlaylist(playlist)} target="_blank" rel="noopener noreferrer">
                  Conferir no YouTube ↗
                </a>
              </>
            ) : null}
          </span>
        </label>
      ) : (
        <div className="mm-form__inteiro">
          <span className="mm-form__rotulo">Faixas ({faixas.length})</span>
          {faixas.length ? (
            <ol className="mm-faixas">
              {faixas.map((f, i) => (
                <li key={f.video}>
                  {/* miniatura do próprio YouTube, só no painel */}
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={`https://i.ytimg.com/vi/${f.video}/mqdefault.jpg`} alt="" loading="lazy" width={96} height={54} />
                  <input
                    aria-label={`Título da faixa ${i + 1}`}
                    value={f.titulo}
                    placeholder="Título exibido (opcional)"
                    maxLength={120}
                    onChange={(e) => setFaixas((l) => l.map((x, j) => (j === i ? { ...x, titulo: e.target.value } : x)))}
                  />
                  <span className="mm-faixas__acoes">
                    <button type="button" className="mm-mini" onClick={() => setTocando(tocando === f.video ? null : f.video)} aria-label={`Ouvir a faixa ${i + 1}`} aria-pressed={tocando === f.video}>
                      {tocando === f.video ? "■" : "▶"}
                    </button>
                    <button type="button" className="mm-mini" disabled={i === 0} onClick={() => mover(i, -1)} aria-label={`Subir a faixa ${i + 1}`}>
                      ↑
                    </button>
                    <button type="button" className="mm-mini" disabled={i === faixas.length - 1} onClick={() => mover(i, 1)} aria-label={`Descer a faixa ${i + 1}`}>
                      ↓
                    </button>
                    <button type="button" className="mm-mini" onClick={() => setFaixas((l) => l.filter((_, j) => j !== i))} aria-label={`Remover a faixa ${i + 1}`}>
                      ×
                    </button>
                  </span>
                  {tocando === f.video ? (
                    <iframe
                      className="mm-faixas__previa"
                      src={`https://www.youtube-nocookie.com/embed/${f.video}?autoplay=1`}
                      title={`Prévia: ${f.titulo || f.video}`}
                      allow="autoplay; encrypted-media"
                    />
                  ) : null}
                </li>
              ))}
            </ol>
          ) : (
            <p className="mm-ajuda">Nenhuma faixa ainda.</p>
          )}
          <div className="mm-faixas__nova">
            <input aria-label="Link do vídeo" value={novoLink} onChange={(e) => setNovoLink(e.target.value)} placeholder="Link do vídeo no YouTube" inputMode="url" onKeyDown={(e) => e.key === "Enter" && adicionar(e)} />
            <input aria-label="Título da nova faixa" value={novoTitulo} onChange={(e) => setNovoTitulo(e.target.value)} placeholder="Título (opcional)" maxLength={120} onKeyDown={(e) => e.key === "Enter" && adicionar(e)} />
            <button type="button" className="mm-botao" onClick={() => adicionar()}>
              + Adicionar
            </button>
          </div>
          {erroNovo ? <p className="mm-ajuda mm-ajuda--erro" role="alert">{erroNovo}</p> : null}
        </div>
      )}

      <label className="mm-campo">
        <span className="mm-form__rotulo">Nome exibido antes de tocar</span>
        <input value={rotulo} onChange={(e) => setRotulo(e.target.value)} maxLength={60} placeholder="Canto Gregoriano" />
      </label>
      <label className="mm-marca mm-player-admin__aleatorio">
        <input type="checkbox" checked={aleatorio} onChange={(e) => setAleatorio(e.target.checked)} /> Tocar em ordem aleatória
      </label>

      <div className="mm-form__acoes mm-form__inteiro">
        <button type="submit" className="ed-botao" disabled={salvando}>
          {salvando ? "Salvando…" : "Salvar player"}
        </button>
      </div>
    </form>
  );
}
