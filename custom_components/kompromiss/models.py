"""Plain data the repositories return.

None of these know about Home Assistant, so the code that uses them can be
tested with hand-built values.
"""

from __future__ import annotations

from dataclasses import dataclass


@dataclass(frozen=True)
class PriceSource:
    """One price area of the official Nord Pool integration."""

    entry_id: str
    area: str
    currency: str


@dataclass
class ElectricityPriceData:
    """The price of one 15-minute interval, per kWh."""

    start_time: str
    end_time: str
    price: float


@dataclass(frozen=True)
class ForecastPoint:
    """The forecast outdoor temperature at one moment."""

    # Unix time
    time: float
    # °C
    temperature: float


@dataclass(frozen=True)
class EntityReading:
    """An entity's current state."""

    entity_id: str
    name: str
    # The raw state, such as "21.5" or "unavailable".
    state: str
    # The state as a finite number, or None.
    value: float | None


@dataclass(frozen=True)
class TemperatureSensor:
    """A sensor the panel offers to plan from."""

    entity_id: str
    name: str
    state: str
    unit: str | None
    area: str | None


@dataclass(frozen=True)
class NumberState:
    """A number entity that is available, with the range it accepts."""

    value: float | None
    minimum: float | None
    maximum: float | None
    step: float | None
