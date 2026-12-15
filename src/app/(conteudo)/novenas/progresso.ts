// Progresso das novenas, guardado só neste aparelho (localStorage).
export type MinhaNovena = { inicio: string; feitos: number[] };
export type MinhasNovenas = Record<string, MinhaNovena>;
export const CHAVE_NOVENAS = "liturgia:novenas";
export const VAZIO: MinhasNovenas = {};

export const hojeIso = () => isoDe(new Date());
export function isoDe(d: Date) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}
export const diasEntreIso = (a: string, b: string) => Math.round((Date.parse(`${b}T12:00`) - Date.parse(`${a}T12:00`)) / 86_400_000);

/** Dia da novena em que a pessoa está hoje (1 a 9; acima de 9, a novena já passou do prazo). */
export function diaDaMinhaNovena(m: MinhaNovena, hoje: string) {
  return Math.max(1, diasEntreIso(m.inicio, hoje) + 1);
}
