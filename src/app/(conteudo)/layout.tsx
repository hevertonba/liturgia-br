import { SiteFooter } from "@/components/site/SiteFooter";
import { SiteHeader } from "@/components/site/SiteHeader";
import "./editorial.css";

// Layout das páginas de conteúdo migradas do Blogger. A página inicial (/) e a
// Liturgia Diária (/liturgia) ficam fora deste grupo e mantêm a própria estrutura.
export default function ConteudoLayout({ children }: LayoutProps<"/">) {
  return (
    <>
      <SiteHeader />
      <main id="conteudo" tabIndex={-1} className="pagina">
        {children}
      </main>
      <SiteFooter />
    </>
  );
}
