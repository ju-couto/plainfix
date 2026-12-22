import type { NextConfig } from "next";

// Static export: the whole app is HTML/JS/CSS files with no server code.
// Analysis runs entirely in the visitor's browser (see DECISIONS.md).
const nextConfig: NextConfig = {
  output: "export",
  reactCompiler: true,
  // Needed for a site-wide 404 with one root layout per language.
  experimental: { globalNotFound: true },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
