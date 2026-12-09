import { defineConfig } from "cf/config";

// An assets-only Worker that serves the static Docusaurus build.
export default defineConfig({
  worker: {
    name: "kompromiss-docs",
    compatibilityDate: "2026-12-01",
    // No custom domain yet: the site is served from workers.dev. Add
    // `domains: ["docs.example.org"]` and set `workersDev: false` to move it.
    workersDev: true,
    previewUrls: true,
    observability: {
      enabled: true,
      headSamplingRate: 1,
      logs: {
        enabled: true,
        headSamplingRate: 1,
        invocationLogs: true,
      },
    },
    assets: {
      notFoundHandling: "404-page",
    },
  },
});
