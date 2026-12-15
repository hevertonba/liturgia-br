"use client";

import { useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { prepararImagem } from "../../comunidade/imagens";
import { pedirPainel } from "./PainelDePublicacoes";

// Editor de postagens no jeito do Blogger: título, barra de formatação sobre o texto ("Escrever")
// ou o código ("HTML"), e à direita as Configurações da postagem (marcadores, data, link
// permanente, imagem de capa e descrição). O HTML é limpo de novo no servidor ao salvar.

export type Rascunho = {
  id: string;
  titulo: string;
  slug: string;
  resumo: string;
  capa: string;
  marcadores: string[];
  estado: "rascunho" | "publicado";
  publicadoEm: number;
  html: string;
};

const agoraMs = () => Date.now();
const aCadaMinuto = (avisar: () => void) => {
  const t = setInterval(avisar, 30_000);
  return () => clearInterval(t);
};
const minutoAtual = () => Math.floor(Date.now() / 60_000) * 60_000;
const imagensDe = (html: string) => [...new Set([...html.matchAll(/<img[^>]+src="([^"]+)"/gi)].map((m) => m[1]))];

const BLOCOS: [string, string][] = [
  ["p", "Parágrafo"],
  ["h2", "Título"],
  ["h3", "Subtítulo"],
  ["h4", "Título menor"],
];

const paraCampoDeData = (ms: number) => {
  if (!ms) return "";
  const d = new Date(ms);
  const z = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())}T${z(d.getHours())}:${z(d.getMinutes())}`;
};
const slugDe = (t: string) =>
  t.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 80).replace(/-+$/, "");

/** Antes de pôr HTML no editor ou na prévia: tira scripts, estilos e atributos de evento. */
function seguro(html: string) {
  const doc = new DOMParser().parseFromString(`<div>${html}</div>`, "text/html");
  doc.querySelectorAll("script,style,object,embed,link,meta,form,input,button,textarea,select").forEach((el) => el.remove());
  doc.querySelectorAll("*").forEach((el) => {
    for (const a of [...el.attributes]) {
      if (/^on/i.test(a.name) || (/^(href|src)$/i.test(a.name) && /^\s*(javascript|vbscript|data):/i.test(a.value) && !/^data:image\//i.test(a.value))) el.removeAttribute(a.name);
    }
  });
  return doc.body.firstElementChild?.innerHTML ?? "";
}

function idDoYoutube(url: string) {
  const m = /(?:youtu\.be\/|youtube(?:-nocookie)?\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/|live\/))([\w-]{6,20})/.exec(url.trim());
  return m?.[1] ?? null;
}

function Botao({ titulo, onClick, children, ativo }: { titulo: string; onClick: () => void; children: ReactNode; ativo?: boolean }) {
  return (
    <button type="button" className="ed-ferr" title={titulo} aria-label={titulo} aria-pressed={ativo} onMouseDown={(e) => e.preventDefault()} onClick={onClick}>
      {children}
    </button>
  );
}

export function Editor({ inicial, marcadoresUsados, aoVoltar }: { inicial: Rascunho; marcadoresUsados: string[]; aoVoltar: () => void }) {
  const [id, setId] = useState(inicial.id);
  const [titulo, setTitulo] = useState(inicial.titulo);
  const [modo, setModo] = useState<"escrever" | "html">("escrever");
  const [codigo, setCodigo] = useState(inicial.html);
  const [estado, setEstado] = useState(inicial.estado);
  const [marcadores, setMarcadores] = useState(inicial.marcadores.join(", "));
  const [dataAuto, setDataAuto] = useState(!inicial.publicadoEm);
  const [data, setData] = useState(paraCampoDeData(inicial.publicadoEm));
  const [slugAuto, setSlugAuto] = useState(!inicial.slug);
  const [slug, setSlug] = useState(inicial.slug);
  const [capa, setCapa] = useState(inicial.capa);
  const [resumo, setResumo] = useState(inicial.resumo);
  const [sujo, setSujo] = useState(false);
  const [salvando, setSalvando] = useState(false);
  const [mensagem, setMensagem] = useState<{ tipo: "ok" | "erro"; texto: string } | null>(null);
  const [enviandoImagem, setEnviandoImagem] = useState(false);
  const [previa, setPrevia] = useState("");
  const [bloco, setBloco] = useState("p");
  const [imagens, setImagens] = useState(() => imagensDe(inicial.html));
  const agora = useSyncExternalStore(aCadaMinuto, minutoAtual, () => 0);
  const area = useRef<HTMLDivElement>(null);
  const arquivo = useRef<HTMLInputElement>(null);
  const janelaPrevia = useRef<HTMLDialogElement>(null);
  const selecao = useRef<Range | null>(null);

  // Conteúdo inicial e troca de modo: o texto vive no editável; o código, no estado.
  useEffect(() => {
    if (modo === "escrever" && area.current) area.current.innerHTML = seguro(codigo);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [modo]);

  useEffect(() => {
    if (!sujo) return;
    const avisar = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", avisar);
    return () => window.removeEventListener("beforeunload", avisar);
  }, [sujo]);

  useEffect(() => {
    document.execCommand("styleWithCSS", false, "true");
    document.execCommand("defaultParagraphSeparator", false, "p");
    const lembrar = () => {
      const s = getSelection();
      if (s?.rangeCount && area.current?.contains(s.anchorNode)) {
        selecao.current = s.getRangeAt(0).cloneRange();
        const el = (s.anchorNode instanceof Element ? s.anchorNode : s.anchorNode?.parentElement)?.closest("h2,h3,h4,p,blockquote,li");
        setBloco(el && ["H2", "H3", "H4"].includes(el.tagName) ? el.tagName.toLowerCase() : "p");
      }
    };
    document.addEventListener("selectionchange", lembrar);
    return () => document.removeEventListener("selectionchange", lembrar);
  }, []);

  const htmlAtual = () => (modo === "escrever" ? (area.current?.innerHTML ?? "") : codigo);
  const marcar = () => {
    setSujo(true);
    setMensagem(null);
    setImagens(imagensDe(htmlAtual()));
  };

  function restaurarSelecao() {
    area.current?.focus();
    const r = selecao.current;
    if (r) {
      const s = getSelection();
      s?.removeAllRanges();
      s?.addRange(r);
    }
  }
  function cmd(nome: string, valor?: string) {
    restaurarSelecao();
    document.execCommand(nome, false, valor);
    marcar();
  }
  function inserir(html: string) {
    restaurarSelecao();
    document.execCommand("insertHTML", false, html);
    marcar();
  }

  function link() {
    const atual = getSelection()?.toString() ?? "";
    const url = prompt("Endereço do link (https://…):", "https://");
    if (!url || url === "https://") return;
    if (!/^(https?:\/\/|mailto:|\/)/.test(url)) return alert("Use um endereço que comece com https://");
    if (atual) cmd("createLink", url);
    else inserir(`<a href="${url.replace(/"/g, "&quot;")}">${url.replace(/</g, "&lt;")}</a>`);
  }
  function video() {
    const url = prompt("Cole o link do vídeo do YouTube:");
    if (!url) return;
    const v = idDoYoutube(url);
    if (!v) return alert("Não reconheci um vídeo do YouTube nesse link.");
    inserir(`<iframe src="https://www.youtube-nocookie.com/embed/${v}" width="640" height="360" title="Vídeo" allowfullscreen></iframe><p><br></p>`);
  }
  async function imagem(f: File) {
    setEnviandoImagem(true);
    setMensagem(null);
    try {
      const prep = await prepararImagem(f, "artigo");
      const r = await fetch("/api/publicacoes/imagem", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ dados: prep.dados, w: prep.w, h: prep.h }) });
      const j = (await r.json().catch(() => ({}))) as { url?: string; erro?: string };
      if (!r.ok || !j.url) throw new Error(j.erro ?? "Não foi possível enviar a imagem.");
      const alt = (prompt("Descreva a imagem em poucas palavras (ajuda quem usa leitor de tela):") ?? "").replace(/"/g, "&quot;");
      inserir(`<img src="${j.url}" alt="${alt}" width="${prep.w}" height="${prep.h}">`);
      if (!capa) setCapa(j.url);
    } catch (e) {
      setMensagem({ tipo: "erro", texto: (e as Error).message });
    } finally {
      setEnviandoImagem(false);
    }
  }

  function trocarModo(novo: "escrever" | "html") {
    if (novo === modo) return;
    if (novo === "html") setCodigo(area.current?.innerHTML ?? "");
    setModo(novo);
  }


  async function salvar(novoEstado: "rascunho" | "publicado") {
    setSalvando(true);
    setMensagem(null);
    const html = htmlAtual();
    const quandoPublicar = dataAuto ? (novoEstado === "publicado" && estado !== "publicado" ? agoraMs() : inicial.publicadoEm || agoraMs()) : new Date(data).getTime();
    try {
      const j = (await pedirPainel({
        acao: "salvar",
        id,
        publicacao: {
          titulo,
          html,
          estado: novoEstado,
          marcadores: marcadores.split(","),
          publicadoEm: quandoPublicar,
          slug: slugAuto ? "" : slug,
          capa,
          resumo,
        },
      })) as { id: string; slug: string };
      setId(j.id);
      setSlug(j.slug);
      setEstado(novoEstado);
      if (dataAuto && novoEstado === "publicado") {
        setData(paraCampoDeData(quandoPublicar));
        setDataAuto(false);
      }
      setSujo(false);
      history.replaceState(null, "", `/painel/publicacoes?editar=${encodeURIComponent(j.id)}`);
      const agendada = novoEstado === "publicado" && quandoPublicar > agoraMs() + 60_000;
      setMensagem({
        tipo: "ok",
        texto: novoEstado === "rascunho" ? "Rascunho salvo." : agendada ? `Agendada para ${new Date(quandoPublicar).toLocaleString("pt-BR")}.` : estado === "publicado" ? "Postagem atualizada." : "Postagem publicada!",
      });
    } catch (e) {
      setMensagem({ tipo: "erro", texto: (e as Error).message });
    } finally {
      setSalvando(false);
    }
  }

  function voltar() {
    if (sujo && !confirm("Há alterações não salvas. Sair mesmo assim?")) return;
    aoVoltar();
  }

  const linkFinal = slugAuto ? slugDe(titulo) || "…" : slug;
  const publicada = estado === "publicado";

  return (
    <div className="ed-editor">
      <div className="ed-topo">
        <button type="button" className="ed-voltar" onClick={voltar} aria-label="Voltar às postagens">
          ←
        </button>
        <input
          className="ed-titulo"
          placeholder="Título"
          aria-label="Título da postagem"
          value={titulo}
          onChange={(e) => {
            setTitulo(e.target.value);
            marcar();
          }}
        />
        <div className="ed-topo__acoes">
          <span className="ed-status">{salvando ? "Salvando…" : sujo ? "Alterações não salvas" : publicada ? "Publicada" : id ? "Rascunho" : "Nova"}</span>
          <button
            type="button"
            className="pn-botao"
            onClick={() => {
              setPrevia(seguro(htmlAtual()));
              janelaPrevia.current?.showModal();
            }}
          >
            Visualizar
          </button>
          {publicada ? (
            <>
              <button type="button" className="pn-botao" disabled={salvando} onClick={() => void salvar("rascunho")}>
                Reverter para rascunho
              </button>
              <button type="button" className="pn-botao pn-botao--forte" disabled={salvando} onClick={() => void salvar("publicado")}>
                Atualizar
              </button>
            </>
          ) : (
            <>
              <button type="button" className="pn-botao" disabled={salvando} onClick={() => void salvar("rascunho")}>
                Salvar
              </button>
              <button type="button" className="pn-botao pn-botao--forte" disabled={salvando} onClick={() => void salvar("publicado")}>
                Publicar
              </button>
            </>
          )}
        </div>
      </div>
      {mensagem ? (
        <p className={mensagem.tipo === "ok" ? "pn-aviso" : "pn-erro"} role={mensagem.tipo === "ok" ? "status" : "alert"}>
          {mensagem.texto}
          {mensagem.tipo === "ok" && publicada && !mensagem.texto.startsWith("Agendada") ? (
            <>
              {" "}
              <a href={`/publicacoes/${slug}`} target="_blank" rel="noopener">
                Ver no site ↗
              </a>
            </>
          ) : null}
        </p>
      ) : null}

      <div className="ed-corpo">
        <div className="ed-principal">
          <div className="ed-barra" role="toolbar" aria-label="Formatação">
            <div className="ed-modo" role="group" aria-label="Modo de edição">
              <button type="button" aria-pressed={modo === "escrever"} onClick={() => trocarModo("escrever")}>
                Escrever
              </button>
              <button type="button" aria-pressed={modo === "html"} onClick={() => trocarModo("html")}>
                HTML
              </button>
            </div>
            {modo === "escrever" ? (
              <>
                <Botao titulo="Desfazer" onClick={() => cmd("undo")}>↶</Botao>
                <Botao titulo="Refazer" onClick={() => cmd("redo")}>↷</Botao>
                <span className="ed-sep" />
                <select
                  aria-label="Estilo do parágrafo"
                  value={bloco}
                  onMouseDown={() => {
                    const s = getSelection();
                    if (s?.rangeCount && area.current?.contains(s.anchorNode)) selecao.current = s.getRangeAt(0).cloneRange();
                  }}
                  onChange={(e) => {
                    setBloco(e.target.value);
                    cmd("formatBlock", `<${e.target.value}>`);
                  }}
                >
                  {BLOCOS.map(([v, n]) => (
                    <option key={v} value={v}>
                      {n}
                    </option>
                  ))}
                </select>
                <span className="ed-sep" />
                <Botao titulo="Negrito" onClick={() => cmd("bold")}>
                  <b>N</b>
                </Botao>
                <Botao titulo="Itálico" onClick={() => cmd("italic")}>
                  <i>I</i>
                </Botao>
                <Botao titulo="Sublinhado" onClick={() => cmd("underline")}>
                  <u>S</u>
                </Botao>
                <Botao titulo="Tachado" onClick={() => cmd("strikeThrough")}>
                  <s>T</s>
                </Botao>
                <label className="ed-ferr ed-cor" title="Cor do texto" onMouseDown={() => {
                  const s = getSelection();
                  if (s?.rangeCount && area.current?.contains(s.anchorNode)) selecao.current = s.getRangeAt(0).cloneRange();
                }}>
                  <span aria-hidden="true">A</span>
                  <input type="color" aria-label="Cor do texto" defaultValue="#8b1a1a" onChange={(e) => cmd("foreColor", e.target.value)} />
                </label>
                <span className="ed-sep" />
                <Botao titulo="Link" onClick={link}>🔗</Botao>
                <Botao titulo={enviandoImagem ? "Enviando imagem…" : "Inserir imagem"} onClick={() => arquivo.current?.click()}>
                  {enviandoImagem ? "…" : "🖼"}
                </Botao>
                <Botao titulo="Inserir vídeo do YouTube" onClick={video}>▶</Botao>
                <span className="ed-sep" />
                <Botao titulo="Alinhar à esquerda" onClick={() => cmd("justifyLeft")}>⯇</Botao>
                <Botao titulo="Centralizar" onClick={() => cmd("justifyCenter")}>≡</Botao>
                <Botao titulo="Alinhar à direita" onClick={() => cmd("justifyRight")}>⯈</Botao>
                <Botao titulo="Justificar" onClick={() => cmd("justifyFull")}>☰</Botao>
                <span className="ed-sep" />
                <Botao titulo="Lista numerada" onClick={() => cmd("insertOrderedList")}>1.</Botao>
                <Botao titulo="Lista com marcadores" onClick={() => cmd("insertUnorderedList")}>•</Botao>
                <Botao titulo="Citação" onClick={() => cmd("formatBlock", "<blockquote>")}>❝</Botao>
                <Botao titulo="Linha divisória" onClick={() => cmd("insertHorizontalRule")}>―</Botao>
                <Botao
                  titulo="Remover formatação"
                  onClick={() => {
                    cmd("removeFormat");
                    cmd("unlink");
                  }}
                >
                  T̸
                </Botao>
              </>
            ) : (
              <span className="ed-dica">Edite o HTML diretamente. Ao voltar para “Escrever”, o texto aparece formatado.</span>
            )}
            <input
              ref={arquivo}
              type="file"
              accept="image/*"
              hidden
              onChange={(e) => {
                const f = e.target.files?.[0];
                e.target.value = "";
                if (f) void imagem(f);
              }}
            />
          </div>

          {modo === "escrever" ? (
            <div
              ref={area}
              className="ed-area pb-texto"
              contentEditable
              suppressContentEditableWarning
              role="textbox"
              aria-multiline="true"
              aria-label="Texto da postagem"
              data-vazio="Escreva aqui a sua postagem…"
              onInput={marcar}
            />
          ) : (
            <textarea
              className="ed-codigo"
              spellCheck={false}
              aria-label="HTML da postagem"
              value={codigo}
              onChange={(e) => {
                setCodigo(e.target.value);
                marcar();
              }}
            />
          )}
        </div>

        <aside className="ed-config" aria-label="Configurações da postagem">
          <h2>Configurações da postagem</h2>

          <details open>
            <summary>Marcadores</summary>
            <input
              value={marcadores}
              placeholder="Separe por vírgulas"
              aria-label="Marcadores"
              onChange={(e) => {
                setMarcadores(e.target.value);
                marcar();
              }}
            />
            {marcadoresUsados.length ? (
              <div className="ed-sugestoes">
                {marcadoresUsados
                  .filter((m) => !marcadores.split(",").map((x) => x.trim()).includes(m))
                  .slice(0, 16)
                  .map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => {
                        setMarcadores((v) => [...v.split(",").map((x) => x.trim()).filter(Boolean), m].join(", "));
                        marcar();
                      }}
                    >
                      + {m}
                    </button>
                  ))}
              </div>
            ) : null}
          </details>

          <details open>
            <summary>{publicada ? "Publicada em" : "Data de publicação"}</summary>
            <label className="ed-opcao">
              <input type="radio" checked={dataAuto} onChange={() => (setDataAuto(true), marcar())} /> Automático
            </label>
            <label className="ed-opcao">
              <input
                type="radio"
                checked={!dataAuto}
                onChange={() => {
                  setDataAuto(false);
                  if (!data) setData(paraCampoDeData(agoraMs()));
                  marcar();
                }}
              />{" "}
              Definir data e hora
            </label>
            {!dataAuto ? (
              <>
                <input type="datetime-local" value={data} aria-label="Data e hora da publicação" onChange={(e) => (setData(e.target.value), marcar())} />
                {data && new Date(data).getTime() > agora + 60_000 ? <p className="ed-nota">Data no futuro: ao publicar, a postagem fica agendada.</p> : null}
              </>
            ) : null}
          </details>

          <details open>
            <summary>Link permanente</summary>
            <label className="ed-opcao">
              <input type="radio" checked={slugAuto} onChange={() => (setSlugAuto(true), marcar())} /> Automático
            </label>
            <label className="ed-opcao">
              <input
                type="radio"
                checked={!slugAuto}
                onChange={() => {
                  setSlugAuto(false);
                  if (!slug) setSlug(slugDe(titulo));
                  marcar();
                }}
              />{" "}
              Personalizado
            </label>
            {!slugAuto ? <input value={slug} aria-label="Link personalizado" onChange={(e) => (setSlug(slugDe(e.target.value)), marcar())} /> : null}
            <p className="ed-nota ed-link">/publicacoes/{linkFinal}</p>
          </details>

          <details open>
            <summary>Imagem de capa</summary>
            <p className="ed-nota">Aparece no cartão da página inicial e ao compartilhar. Sem escolha, usa a primeira imagem do texto.</p>
            <div className="ed-capas">
              <button type="button" aria-pressed={!capa} onClick={() => (setCapa(""), marcar())}>
                Automática
              </button>
              {imagens
                .slice(0, 8)
                .map((u) => (
                  <button key={u} type="button" aria-pressed={capa === u} onClick={() => (setCapa(u), marcar())} title="Usar como capa">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={u} alt="" />
                  </button>
                ))}
            </div>
          </details>

          <details>
            <summary>Descrição de pesquisa</summary>
            <textarea
              rows={4}
              maxLength={300}
              value={resumo}
              placeholder="Resumo para o cartão e para o Google. Vazio: usa o começo do texto."
              aria-label="Descrição de pesquisa"
              onChange={(e) => (setResumo(e.target.value), marcar())}
            />
          </details>
        </aside>
      </div>

      <dialog ref={janelaPrevia} className="ed-previa" aria-label="Visualizar postagem" onClick={(e) => e.target === e.currentTarget && e.currentTarget.close()}>
        <div className="ed-previa__barra">
          <span>Visualização</span>
          <button type="button" className="pn-botao" onClick={() => janelaPrevia.current?.close()}>
            Fechar
          </button>
        </div>
        <article className="ed pg-publicacoes pg-artigo">
          <header className="ed-abertura pb-cabecalho">
            <h1>{titulo || "(sem título)"}</h1>
          </header>
          <div className="pb-texto" dangerouslySetInnerHTML={{ __html: previa }} />
        </article>
      </dialog>
    </div>
  );
}
