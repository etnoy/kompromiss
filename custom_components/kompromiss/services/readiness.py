from __future__ import annotations

from typing import Any

from ..contracts import EntityReader


def step(kind: str, status: str, **details: str | None) -> dict[str, Any]:
    return {
        "step": kind,
        "status": status,
        "entity_id": None,
        "name": None,
        "state": None,
        "error": None,
    } | details


def sensor_step(
    entities: EntityReader, kind: str, entity_id: str | None, loaded: bool
) -> dict[str, Any]:
    reading = entities.reading(entity_id)
    if reading is not None and reading.value is not None:
        status = "done"
    elif entity_id and reading is None and loaded:
        status = "failed"
    else:
        status = "waiting"
    return step(
        kind,
        status,
        entity_id=entity_id,
        name=reading.name if reading else None,
        state=reading.state if reading else None,
    )


def sensors_step(
    entities: EntityReader, kind: str, entity_ids: tuple[str, ...], loaded: bool
) -> dict[str, Any]:
    steps = [sensor_step(entities, kind, entity_id, loaded) for entity_id in entity_ids]
    if not steps:
        return sensor_step(entities, kind, None, loaded)
    if any(found["status"] == "done" for found in steps):
        return step(kind, "done")
    if all(found["status"] == "failed" for found in steps):
        return steps[0]
    return next(found for found in steps if found["status"] == "waiting")
