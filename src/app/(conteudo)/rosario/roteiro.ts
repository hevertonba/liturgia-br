import { COROAS, ORACOES, LADAINHA, ORDEM_DAS_COROAS, type Coroa } from "./dados";

export type Etapa = {
  titulo: string;
  rubrica: string;
  texto: string;
  dica: string;
  tipo: "oracao" | "capitulo" | "misterio" | "contas" | "ladainha" | "fim";
};

export type OpcoesDoRoteiro = {
  percurso: "hoje" | "completo" | "escolher";
  coroaDeHoje: Coroa;
  coroaEscolhida: Coroa;
  fatima: boolean;
  ladainha: boolean;
  saoMiguel: boolean;
  intencao: string;
};

/** Monta, na ordem, as etapas do guia (era buildSession() no script do Blogger). */
export function montarRoteiro(o: OpcoesDoRoteiro): Etapa[] {
  const etapas: Etapa[] = [];
  const e = (titulo: string, rubrica: string, texto: string, dica = "", tipo: Etapa["tipo"] = "oracao") =>
    etapas.push({ titulo, rubrica, texto, dica, tipo });

  e("Sinal da Cruz", "Início", ORACOES.sinalDaCruz, "Comece em nome da Santíssima Trindade.");
  e("Invocação inicial", "Roteiro do Vaticano", ORACOES.invocacao, "Peça o auxílio de Deus e louve a Santíssima Trindade.");
  e("Oferecimento", "Preparação", ORACOES.oferecimento, "Apresente a intenção do seu Rosário.");
  const intencao = o.intencao.trim();
  if (intencao) e("Intenção pessoal", "Oferecimento", intencao, "Apresente esta intenção a Deus com confiança. Ela fica só nesta página, não é salva nem enviada.");
  e("Ato de contrição", "Preparação · opcional", ORACOES.contricao, "Faça um breve exame do coração; esta oração pode ser omitida.");
  e("Creio", "Na cruz do terço", ORACOES.creio, "Professe a fé da Igreja.");
  e("Pai-Nosso", "Primeira conta grande", ORACOES.paiNosso, "Reze uma vez.");
  ["Fé", "Esperança", "Caridade"].forEach((virtude, i) =>
    e(`Ave-Maria ${i + 1} de 3`, `Pelas virtudes teologais · ${virtude}`, ORACOES.aveMaria, "Reze uma Ave-Maria."),
  );
  e("Glória ao Pai", "Orações iniciais", ORACOES.gloria, "Conclua as orações iniciais.");

  const coroas = o.percurso === "completo" ? ORDEM_DAS_COROAS : [o.percurso === "escolher" ? o.coroaEscolhida : o.coroaDeHoje];
  for (const chave of coroas) {
    const coroa = COROAS[chave];
    e(
      coroa.nome,
      "Coroa dos mistérios",
      "Contemple os cinco acontecimentos da vida de Jesus nesta coroa. A cada dezena, anuncie o mistério e apresente sua intenção.",
      "Ao longo do Rosário completo, as orações iniciais são rezadas apenas uma vez.",
      "capitulo",
    );
    coroa.misterios.forEach((m, i) => {
      e(`${i + 1}º mistério: ${m.titulo}`, `${coroa.nome} · ${m.referencia}`, `${m.meditacao}\n\nFruto para meditar: ${m.fruto}`, "Faça uma pausa em silêncio e apresente sua intenção.", "misterio");
      e("Pai-Nosso", `Dezena ${i + 1} · ${coroa.nome}`, ORACOES.paiNosso, "Reze uma vez.");
      e("Dez Ave-Marias", `Dezena ${i + 1} · ${coroa.nome}`, ORACOES.aveMaria, "Marque cada Ave-Maria depois de rezá-la. O contador só acompanha: reze no seu ritmo.", "contas");
      e("Glória ao Pai", "Conclusão da dezena", ORACOES.gloria, "Reze uma vez, dando glória ao Pai, ao Filho e ao Espírito Santo.");
      if (o.fatima) e("Jaculatória de Fátima", "Após a dezena", ORACOES.fatima, "Invocação devocional opcional, rezada por muitos fiéis ao final de cada dezena.");
    });
  }

  e("Agradecimento", "Encerramento", ORACOES.agradecimento, "Agradeça as graças recebidas.");
  e("Salve-Rainha", "Encerramento mariano", ORACOES.salveRainha, "Reze esta oração mariana.");
  e("Invocação final", "Resposta", "℣. Rogai por nós, Santa Mãe de Deus.\n℟. Para que sejamos dignos das promessas de Cristo.", "Responda com fé.");
  if (o.ladainha) {
    const texto = LADAINHA.map((g) => `${g.titulo}\n${g.invocacoes.map((i) => (g.resposta ? `${i} — ${g.resposta}` : i)).join("\n")}`).join("\n\n");
    e("Ladainha de Nossa Senhora", "Encerramento · opcional", texto, "Proclame cada invocação e responda como indicado.", "ladainha");
    e("Oração conclusiva", "Oremos", ORACOES.conclusiva, "Conclua a Ladainha e o Rosário.");
  } else e("Oração conclusiva", "Encerramento · opcional", ORACOES.conclusiva, "Esta oração pode ser rezada ao final do Rosário.");
  if (o.saoMiguel) e("Oração a São Miguel", "Devoção opcional", ORACOES.saoMiguel, "Pode ser rezada ao final, conforme o costume pessoal.");
  e("Sinal da Cruz", "Fim do Rosário", "Em nome do Pai, e do Filho, e do Espírito Santo. Amém.", "A sua oração foi concluída.", "fim");
  return etapas;
}
