import Link from "@/components/site/LinkInterno";
import { Lema } from "@/components/site/Lema";

/** Rodapé das páginas internas (mesmo conteúdo do rodapé da página inicial). */
export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="container">
        <Lema />
        <div className="footer-columns">
          <div className="footer-column">
            <h2>Liturgia</h2>
            <Link href="/liturgia">Liturgia Diária</Link>
            <Link href="/ano-liturgico">Ano Litúrgico</Link>
            <Link href="/santa-missa">Estrutura da Missa</Link>
          </div>
          <div className="footer-column">
            <h2>Espiritualidade</h2>
            <Link href="/santo-do-dia">Santo do Dia</Link>
            <Link href="/oracoes">Orações</Link>
            <Link href="/vela-virtual">Vela Virtual</Link>
          </div>
          <div className="footer-column">
            <h2>Música</h2>
            <Link href="/musicas-para-missa">Músicas para Missa</Link>
            <Link href="/musica-sacra">Música Sacra</Link>
            <a href="https://www.cnbb.org.br/liturgia-diaria/" target="_blank" rel="noopener noreferrer">
              Fonte oficial CNBB
            </a>
          </div>
        </div>
        <Link href="/apoie" className="footer-apoio">
          <i className="fas fa-heart" aria-hidden="true" /> Apoie o Liturgia.br
        </Link>
        <nav className="footer-nav" aria-label="Institucional">
          <Link href="/sobre-nos">Sobre Nós</Link>
          <Link href="/politica-de-privacidade">Política de Privacidade</Link>
          <Link href="/termos-e-condicoes-gerais-de-uso">Termos de Uso</Link>
        </nav>
        <div className="social-row">
          <a aria-label="Instagram" className="icon-btn" href="https://www.instagram.com/liturgia.br/" target="_blank" rel="noopener noreferrer">
            <i className="fab fa-instagram" aria-hidden="true" />
          </a>
          <a aria-label="TikTok" className="icon-btn" href="https://www.tiktok.com/@liturgia.br" target="_blank" rel="noopener noreferrer">
            <i className="fab fa-tiktok" aria-hidden="true" />
          </a>
        </div>
        <div className="footer-source">
          © {2026} Liturgia.br — Conteúdo para oração, formação e serviço à Igreja.
        </div>
      </div>
    </footer>
  );
}
