---
title: Development
description: Set up the toolchain, run the tests and keep translations in step.
---

# Development

`mise.toml` sets the versions of the toolchain: Python, Node 26, pnpm and uv. `uv.lock` locks the newest Home Assistant lane.

```sh
mise install
mise run setup       # uv sync and pnpm install
mise run test        # pytest, then the panel tests
mise run lint        # ruff, pylint, ESLint, oxlint and type checks
mise run format
mise run ha:check    # the HA matrix, uv.lock and hacs.json agree
mise run ha:test --lane ha-2026.1.0
```

The panel uses TypeScript and Svelte, with Kumo components and Tailwind. The compiled JavaScript in `custom_components/kompromiss/frontend/dist` is in the repository, so HACS can install Kompromiss without a build step. Run `mise run build` before each push. CI fails if `dist` is different from the sources. Refer to [Frontend](frontend.md).

## Translations

CI does a check of the translations. These are the rules:

- `translations/sv.json` of the integration must have the same keys and placeholders as its English file.
- `frontend/src/lib/i18n/sv.json` of the panel must have the same keys and placeholders as its English file.
- Home Assistant must load each catalog.
- Each entity must have a translated name.

Add new keys to the English file first.

## Home Assistant releases

CI tests each monthly Home Assistant release from the last 12 months. Move the window forward one time each month:

```sh
mise run ha:roll 2027.1   # rewrites the matrix, hacs.json, pyproject.toml, uv.lock and lane files
mise run ha:test --lane all
```
