import { satteri } from "@astrojs/markdown-satteri";
import mdx from "@astrojs/mdx";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "astro/config";

export default defineConfig({
  integrations: [mdx()],
  // The page's own files only: the Content-Security-Policy in public/_headers refuses inline styles and scripts.
  build: { format: "file", inlineStylesheets: "never" },
  // Show the text as it is written, without curly quotes.
  markdown: { processor: satteri({ features: { smartPunctuation: false } }), syntaxHighlight: false },
  vite: { plugins: [tailwindcss()], build: { assetsInlineLimit: 0 } },
});
