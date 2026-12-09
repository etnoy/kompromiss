---
title: This site
description: How the documentation site is built and deployed to Cloudflare Workers.
---

# This site

This site is a [Docusaurus](https://docusaurus.io/) project in the `docs/` folder of the repository. The folder is a separate pnpm workspace, so the dependencies of the site are not in the lockfile of the integration. The pages are Markdown files in `docs/docs/`. The sidebar is in `docs/sidebars.ts`.

## Run the site on your computer

```sh
mise run docs:dev      # install and start a dev server on http://localhost:3000
mise run docs:build    # build the static site into docs/build
mise run docs:check    # formatting, types, build and a deploy dry run
```

The build fails if a link or an anchor is broken.

## Deploy the site

The site is an assets-only Cloudflare Worker. The [`cf` CLI](https://www.npmjs.com/package/cf) deploys it. `docs/cloudflare.config.ts` defines the Worker. `cf deploy build` uploads the static `build/` folder with this configuration. The Worker has no code. Cloudflare serves the files. For an unknown path, it sends the 404 page of the site.

```sh
cd docs
pnpm run deploy:dry-run   # build and validate without uploading
pnpm run deploy           # build and deploy to production
pnpm run deploy:preview   # build and deploy a preview version
```

To deploy, you must have Cloudflare credentials. Run `pnpm exec cf auth login`, or set `CLOUDFLARE_API_TOKEN`.

The `Docs site` workflow builds the site and does a dry run of the deployment. It does this for each pull request that changes `docs/`. On `main`, the workflow deploys the site. For this, the repository must have a `CLOUDFLARE_ACCOUNT_ID` variable and a `CLOUDFLARE_API_TOKEN` secret. The token must have permission to edit Workers.

## Deploy with Cloudflare Workers Builds

Cloudflare can also build and deploy the site from the Git repository. Use Workers Builds or the workflow to deploy, not the two together. In the build settings of the Worker, set these values:

| Setting         | Value                                |
| --------------- | ------------------------------------ |
| Root directory  | `docs`                               |
| Build command   | `pnpm run build`                     |
| Deploy command  | `pnpm exec cf deploy build`          |
| Preview command | `pnpm exec cf previews deploy build` |

Do not use the default `wrangler` commands. `wrangler` does not read `cloudflare.config.ts`. `docs/.node-version` selects the Node.js version for the build.
