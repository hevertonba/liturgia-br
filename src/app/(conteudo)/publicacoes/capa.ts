/** Versão reduzida da capa (imagens do Blogger/Google aceitam tamanho na URL). Usada no servidor e no navegador. */
export function capaOtimizada(u: string, tamanho = "w800-h500-c") {
  if (!u) return "";
  return /blogspot|blogger|ggpht|googleusercontent/.test(u) ? u.replace(/\/s\d+(-c)?\//, `/${tamanho}/`).replace(/=[swh]\d+[^/]*$/, `=${tamanho}`) : u;
}
