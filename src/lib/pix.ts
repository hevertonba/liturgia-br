// Pix estático (BR Code, padrão do Banco Central). A chave é pública: aparece na página de apoio.

export const CHAVE_PIX = "hss.contato.br@gmail.com";
/** Código gerado pelo dono da conta, sem valor: quem apoia digita quanto quer dar. */
const CODIGO_BASE = "00020126460014BR.GOV.BCB.PIX0124hss.contato.br@gmail.com5204000053039865802BR5901N6001C62190515LITURGIABRAPOIO6304B0F5";

/** CRC-16/CCITT-FALSE, exigido no fim do código. */
export function crc16(s: string) {
  let c = 0xffff;
  for (const b of new TextEncoder().encode(s)) {
    c ^= b << 8;
    for (let i = 0; i < 8; i++) c = (c & 0x8000 ? (c << 1) ^ 0x1021 : c << 1) & 0xffff;
  }
  return c.toString(16).toUpperCase().padStart(4, "0");
}

/** Código "copia e cola". Com valor, inclui o campo 54 (logo depois da moeda) e refaz o CRC. */
export function codigoPix(reais?: number) {
  if (!reais) return CODIGO_BASE;
  const valor = reais.toFixed(2);
  const campo = `54${String(valor.length).padStart(2, "0")}${valor}`;
  const semCrc = CODIGO_BASE.slice(0, -4).replace("5303986", `5303986${campo}`);
  return semCrc + crc16(semCrc);
}
