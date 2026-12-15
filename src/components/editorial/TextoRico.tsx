import { Fragment, type ReactNode } from "react";

// Interpreta um texto com a marcação mínima que veio dos dados do Blogger (<em>, <strong>,
// <br>) e devolve elementos React. Qualquer outra coisa é mostrada como texto, sem HTML:
// não há dangerouslySetInnerHTML.

const MARCA = /<(\/?)(em|strong|i|b)>|<br\s*\/?>/gi;

export function TextoRico({ texto }: { texto: string }): ReactNode {
  const raiz: ReactNode[] = [];
  const pilha: { tag: "em" | "strong"; filhos: ReactNode[] }[] = [];
  const atual = () => (pilha.length ? pilha[pilha.length - 1].filhos : raiz);
  let pos = 0;
  let chave = 0;
  for (const m of texto.matchAll(MARCA)) {
    if (m.index! > pos) atual().push(texto.slice(pos, m.index));
    pos = m.index! + m[0].length;
    if (!m[2]) {
      atual().push(<br key={chave++} />);
      continue;
    }
    const tag = /^(em|i)$/i.test(m[2]) ? "em" : "strong";
    if (!m[1]) pilha.push({ tag, filhos: [] });
    else if (pilha.length && pilha[pilha.length - 1].tag === tag) {
      const { tag: T, filhos } = pilha.pop()!;
      atual().push(<T key={chave++}>{filhos}</T>);
    }
  }
  if (pos < texto.length) atual().push(texto.slice(pos));
  // Marcas não fechadas: o conteúdo entra como texto simples
  while (pilha.length) atual().push(...pilha.pop()!.filhos);
  return <Fragment>{raiz}</Fragment>;
}
