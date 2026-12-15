import { datasMoveis, dia, diasEntre, somarDias } from "@/lib/calendario-liturgico";

// Indulgências plenárias ligadas a dias do ano, segundo o Manual das Indulgências
// (Enchiridion Indulgentiarum, 4ª ed., 1999) e o decreto da Penitenciaria Apostólica sobre
// o Domingo da Divina Misericórdia (2002). Resumo para orientação; o texto oficial prevalece.

export type DiaDeIndulgencia = {
  id: string;
  inicio: Date;
  /** Último dia, quando a concessão vale por vários dias seguidos. */
  fim?: Date;
  titulo: string;
  obra: string;
  /** Observação (por exemplo, "só pelos defuntos"). */
  nota?: string;
};

export function indulgenciasDoAno(ano: number): DiaDeIndulgencia[] {
  const m = datasMoveis(ano);
  const sextasDaQuaresma: DiaDeIndulgencia[] = [];
  for (let d = somarDias(m.cinzas, 2); diasEntre(d, m.sextaSanta) > 0; d = somarDias(d, 7)) {
    sextasDaQuaresma.push({
      id: `quaresma-${d.getMonth() + 1}-${d.getDate()}`,
      inicio: d,
      titulo: "Sexta-feira da Quaresma",
      obra: "Depois da Comunhão, rezar diante de uma imagem de Jesus crucificado a oração “Eis-me aqui, ó bom e dulcíssimo Jesus”.",
    });
  }
  const lista: DiaDeIndulgencia[] = [
    {
      id: "ano-novo",
      inicio: dia(ano, 1, 1),
      titulo: "1º de janeiro",
      obra: "Participar da recitação ou do canto público do hino “Vinde, Espírito Criador” (Veni Creator), pedindo a graça de Deus para o novo ano.",
    },
    ...sextasDaQuaresma,
    {
      id: "quinta-santa",
      inicio: m.quintaSanta,
      titulo: "Quinta-feira Santa",
      obra: "Rezar ou cantar com devoção o “Tão sublime Sacramento” (Tantum ergo) durante a solene reposição do Santíssimo, depois da Missa da Ceia do Senhor.",
    },
    {
      id: "sexta-santa",
      inicio: m.sextaSanta,
      titulo: "Sexta-feira Santa",
      obra: "Participar devotamente da adoração da Cruz na celebração solene da Paixão do Senhor.",
    },
    {
      id: "vigilia-pascal",
      inicio: somarDias(m.pascoa, -1),
      titulo: "Vigília Pascal",
      obra: "Renovar as promessas do Batismo na celebração da Vigília Pascal (também no aniversário do próprio Batismo, com qualquer fórmula aprovada).",
    },
    {
      id: "pascoa",
      inicio: m.pascoa,
      titulo: "Domingo de Páscoa",
      obra: "Receber com devoção a bênção “Urbi et Orbi” do Papa, também pelo rádio, pela televisão ou pela internet, quando transmitida ao vivo.",
    },
    {
      id: "misericordia",
      inicio: somarDias(m.pascoa, 7),
      titulo: "Domingo da Divina Misericórdia",
      obra: "Participar, numa igreja ou capela, de orações em honra da Divina Misericórdia, ou rezar diante do Santíssimo um Pai-Nosso, o Creio e uma invocação a Jesus misericordioso (por exemplo, “Jesus misericordioso, confio em vós”).",
    },
    {
      id: "pentecostes",
      inicio: m.pentecostes,
      titulo: "Pentecostes",
      obra: "Participar da recitação ou do canto público do hino “Vinde, Espírito Criador” (Veni Creator).",
    },
    {
      id: "sagrado-coracao",
      inicio: m.sagradoCoracao,
      titulo: "Sagrado Coração de Jesus",
      obra: "Rezar publicamente o Ato de reparação ao Sagrado Coração de Jesus (“Jesus dulcíssimo, cujo imenso amor…”).",
    },
    {
      id: "pedro-paulo",
      inicio: dia(ano, 6, 29),
      titulo: "São Pedro e São Paulo",
      obra: "Usar com devoção um objeto de piedade (terço, crucifixo, medalha) abençoado pelo Papa ou por um bispo, acrescentando a profissão de fé (o Creio).",
    },
    {
      id: "porciuncula",
      inicio: dia(ano, 8, 2),
      titulo: "Perdão de Assis (Porciúncula)",
      obra: "Visitar devotamente a igreja paroquial (ou uma igreja franciscana) e ali rezar um Pai-Nosso e o Creio.",
    },
    {
      id: "finados-semana",
      inicio: dia(ano, 11, 1),
      fim: dia(ano, 11, 8),
      titulo: "De 1º a 8 de novembro",
      obra: "Visitar devotamente um cemitério e rezar, mesmo só mentalmente, pelos fiéis defuntos.",
      nota: "Aplicável somente às almas do purgatório; uma vez por dia, em cada um dos oito dias.",
    },
    {
      id: "finados",
      inicio: dia(ano, 11, 2),
      titulo: "Dia de Finados",
      obra: "Visitar devotamente uma igreja ou oratório e ali rezar um Pai-Nosso e o Creio.",
      nota: "Aplicável somente às almas do purgatório.",
    },
    {
      id: "cristo-rei",
      inicio: m.cristoRei,
      titulo: "Nosso Senhor Jesus Cristo, Rei do Universo",
      obra: "Rezar publicamente o Ato de consagração do gênero humano a Cristo Rei (“Jesus dulcíssimo, Redentor do gênero humano…”).",
    },
    {
      id: "natal",
      inicio: dia(ano, 12, 25),
      titulo: "Natal do Senhor",
      obra: "Receber com devoção a bênção “Urbi et Orbi” do Papa, também pelo rádio, pela televisão ou pela internet, quando transmitida ao vivo.",
    },
    {
      id: "fim-de-ano",
      inicio: dia(ano, 12, 31),
      titulo: "Último dia do ano",
      obra: "Participar da recitação ou do canto público do hino “A vós, ó Deus, louvamos” (Te Deum), em ação de graças pelo ano que termina.",
    },
  ];
  return lista.sort((a, b) => a.inicio.getTime() - b.inicio.getTime());
}

const vale = (d: DiaDeIndulgencia, hoje: Date) => diasEntre(d.inicio, hoje) >= 0 && diasEntre(hoje, d.fim ?? d.inicio) >= 0;

/** Concessões do dia (pode haver duas, como em 2 de novembro). */
export function indulgenciasDeHoje(hoje: Date) {
  return indulgenciasDoAno(hoje.getFullYear()).filter((d) => vale(d, hoje));
}

/** As próximas, a partir de hoje (atravessando a virada do ano). */
export function proximasIndulgencias(hoje: Date, quantas = 6) {
  const ano = hoje.getFullYear();
  return [...indulgenciasDoAno(ano), ...indulgenciasDoAno(ano + 1)]
    .filter((d) => diasEntre(hoje, d.fim ?? d.inicio) >= 0 && !vale(d, hoje))
    .slice(0, quantas);
}
