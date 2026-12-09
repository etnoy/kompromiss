# 1. Decisions live in ADRs, not code comments

- Status: Accepted
- Date: 2026-12-09

## Context

Most comments and docstrings restated the code, went stale, or excused a shortcut that the next change copied. The ones worth keeping explained a reason the code cannot show, and those were scattered across more than 700 places.

## Decision

Code carries no comments and no docstrings. A non-obvious reason is written down in an ADR in this folder, grouped by topic. A shortcut gets an issue, not a comment. Comments that tools read stay: `pylint:` and `type:` directives, `noqa`, `eslint-disable`, `@ts-expect-error`, `svelte-ignore`, `SAFETY:` notes required by the anti-slop lint rule, and headers of generated files.

The ban is enforced by a ratchet:

- TypeScript and Svelte: the `kompromiss/no-comments` ESLint rule, with the comments left over recorded in `eslint-suppressions.json`. ESLint fails when a suppression is no longer needed; prune it by running the `pnpm run lint` ESLint command with `--prune-suppressions`.
- Python, CSS, `oxlint.config.ts` and `eslint.config.mjs`: `tests/test_comments.py` counts comments and docstrings per file against `tests/comment_baseline.json` and fails when a count changes. Lower the baseline when one goes.

The docstrings that remain are read at runtime (`argparse` uses the module docstrings of `scripts/ha_matrix.py` and `scripts/replay.py`) or are the only body of a class (the exceptions in `error.py`).

An empty `catch` block is allowed in both linters: a best-effort write to browser storage ignores failure on purpose, and the block used to hold only a comment.

## Consequences

The baselines can only shrink. Names, types and tests have to carry what comments used to say, and the ADRs below hold the reasons.
