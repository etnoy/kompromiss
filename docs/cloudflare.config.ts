import { defineConfig } from "cf/config";

// An assets-only Worker that serves the static Docusaurus build.
export default defineConfig({
  worker: {
    name: "kompromiss-docs",
    compatibilityDate: "2026-12-01",
    observability: { enabled: true },
    assets: {
      notFoundHandling: "404-page",
    },
  },
});
