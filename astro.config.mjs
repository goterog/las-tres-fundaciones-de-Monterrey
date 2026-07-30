import { defineConfig } from "astro/config";
import sitemap from "@astrojs/sitemap";

export default defineConfig({
  site: "https://las-tres-fundaciones-de-monterrey.vercel.app",
  output: "static",
  integrations: [sitemap()],
  markdown: { shikiConfig: { theme: "github-light" } },
  vite: { server: { fs: { strict: false } } }
});
