---
title: Development
description: Set up the toolchain, run the tests and keep translations in step.
---

# Development

The toolchain is pinned in `mise.toml`: Python, Node 26, pnpm and uv. The newest Home Assistant lane is locked in `uv.lock`.

```sh
mise install
mise run setup       # uv sync and pnpm install
mise run test        # pytest, then the panel tests
mise run lint        # ruff, pylint, ESLint, oxlint and type checks
mise run format
mise run ha:check    # the HA matrix, uv.lock and hacs.json agree
mise run ha:test --lane ha-2026.1.0
```

The panel is written in TypeScript and Svelte with Kumo components and Tailwind. The compiled JavaScript in `custom_components/kompromiss/frontend/dist` is committed, so HACS installs work without a build step. Run `mise run build` before every push; CI fails when `dist` does not match the sources. See [Frontend](frontend.md).

## Translations

Translations are checked in CI. The integration's `translations/sv.json` and the panel's `frontend/src/lib/i18n/sv.json` must have the same keys and placeholders as their English files, Home Assistant must load every catalog, and every entity needs a translated name. Add new keys to the English file first.

## Home Assistant releases

See [Compatibility](../reference/compatibility.md) for the release window and how to roll it forward.
