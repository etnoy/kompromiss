---
title: This site
description: How the documentation site is built and deployed to Cloudflare Workers.
---

# This site

This site is a [Docusaurus](https://docusaurus.io/) project in the repository's `docs/` folder. It is its own pnpm workspace, so its dependencies stay out of the integration's lockfile. Pages are Markdown files in `docs/docs/`, and the sidebar is in `docs/sidebars.ts`.

## Running it locally

```sh
mise run docs:dev      # install and start a dev server on http://localhost:3000
mise run docs:build    # build the static site into docs/build
mise run docs:check    # formatting, types, build and a deploy dry run
```

The build fails on broken links and anchors.

## Deploying

The site is deployed as an assets-only Cloudflare Worker with the [`cf` CLI](https://www.npmjs.com/package/cf). The Worker is defined in `docs/cloudflare.config.ts`, and `cf deploy build` uploads the static `build/` folder with that configuration. There is no Worker code: Cloudflare serves the files and answers unknown paths with the site's 404 page.

```sh
cd docs
pnpm run deploy:dry-run   # build and validate without uploading
pnpm run deploy           # build and deploy to production
pnpm run deploy:preview   # build and deploy a preview version
```

Deploying needs Cloudflare credentials: run `pnpm exec cf auth login` first, or set `CLOUDFLARE_API_TOKEN`.

The `Docs site` workflow builds the site and runs the dry run on every pull request that changes `docs/`. On `main` it deploys, once the repository has a `CLOUDFLARE_ACCOUNT_ID` variable and a `CLOUDFLARE_API_TOKEN` secret with permission to edit Workers.
