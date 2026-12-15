"use client";

import { useRef, type ReactNode } from "react";

// Cartão que abre um documento (PDF, Google Drive) numa janela sobre a página. Substitui
// abrirModalPDF()/fecharModal() do Blogger. Usa <dialog> nativo: foco preso na janela,
// Esc fecha e a página de trás fica inerte. Endereços sem https não podem ser embutidos
// numa página https, então esses abrem direto numa nova aba.

export function LeitorDocumento({
  url,
  titulo,
  className,
  children,
}: {
  url: string;
  titulo: string;
  className?: string;
  children: ReactNode;
}) {
  const dialogo = useRef<HTMLDialogElement>(null);
  const iframe = useRef<HTMLIFrameElement>(null);
  const embutivel = url.startsWith("https://");

  // O botão (ou link) fica no fim do cartão e, pelo CSS, cobre o cartão inteiro: o conteúdo
  // continua sendo título e texto, e não um bloco dentro de um botão.
  if (!embutivel) {
    return (
      <div className={className}>
        {children}
        <a href={url} target="_blank" rel="noopener noreferrer" className="book-action leitor__gatilho">
          Abrir documento <i className="fas fa-up-right-from-square" aria-hidden="true" />
          <span className="sr-only"> ({titulo}, em nova aba)</span>
        </a>
      </div>
    );
  }

  function abrir() {
    if (iframe.current && iframe.current.src !== url) iframe.current.src = url;
    dialogo.current?.showModal();
  }
  function fechar() {
    dialogo.current?.close();
  }

  return (
    <>
      <div className={className}>
        {children}
        <button type="button" className="book-action leitor__gatilho" onClick={abrir} aria-haspopup="dialog">
          Ler documento <i className="fas fa-arrow-right" aria-hidden="true" />
          <span className="sr-only"> ({titulo})</span>
        </button>
      </div>
      <dialog
        ref={dialogo}
        className="leitor"
        aria-label={titulo}
        onClick={(e) => {
          if (e.target === e.currentTarget) fechar();
        }}
        onClose={() => {
          // Para o carregamento ao fechar
          if (iframe.current) iframe.current.src = "about:blank";
        }}
      >
        <div className="leitor__caixa">
          <header className="leitor__topo">
            <span className="leitor__titulo">{titulo}</span>
            <a href={url} target="_blank" rel="noopener noreferrer" className="leitor__externo">
              <i className="fas fa-up-right-from-square" aria-hidden="true" /> Abrir em nova aba
            </a>
            <button type="button" className="leitor__fechar" onClick={fechar} aria-label="Fechar documento">
              <i className="fas fa-xmark" aria-hidden="true" />
            </button>
          </header>
          <iframe ref={iframe} title={titulo} className="leitor__quadro" />
        </div>
      </dialog>
    </>
  );
}
