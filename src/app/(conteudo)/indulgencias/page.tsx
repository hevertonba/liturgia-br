import type { Metadata } from "next";
import { PaginaEditorial, metadadosDaPagina } from "@/components/editorial/PaginaEditorial";
import { CalendarioDeIndulgencias } from "./CalendarioDeIndulgencias";
import "./pagina.css";

export const metadata: Metadata = metadadosDaPagina(
  "/indulgencias",
  "Guia das Indulgências: o que são, as condições para a indulgência plenária, obras de todos os dias e o calendário das indulgências plenárias do ano.",
);

const CONDICOES = [
  { titulo: "Confissão sacramental", texto: "Pode ser feita alguns dias antes ou depois (cerca de vinte dias). Uma só confissão serve para várias indulgências plenárias." },
  { titulo: "Comunhão eucarística", texto: "De preferência no mesmo dia da obra. Para cada indulgência plenária, uma Comunhão." },
  { titulo: "Oração pelas intenções do Papa", texto: "Basta rezar um Pai-Nosso e uma Ave-Maria; pode-se acrescentar outra oração, conforme a devoção de cada um." },
  { titulo: "Desapego de todo pecado", texto: "Não ter afeição a nenhum pecado, nem mesmo venial. Se faltar essa disposição plena, a indulgência será parcial." },
];

const SEMPRE = [
  { titulo: "Adoração ao Santíssimo", texto: "Adorar Jesus no Santíssimo Sacramento por pelo menos meia hora." },
  { titulo: "Leitura da Sagrada Escritura", texto: "Ler a Bíblia, como leitura espiritual, por pelo menos meia hora (também ouvir a leitura, em áudio ou vídeo)." },
  { titulo: "Via-Sacra", texto: "Rezar a Via-Sacra diante das estações legitimamente erigidas, passando de uma à outra e meditando a Paixão." },
  { titulo: "Terço em comunidade", texto: "Rezar o Terço (cinco dezenas seguidas) numa igreja ou oratório, em família, comunidade religiosa ou associação piedosa." },
];

export default function Pagina() {
  return (
    <PaginaEditorial classe="pg-indulgencias" trilha={[{ rotulo: "Espiritualidade" }, { rotulo: "Indulgências" }]}>
      <header className="ed-abertura">
        <p className="ed-sobretitulo">Tesouro da Igreja</p>
        <h1>Guia das Indulgências</h1>
        <p className="ed-lead">
          Uma indulgência é a remissão, diante de Deus, da pena temporal devida pelos pecados já perdoados quanto à culpa. A Igreja a concede, como dispensadora dos
          méritos de Cristo e dos santos, a quem cumpre determinadas obras com as devidas disposições.
        </p>
      </header>

      <section className="ind-secao">
        <h2>O que é, em poucas palavras</h2>
        <p>
          Na Confissão, Deus perdoa a culpa do pecado. Mas o pecado deixa marcas, um apego desordenado que precisa ser purificado, nesta vida ou depois dela, no
          purgatório: é a chamada <em>pena temporal</em>. A indulgência apaga essa pena, total ou parcialmente (Catecismo, n. 1471-1479).
        </p>
        <div className="ind-tipos">
          <div>
            <h3>Plenária</h3>
            <p>Remite toda a pena temporal. Pode ser recebida uma vez por dia (com exceção do perigo de morte, que permite uma segunda).</p>
          </div>
          <div>
            <h3>Parcial</h3>
            <p>Remite parte da pena. Pode ser recebida várias vezes ao dia, sempre que se cumpre a obra prescrita com o coração contrito.</p>
          </div>
        </div>
        <p>
          Toda indulgência pode ser aplicada a si mesmo ou, como sufrágio, aos fiéis defuntos. Nunca a outra pessoa viva. Para recebê-la, é preciso estar batizado, em
          estado de graça ao terminar a obra e ter a intenção, ao menos geral, de ganhá-la.
        </p>
      </section>

      <section className="ind-secao">
        <h2>As condições da indulgência plenária</h2>
        <p>Além de realizar a obra indicada, pedem-se estas quatro condições:</p>
        <ol className="ind-condicoes">
          {CONDICOES.map((c) => (
            <li key={c.titulo}>
              <h3>{c.titulo}</h3>
              <p>{c.texto}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="ind-secao">
        <h2>Em qualquer dia do ano</h2>
        <p>Estas obras concedem indulgência plenária todos os dias, cumpridas as condições:</p>
        <ul className="ind-sempre">
          {SEMPRE.map((s) => (
            <li key={s.titulo}>
              <h3>{s.titulo}</h3>
              <p>{s.texto}</p>
            </li>
          ))}
        </ul>
        <p className="ind-nota">
          Quem estiver em perigo de morte e não puder ter um sacerdote recebe indulgência plenária na hora da morte, se habitualmente rezou alguma oração durante a
          vida. A Igreja supre as três condições habituais.
        </p>
      </section>

      <CalendarioDeIndulgencias />

      <section className="ind-secao ind-fonte">
        <p>
          Fonte: <em>Manual das Indulgências</em> (Enchiridion Indulgentiarum, 4ª edição, 1999), Penitenciaria Apostólica; decreto sobre o Domingo da Divina
          Misericórdia (2002); Catecismo da Igreja Católica, n. 1471-1479. Este guia é um resumo; em caso de dúvida, consulte um sacerdote. Em anos jubilares, o Papa
          concede indulgências próprias, além destas.
        </p>
      </section>
    </PaginaEditorial>
  );
}
