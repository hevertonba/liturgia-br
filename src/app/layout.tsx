
import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "liturgia.br",
    template: "%s | Liturgia.br",
  },
  description:
    "Acompanhe a Liturgia Diária da Igreja Católica: leituras, salmos, Evangelho, calendário litúrgico e conteúdos para aprofundar sua vivência da fé.",
  applicationName: "Liturgia.br",
  keywords: [
    "Músicas para Missa",
    "Liturgia Diária",
    "Leituras da Missa",
    "Evangelho do Dia",
    "Calendário Litúrgico",
    "Igreja Católica",
  ],
  authors: [{ name: "Liturgia.br" }],
  metadataBase: new URL("https://liturgia-br.vercel.app"),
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
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <head>
        <link
          id="liturgia-font-awesome"
          rel="stylesheet"
          href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css"
        />
      </head>
      <body className="min-h-full flex flex-col">
        {children}
      </body>
    </html>
  );
}
