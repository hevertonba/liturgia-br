"use client";

import { useCallback, useEffect, useId, useState, type FormEvent, type RefObject } from "react";
import "./conta.css";

// Conta do visitante no navegador: só conversa com /api/conta. Não guarda token nem senha: a sessão
// vive em cookies HttpOnly que o JavaScript da página não consegue ler.

export type UsuarioDoSite = { uid: string; email: string; nome: string; admin: boolean };

export async function pedirConta(corpo: Record<string, unknown>) {
  const r = await fetch("/api/conta", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(corpo) });
  const j = (await r.json().catch(() => ({}))) as { usuario?: UsuarioDoSite; erro?: string };
  if (!r.ok) throw new Error(j.erro ?? "Não foi possível concluir. Tente novamente.");
  return j;
}

/** Quem está conectado. `undefined` enquanto carrega. */
export function useConta() {
  const [usuario, setUsuario] = useState<UsuarioDoSite | null | undefined>(undefined);
  const recarregar = useCallback(
    () =>
      fetch("/api/conta", { cache: "no-store" })
        .then((r) => r.json() as Promise<{ usuario: UsuarioDoSite | null }>)
        .then((j) => setUsuario(j.usuario))
        .catch(() => setUsuario(null)),
    [],
  );
  useEffect(() => {
    void recarregar();
  }, [recarregar]);
  const sair = useCallback(async () => {
    await pedirConta({ acao: "sair" }).catch(() => {});
    setUsuario(null);
  }, []);
  return { usuario, setUsuario, recarregar, sair };
}

type Modo = "entrar" | "cadastrar" | "recuperar";

/** Janela de entrada (<dialog>): entrar, criar conta (opcional) e recuperar a senha. */
export function JanelaDeEntrada({
  janela,
  titulo = "Entrar",
  explicacao,
  permitirCadastro = false,
  pedido,
  aoEntrar,
}: {
  janela: RefObject<HTMLDialogElement | null>;
  titulo?: string;
  explicacao?: string;
  permitirCadastro?: boolean;
  /** Abre já num modo (ex.: "cadastrar"); um objeto novo a cada pedido. */
  pedido?: { modo: "entrar" | "cadastrar" };
  aoEntrar: (u: UsuarioDoSite) => void;
}) {
  const ids = useId();
  const [modo, setModo] = useState<Modo>("entrar");
  const [erro, setErro] = useState("");
  const [aviso, setAviso] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [pedidoVisto, setPedidoVisto] = useState(pedido);
  if (pedido !== pedidoVisto) {
    setPedidoVisto(pedido);
    if (pedido) {
      setModo(pedido.modo);
      setErro("");
      setAviso("");
    }
  }

  function trocar(m: Modo) {
    setModo(m);
    setErro("");
    setAviso("");
  }

  async function enviar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const dados = Object.fromEntries(new FormData(form)) as Record<string, string>;
    if (modo === "cadastrar" && dados.senha !== dados.confirmacao) {
      setErro("As senhas não conferem.");
      return;
    }
    setErro("");
    setEnviando(true);
    try {
      const j = await pedirConta({ acao: modo, email: dados.email, senha: dados.senha, nome: dados.nome });
      if (modo === "recuperar") {
        setAviso("Se houver uma conta com esse e-mail, enviamos um link para criar uma nova senha. Confira também o spam.");
        return;
      }
      form.reset();
      janela.current?.close();
      if (j.usuario) aoEntrar(j.usuario);
    } catch (falha) {
      setErro((falha as Error).message);
    } finally {
      setEnviando(false);
    }
  }

  const tituloDoModo = modo === "cadastrar" ? "Criar conta" : modo === "recuperar" ? "Recuperar senha" : titulo;
  return (
    <dialog
      ref={janela}
      className="conta-janela"
      aria-labelledby={`${ids}-t`}
      onClose={() => trocar("entrar")}
      onClick={(e) => e.target === e.currentTarget && e.currentTarget.close()}
    >
      <button type="button" className="conta-fechar" onClick={() => janela.current?.close()} aria-label="Fechar">
        ×
      </button>
      <h2 id={`${ids}-t`}>{tituloDoModo}</h2>
      {explicacao && modo === "entrar" ? <p className="conta-explicacao">{explicacao}</p> : null}
      <form onSubmit={enviar} noValidate={false}>
        {modo === "cadastrar" ? (
          <>
            <label htmlFor={`${ids}-nome`}>Nome de exibição</label>
            <input id={`${ids}-nome`} name="nome" type="text" required minLength={2} maxLength={40} autoComplete="nickname" />
          </>
        ) : null}
        <label htmlFor={`${ids}-email`}>E-mail</label>
        <input id={`${ids}-email`} name="email" type="email" required maxLength={200} autoComplete="email" />
        {modo !== "recuperar" ? (
          <>
            <label htmlFor={`${ids}-senha`}>Senha</label>
            <input
              id={`${ids}-senha`}
              name="senha"
              type="password"
              required
              minLength={modo === "cadastrar" ? 8 : 1}
              maxLength={128}
              autoComplete={modo === "cadastrar" ? "new-password" : "current-password"}
            />
          </>
        ) : null}
        {modo === "cadastrar" ? (
          <>
            <label htmlFor={`${ids}-conf`}>Repita a senha</label>
            <input id={`${ids}-conf`} name="confirmacao" type="password" required minLength={8} maxLength={128} autoComplete="new-password" />
            <p className="conta-nota">Mínimo de 8 caracteres. A senha fica só com o serviço de contas do Google (Firebase); o site não a guarda.</p>
          </>
        ) : null}
        <p className="conta-erro" role="alert">
          {erro}
        </p>
        {aviso ? (
          <p className="conta-aviso" role="status">
            {aviso}
          </p>
        ) : null}
        <button type="submit" className="ed-botao conta-enviar" disabled={enviando}>
          {enviando ? "Aguarde…" : modo === "cadastrar" ? "Criar conta" : modo === "recuperar" ? "Enviar link" : "Entrar"}
        </button>
      </form>
      <div className="conta-links">
        {modo !== "entrar" ? (
          <button type="button" onClick={() => trocar("entrar")}>
            Já tenho conta
          </button>
        ) : (
          <>
            <button type="button" onClick={() => trocar("recuperar")}>
              Esqueci a senha
            </button>
            {permitirCadastro ? (
              <button type="button" onClick={() => trocar("cadastrar")}>
                Criar uma conta
              </button>
            ) : null}
          </>
        )}
      </div>
    </dialog>
  );
}
