// Canto da Via-Sacra "A morrer crucificado" (Paulo Roberto): uma estrofe por estação.
// Cada trecho vai do início da estrofe daquela estação até o início da seguinte, para o canto
// nunca passar para a estação de outra etapa. A Abertura toca a introdução instrumental.
// Tempos (em segundos) medidos sobre public/audio/via-sacra-a-morrer-crucificado.mp3 pelo início da
// primeira palavra de cada estrofe (reconhecimento de voz), com cerca de 0,7 s de folga antes.

export const CANTO = {
  arquivo: "/audio/via-sacra-a-morrer-crucificado.mp3",
  titulo: "A morrer crucificado",
  autor: "Paulo Roberto",
};

/** Início de cada etapa no áudio: índice 0 = Abertura (introdução), 1 a 15 = estrofes. */
const INICIOS = [0, 23.4, 75.8, 98.9, 127.6, 151.3, 180.1, 203.6, 232.6, 255.7, 284.6, 307.7, 337.1, 360.3, 389.3, 412.4];
const FIM = 458;

/** Trecho [início, fim] do canto da etapa i (mesma ordem de ESTACOES). */
export function trechoDoCanto(i: number): [number, number] | null {
  if (i < 0 || i >= INICIOS.length) return null;
  return [INICIOS[i], INICIOS[i + 1] ?? FIM];
}
