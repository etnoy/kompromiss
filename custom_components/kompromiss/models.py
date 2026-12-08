"""Plain data passed between repositories, services and Home Assistant.

None of these know about Home Assistant, so the code that uses them can be
tested with hand-built values.
"""

from __future__ import annotations

from dataclasses import dataclass
from enum import StrEnum


class PriceProvider(StrEnum):
    """Where electricity prices come from."""

    # The official Nord Pool integration, one source per price area.
    NORD_POOL = "nordpool"
    # The official Tibber integration: the price the home pays, with taxes.
    TIBBER = "tibber"
    # Any sensor that keeps a list of timed prices in its attributes.
    SENSOR = "sensor"


@dataclass(frozen=True)
class PriceSource:
    """One place prices can come from."""

    # What the price source setting stores: "nordpool:SE3", "tibber" or a
    # sensor's entity ID.
    id: str
    provider: PriceProvider
    # What the panel shows: the area, the Tibber home or the sensor's name.
    name: str
    # None when the provider does not say.
    currency: str | None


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


class OutputSource(StrEnum):
    """Where the value sent to the device came from."""

    PLAN = "plan"
    # No plan, so the real outdoor temperature.
    FALLBACK = "fallback"


@dataclass(frozen=True)
class OutputCommand:
    """What the device that feeds the heat pump should show.

    A value of None means there is nothing current to send, so the device is
    left to its own safety timer.
    """

    value: float | None
    source: OutputSource


@dataclass(frozen=True)
class TrackedEntities:
    """The entities whose changes Kompromiss acts on."""

    # A change here makes a new plan.
    planning: tuple[str, ...]
    # These only update checks on the heat pump.
    supply: str | None
    reported: str | None
    # A new state may mean a new forecast, fetched on the next plan.
    weather: str | None = None
    # The heat pump's reported heating setpoint; feeds the supply check.
    setpoint: str | None = None
