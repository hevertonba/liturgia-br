import { Suspense } from "react";
import type { Metadata } from "next";
import { Cormorant_Garamond, Outfit } from "next/font/google";
import { ContadorDeVisitas } from "@/components/site/ContadorDeVisitas";
import "./globals.css";

// Tipografia da identidade do Liturgia.br (ver --serif e --sans em globals.css).
const serif = Cormorant_Garamond({
  variable: "--font-serif",
  subsets: ["latin", "latin-ext"],
  weight: ["300", "400", "500", "600", "700"],
  style: ["normal", "italic"],
});

const sans = Outfit({
  variable: "--font-sans",
  subsets: ["latin", "latin-ext"],
});

// Aplica, antes da primeira pintura, o tema salvo (mesma chave usada por public/liturgia-home.js)
// e o tamanho de letra escolhido nas páginas de conteúdo.
const temaInicial = `(function(){try{var h=document.documentElement;if(localStorage.getItem("liturgia_theme")==="dark")h.setAttribute("data-theme","dark");var e=localStorage.getItem("liturgia_escala_texto");if(e){h.dataset.escala=e;h.style.setProperty("--ed-escala",e)}}catch(e){}})()`;

export const metadata: Metadata = {
  title: {
    default: "liturgia.br",
    template: "%s | Liturgia.br",
  },
  description:
    "Acompanhe a Liturgia Diária da Igreja Católica: leituras, salmos, Evangelho, calendário litúrgico e conteúdos para aprofundar sua vivência da fé.",
  applicationName: "Liturgia.br",
  icons: { apple: "/icones/apple-touch-icon.png" },
  appleWebApp: { capable: true, title: "Liturgia.br", statusBarStyle: "default" },
  keywords: [
    "Músicas para Missa",
    "Liturgia Diária",
    "Leituras da Missa",
    "Evangelho do Dia",
    "Calendário Litúrgico",
    "Igreja Católica",
  ],
  authors: [{ name: "Liturgia.br" }],
  metadataBase: new URL("https://liturgiabr.vercel.app"),
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: "Liturgia.br | Liturgia Diária",
    description:
      "A Palavra de Deus e a liturgia da Igreja Católica ao seu alcance.",
    type: "website",
    locale: "pt_BR",
    siteName: "Liturgia.br",
  },
};

export default function RootLayout({
  children,
}: LayoutProps<"/">) {
  return (
    <html
      lang="pt-BR"
      className={`${serif.variable} ${sans.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: temaInicial }} />
        <link
          id="liturgia-font-awesome"
          rel="stylesheet"
          href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css"
        />
      </head>
      <body className="min-h-full flex flex-col">
        {children}
        <Suspense fallback={null}>
          <ContadorDeVisitas />
        </Suspense>
      </body>
    </html>
  );
}
