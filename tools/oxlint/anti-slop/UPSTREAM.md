# Anti-slop rules

Vendored from https://github.com/dmmulroy/anti-slop at the commit recorded in
`REVISION`. Only the rules this project uses are copied; upstream test suites are
not.

Six generic and three Effect rules run through ESLint, in TypeScript, Svelte
(including templates) and `scripts/*.mjs`. The Effect rules guard the panel's
Effect code. The preset `@cloudflare/oxlint-config` supplies ten more of the
upstream generic rules to Oxlint as `quality/*`, together with its own copies of
`no-array-filter-map` and `no-conditional-empty-object-spread`; those two stay here
because ESLint also checks them in Svelte templates. The upstream spacing rule is
replaced by `@stylistic/padding-line-between-statements`, configured in
`oxlint.config.ts`; ESLint reuses that entry for Svelte templates. Oxlint also
enforces `oxc/no-accumulating-spread`. ESLint continues to own existing type-aware,
Svelte, and Unicorn checks, and `pnpm format:check` owns Prettier. Both lint
commands are part of `pnpm lint`; CI already runs that command. `pnpm lint:fix`
runs both fixers before rebuilding the committed frontend assets. It does not
format; run `pnpm format:fix` after it.

`no-runtime-typeof` uses the documented `allowInTypeGuards: true` option. HA/DOM
representation checks live in type predicates; application logic consumes those
contracts. Error callbacks use the upstream rule's explicit `cause` convention.
No generic rules are disabled for production code or test fixtures.

Local compatibility changes replace Oxlint-specific `start`/`end` offsets with
ESTree `range` offsets in the parameter and assertion helpers.
Both parsers supply ranges; this keeps the rules functional under ESLint's
TypeScript/Svelte parsers.

Keep `oxlint` and `@oxlint/plugins` pinned to identical versions. On updates,
review upstream changes, preserve these compatibility edits, run `pnpm lint:fix`,
`pnpm format:fix`, `pnpm lint`, `pnpm typecheck`, `pnpm test`,
`pnpm format:check`, and `pnpm build:check`. Preserve this directory's MIT license.
