# 19. Lint and build tooling

- Status: Accepted
- Date: 2026-12-09

## Context

The repo combines ESLint, oxlint with the anti-slop rules, and a Home Assistant version matrix with pinned requirements.

## Decision

Rules that duplicate or misfire on Svelte are turned off in one linter and kept in the other. Effect is imported one module at a time for tree shaking. Pins in the matrix work around upstream releases that break older Home Assistant versions.

The details, by the code they apply to:

### `oxlint.config.ts`

- `antiSlopExtras`: The preset's nkzw `quality` plugin carries most anti-slop rules. These are the vendored ones it leaves out.
- Module: Effect is imported one module at a time (`import * as Effect from "effect/Effect"`). Its `effect` barrel defeats tree shaking and would add most of the library to the panel bundle.
- Module: ESLint runs Unicorn's version; this port also reports closures over Svelte component state.
- `unicorn/prefer-number-properties`: Runs with `checkNaN: false`. ESLint's newer Unicorn asks for the global `NaN` (`prefer-global-number-constants`), and the two linters must agree.
- `prefer-promise-reject-errors`: Off under `tests/`, like `only-throw-error`. The fake Home Assistant connection rejects with `{ code, message }` objects, as Home Assistant does, and the session code is tested against that shape.
- `files`: Helpers under tests/ are test code too, so they get the preset's test relaxations.
- `files`: Build scripts print what they did.
- `files`: Svelte compiles runes and store subscriptions such as $updates away, so they are not imported.

### `scripts/eslint-svelte-style.mjs`

- `declarations`: General statement-padding rules do not visit SvelteScriptElement bodies. Enforce the same declaration spacing at the top level of component scripts.
- `fix` › `endOfLine`: Preserve trailing comments on the previous declaration.

### `scripts/ha_matrix.py`

- `CORE_PLUGIN`: Home Assistant's own test plugin, released with core from 2026.11 onwards.
- `LEGACY_PLUGIN`: The community plugin it replaced, which stopped at 2026.10.
- In `compile_lanes`: Historical compiler inputs retain their interpreter floor and apply only the security repairs explicitly recorded in the policy.
- `matches` › `exact`: Early releases depend on any homeassistant; only exact pins count.

## Consequences

Lint config changes are reviewed together with this record.
