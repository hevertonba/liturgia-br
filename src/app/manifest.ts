import type { MetadataRoute } from "next";

// Permite instalar o Liturgia.br na tela inicial do celular (necessário para os lembretes no iPhone).
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Liturgia.br",
    short_name: "Liturgia.br",
    description: "Liturgia Diária, Evangelho, orações, Bíblia e música para a Missa.",
    lang: "pt-BR",
    start_url: "/",
    scope: "/",
    display: "standalone",
    background_color: "#f7f5f0",
    theme_color: "#2e7d32",
    icons: [
      { src: "/icones/icone-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icones/icone-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icones/icone-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
    shortcuts: [
      { name: "Liturgia de hoje", url: "/liturgia" },
      { name: "Orações", url: "/oracoes" },
      { name: "Comunidade", url: "/comunidade" },
    ],
  };
}
