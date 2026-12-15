/** Minúsculas e sem acentos: para buscas que acham "oracao" em "Oração". */
export const semAcento = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase();

/** Remove a marcação mínima (<strong>, <em>, <br>) dos textos vindos do Blogger. */
export const semMarcas = (s: string) => s.replace(/<[^>]+>/g, " ");
