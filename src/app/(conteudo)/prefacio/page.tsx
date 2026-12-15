import type { Metadata } from "next";
import Link from "@/components/site/LinkInterno";
import { PaginaEditorial, metadadosDaPagina } from "@/components/editorial/PaginaEditorial";
import "@/components/liturgia/liturgico.css";

export const metadata: Metadata = metadadosDaPagina(
  "/prefacio",
  "Os prefácios do Missal Romano organizados por tempo e celebração: Advento, Natal, Quaresma, Páscoa, mistérios do Senhor, Virgem Maria, santos, domingos do Tempo Comum e defuntos.",
);

type Prefacio = { nome: string; tema?: string };

// Catálogo da página original (/p/prefacio.html). Lá os itens não tinham link nem texto.
const CATEGORIAS: { titulo: string; itens: Prefacio[] }[] = [
  {
    titulo: "Advento e Natal",
    itens: [
      { nome: "Advento I", tema: "As duas vindas" },
      { nome: "Advento II", tema: "A espera do Senhor" },
      { nome: "Natal I", tema: "Cristo, luz das nações" },
      { nome: "Natal II", tema: "Restauração do universo" },
      { nome: "Natal III", tema: "O intercâmbio no mistério" },
      { nome: "Epifania", tema: "Cristo revelado" },
    ],
  },
  {
    titulo: "Quaresma e Páscoa",
    itens: [
      { nome: "Quaresma I", tema: "Combate espiritual" },
      { nome: "Quaresma II", tema: "Penitência espiritual" },
      { nome: "Paixão I", tema: "A força da Cruz" },
      { nome: "Páscoa I", tema: "O mistério pascal" },
      { nome: "Páscoa II", tema: "A vida nova em Cristo" },
      { nome: "Ascensão I", tema: "O mistério da ascensão" },
    ],
  },
  {
    titulo: "Mistérios do Senhor",
    itens: [
      { nome: "Santíssima Eucaristia I" },
      { nome: "Santíssima Eucaristia II" },
      { nome: "Coração de Jesus" },
      { nome: "Cristo Rei" },
      { nome: "Santíssima Trindade" },
      { nome: "Espírito Santo" },
    ],
  },
  {
    titulo: "Virgem Maria e Santos",
    itens: [
      { nome: "Virgem Maria I", tema: "Maternidade" },
      { nome: "Virgem Maria II", tema: "Igreja" },
      { nome: "São José", tema: "Missão de José" },
      { nome: "Apóstolos I e II" },
      { nome: "Santos Mártires" },
      { nome: "Santos Pastores" },
    ],
  },
  {
    titulo: "Domingos e comuns",
    itens: [{ nome: "Domingos do Tempo Comum I a VIII" }, { nome: "Prefácios comuns I a VI" }],
  },
  {
    titulo: "Defuntos",
    itens: [
      { nome: "Defuntos I", tema: "A esperança da ressurreição" },
      { nome: "Defuntos II", tema: "Cristo morreu por nós" },
      { nome: "Defuntos III", tema: "Cristo, vida e ressurreição" },
    ],
  },
];

export default function Pagina() {
  return (
    <PaginaEditorial
      classe="pg-liturgico pg-prefacio"
      trilha={[{ rotulo: "Missal Romano", href: "/missal-romano" }, { rotulo: "Prefácios" }]}
    >
      <div className="lt-texto lt-texto--largo">
        <header className="lt-cabecalho">
          <p className="lt-latim">Praefatio</p>
          <h1>Prefácios</h1>
          <p className="lt-introducao">
            O prefácio abre a Oração Eucarística: em nome de todo o povo santo, o sacerdote glorifica a Deus Pai e lhe
            dá graças por toda a obra da salvação ou por algum aspecto particular, conforme o dia, a festa ou o tempo
            litúrgico. Termina sempre com a aclamação do <em>Santo</em>.
          </p>
        </header>
        <div className="lt-prefacios">
          {CATEGORIAS.map((c) => (
            <section key={c.titulo} className="lt-prefacio-grupo">
              <h2>{c.titulo}</h2>
              <ul>
                {c.itens.map((p) => (
                  <li key={p.nome}>
                    <span>{p.nome}</span>
                    {p.tema ? <em>{p.tema}</em> : null}
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
        <p className="lt-nota lt-nota--centro">
          Os textos dos prefácios ainda não estão publicados no Liturgia.br. As Orações Eucarísticas com prefácio
          próprio (II, IV, V, Reconciliação, Diversas Circunstâncias e Missas com Crianças) já o trazem no texto.
        </p>
        <nav className="lt-navegacao" aria-label="Navegação">
          <span />
          <Link href="/missal-romano" className="lt-nav-voltar">
            Missal Romano
          </Link>
          <Link href="/oracao-eucaristica" className="lt-nav-seguinte">
            <span>Ver também</span>Orações Eucarísticas
          </Link>
        </nav>
      </div>
    </PaginaEditorial>
  );
}
