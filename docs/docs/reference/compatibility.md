---
title: Compatibility
description: Which Home Assistant releases Kompromiss supports and how CI tests them.
---

# Compatibility

Kompromiss supports the Home Assistant releases from the last 12 months. At this time, these are 2026.1 to 2026.12. Older releases can possibly operate, but CI does not test them.

CI runs the Python tests on each monthly release. It installs each release from the hashed requirements in `scripts/requirements`. CI also runs the tests on the oldest Python version that the newest release accepts.

## Constraints for each release

Each lane keeps the official package constraints of Home Assistant for its release. CI makes 2 types of change to these constraints:

- Security overrides change a vulnerable pin to a fixed release. The matrix policy in `.github/workflows/check.yml` lists them. Each override replaces only the constraint with the vulnerability. The dependency check accepts only these differences.
- Compatibility pins hold back a transitive package that has no pin. A later version of such a package broke an old release. An example is `litellm<1.81` for Home Assistant 2026.1.

Home Assistant 2026.11 replaced pytest-homeassistant-custom-component with its own plugin, pytest-homeassistant. The lanes from 2026.11 use the new plugin. The same tests run with the 2 plugins.

## Move the window forward

Move the window forward one time each month:

```sh
mise run ha:roll 2027.1   # rewrites the matrix, hacs.json, pyproject.toml, uv.lock and lane files
mise run ha:test --lane all
```
