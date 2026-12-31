"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { JanelaDeEntrada, useConta } from "@/components/conta/Conta";
import { Visitas } from "./Visitas";
import "./administracao.css";

// Administração na página inicial: botão no rodapé, entrada e dashboard de visitas.
// A conta só é consultada depois do primeiro toque no botão.

export function AdministracaoDaInicio() {
  const [pedido, setPedido] = useState(0);
  return (
    <>
      <button type="button" className="adm-abrir" onClick={() => setPedido((n) => n + 1)}>
        Administração
      </button>
      {pedido ? createPortal(<Janelas pedido={pedido} />, document.body) : null}
    </>
  );
}

function Janelas({ pedido }: { pedido: number }) {
  const { usuario, setUsuario, sair } = useConta();
  const entrada = useRef<HTMLDialogElement>(null);
  const painel = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    if (usuario === undefined) return;
    const janela = usuario ? painel.current : entrada.current;
    if (janela && !janela.open) janela.showModal();
  }, [usuario, pedido]);

  return (
    <>
      <JanelaDeEntrada janela={entrada} titulo="Administração" explicacao="Acesso restrito à equipe do Liturgia.br." aoEntrar={setUsuario} />
      {usuario ? (
        <dialog ref={painel} className="adm-janela" aria-labelledby="adm-titulo">
          <header>
            <div>
              <h2 id="adm-titulo">Visitas do site</h2>
              <p>{usuario.email}</p>
            </div>
            <button
              type="button"
              className="adm-botao"
              onClick={() => {
                painel.current?.close();
                void sair();
              }}
            >
              Sair
            </button>
            <button type="button" className="adm-botao" onClick={() => painel.current?.close()}>
              Fechar
            </button>
          </header>
          <div className="adm-corpo">{usuario.admin ? <Visitas /> : <p className="adm-erro">Esta conta não tem acesso à administração.</p>}</div>
        </dialog>
      ) : null}
    </>
  );
}
