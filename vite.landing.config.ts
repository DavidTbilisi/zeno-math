// The front page for schools, the practice, a sample parent report and the worksheets on their own, for GitHub Pages (.github/workflows/pages.yml):
// npm run build:landing writes dist-landing/, served at https://davidtbilisi.github.io/zeno-math/ (and practice/, report/, worksheets/).
// Only landing.html, practice.html, report.html, worksheets.html, topic.html (the shell of the topic pages, see scripts/landing-layout.mjs) and what
// they import; the app's public/ (Excalidraw's fonts) stays out, landing-public/ (the link preview image) goes in.
import { resolve } from "node:path";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  base: "/zeno-math/",
  publicDir: "landing-public",
  build: {
    outDir: "dist-landing",
    emptyOutDir: true,
    rollupOptions: {
      input: {
        index: resolve(import.meta.dirname, "landing.html"),
        practice: resolve(import.meta.dirname, "practice.html"),
        report: resolve(import.meta.dirname, "report.html"),
        worksheets: resolve(import.meta.dirname, "worksheets.html"),
        topic: resolve(import.meta.dirname, "topic.html"),
      },
    },
  },
});
