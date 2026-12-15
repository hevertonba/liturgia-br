import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    // Conteúdo migrado do Blogger: muitas imagens vêm de sites externos sem dimensões
    // conhecidas; usamos <img loading="lazy"> em vez de next/image nesses arquivos.
    files: ["src/app/(conteudo)/**/conteudo.tsx", "src/app/(conteudo)/episcopado/insignias.tsx"],
    rules: { "@next/next/no-img-element": "off" },
  },
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    // Referência bruta da migração (não é código da aplicação)
    "content/**",
  ]),
]);

export default eslintConfig;
