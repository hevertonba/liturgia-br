// Cálculos do afinador e da pauta clicável, portados do script da página do Blogger.

export const NOMES = ["Dó", "Dó♯/Ré♭", "Ré", "Ré♯/Mi♭", "Mi", "Fá", "Fá♯/Sol♭", "Sol", "Sol♯/Lá♭", "Lá", "Lá♯/Si♭", "Si"];

export const midiParaHz = (m: number, la4: number) => la4 * Math.pow(2, (m - 69) / 12);
export const nomeDaNota = (m: number) => `${NOMES[((m % 12) + 12) % 12]} ${Math.floor(m / 12) - 1}`;
export const notaMaisProxima = (hz: number, la4: number) => Math.round(69 + 12 * Math.log2(hz / la4));
export const centsDe = (hz: number, m: number, la4: number) => Math.round(1200 * Math.log2(hz / midiParaHz(m, la4)));

/**
 * Estimativa de altura no estilo YIN (diferença normalizada cumulativa), entre 65 e 1000 Hz.
 * Devolve null em silêncio ou quando o sinal não é periódico o bastante.
 */
export function estimarAltura(buf: Float32Array, taxa: number): number | null {
  let media = 0;
  for (let i = 0; i < buf.length; i++) media += buf[i];
  media /= buf.length;
  let energia = 0;
  for (let i = 0; i < buf.length; i++) energia += (buf[i] - media) ** 2;
  if (Math.sqrt(energia / buf.length) < 0.01) return null;

  const minLag = Math.max(2, Math.floor(taxa / 1000));
  const maxLag = Math.min(Math.floor(taxa / 65), Math.floor(buf.length / 2));
  const cmnd = new Float32Array(maxLag + 1);
  let acumulado = 0;
  for (let tau = 1; tau <= maxLag; tau++) {
    let soma = 0;
    for (let i = 0; i < buf.length - maxLag; i += 2) {
      const d = buf[i] - buf[i + tau];
      soma += d * d;
    }
    if (tau >= minLag) {
      acumulado += soma;
      cmnd[tau] = acumulado ? (tau * soma) / acumulado : 1;
    }
  }
  let lag = -1;
  for (let tau = minLag + 1; tau < maxLag; tau++) {
    if (cmnd[tau] < 0.18 && cmnd[tau] <= cmnd[tau + 1]) {
      lag = tau;
      while (lag + 1 < maxLag && cmnd[lag + 1] < cmnd[lag]) lag++;
      break;
    }
  }
  if (lag < 0) {
    let melhor = Infinity;
    for (let tau = minLag; tau <= maxLag; tau++)
      if (cmnd[tau] < melhor) {
        melhor = cmnd[tau];
        lag = tau;
      }
    if (melhor > 0.42) return null;
  }
  let refinado = lag;
  if (lag > minLag && lag < maxLag) {
    const a = cmnd[lag - 1],
      b = cmnd[lag],
      c = cmnd[lag + 1],
      den = a - 2 * b + c;
    if (Math.abs(den) > 1e-9) refinado = lag + (a - c) / (2 * den);
  }
  const hz = taxa / refinado;
  return hz >= 65 && hz <= 1000 ? hz : null;
}

export const mediana = (v: number[]) => [...v].sort((a, b) => a - b)[Math.floor(v.length / 2)];

// ---------- pauta clicável (clave de Sol, 4/4, Dó maior) ----------
export type Duracao = 4 | 2 | 1 | 0.5 | 0.25;
export type Acidente = "" | "^" | "_";
export type NotaDesenhada = { passo: number; letra: string; oitava: number; acidente: Acidente; duracao: Duracao };

const LETRAS = ["C", "D", "E", "F", "G", "A", "B"];
/** Passo 0 = Mi 4 (primeira linha); cada passo é uma linha ou um espaço. */
export function notaDoPasso(passo: number) {
  const diatonica = 2 + passo;
  return { letra: LETRAS[((diatonica % 7) + 7) % 7], oitava: 4 + Math.floor(diatonica / 7) };
}
const SOLFEJO: Record<string, string> = { C: "Dó", D: "Ré", E: "Mi", F: "Fá", G: "Sol", A: "Lá", B: "Si" };
export const NOMES_DURACAO: Record<Duracao, string> = { 4: "semibreve", 2: "mínima", 1: "semínima", 0.5: "colcheia", 0.25: "semicolcheia" };

export function rotuloDaNota(n: NotaDesenhada) {
  const acidente = n.acidente === "^" ? " sustenido" : n.acidente === "_" ? " bemol" : "";
  return `${SOLFEJO[n.letra]}${n.oitava} · ${NOMES_DURACAO[n.duracao]}${acidente}`;
}

function notaAbc(n: NotaDesenhada) {
  const letra =
    n.oitava >= 5 ? n.letra.toLowerCase() + "'".repeat(n.oitava - 5) : n.oitava < 4 ? n.letra + ",".repeat(4 - n.oitava) : n.letra;
  const sufixo = { 4: "4", 2: "2", 1: "", 0.5: "/2", 0.25: "/4" }[n.duracao];
  return n.acidente + letra + sufixo;
}

/** Converte as notas desenhadas em notação ABC, com barras a cada quatro tempos. */
export function notasParaAbc(notas: NotaDesenhada[], andamento: number) {
  let corpo = "",
    tempos = 0;
  for (const n of notas) {
    if (tempos > 0 && tempos + n.duracao > 4.001) {
      corpo += "| ";
      tempos = 0;
    }
    corpo += notaAbc(n) + " ";
    tempos += n.duracao;
    if (tempos >= 3.999) {
      corpo += "| ";
      tempos = 0;
    }
  }
  return `X:1\nT:Partitura criada na pauta · Liturgia.br\nM:4/4\nL:1/4\nQ:1/4=${andamento}\nK:C\n${corpo || "z |"}`;
}
