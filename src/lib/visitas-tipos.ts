// Formatos da contagem de visitas usados no servidor e no navegador.

export const ORIGENS = ["direto", "google", "instagram", "facebook", "whatsapp", "youtube", "tiktok", "outros"] as const;
export type Origem = (typeof ORIGENS)[number];

export type DiaDeVisitas = {
  data: string;
  vistas: number;
  visitantes: number;
  /** Visitantes do dia que vieram pelo celular. */
  celular: number;
  paginas: Record<string, number>;
  origens: Record<string, number>;
};
export type ResumoDeVisitas = { hoje: string; pessoasNoMes: number; dias: DiaDeVisitas[]; /** Todas as páginas do site. */ paginas: { caminho: string; titulo: string }[] };
