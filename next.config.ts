import type { NextConfig } from "next";

// Static export: the whole app is HTML/JS/CSS files with no server code.
// Analysis runs entirely in the visitor's browser (see DECISIONS.md).
const nextConfig: NextConfig = {
  output: "export",
  reactCompiler: true,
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
