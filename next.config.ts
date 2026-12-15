import type { NextConfig } from "next";
import { redirecionamentos } from "./src/lib/redirecionamentos";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  async redirects() {
    return redirecionamentos();
  },
};

export default nextConfig;
