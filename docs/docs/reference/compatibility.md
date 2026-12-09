---
title: Compatibility
description: Which Home Assistant releases Kompromiss supports and how CI tests them.
---

# Compatibility

Kompromiss supports the Home Assistant releases from the last twelve months, currently 2026.1 to 2026.12. CI runs the Python tests against each monthly release, installed from hashed requirements in `scripts/requirements`, and on the oldest Python the newest release accepts. Older releases might work but are not tested.

## Constraints per release

Each lane keeps Home Assistant's official package constraints for that release. Two kinds of change are made on top:

- Security overrides, listed in the matrix policy in `.github/workflows/check.yml`, raise a vulnerable pin to a fixed release. Only the affected constraint is replaced, and the dependency check allows only those mismatches.
- Compatibility pins hold back an unpinned transitive package that later broke an old release, such as `litellm<1.81` for Home Assistant 2026.1.

Home Assistant 2026.11 replaced pytest-homeassistant-custom-component with its own pytest-homeassistant plugin. Lanes from 2026.11 onwards use the new plugin; the tests run unchanged on both.

## Rolling the window

Roll the window forward once a month:

```sh
mise run ha:roll 2027.1   # rewrites the matrix, hacs.json, pyproject.toml, uv.lock and lane files
mise run ha:test --lane all
```
