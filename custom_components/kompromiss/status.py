"""What Kompromiss is doing, for Home Assistant dashboards.

The status is one word an automation or a badge can use: setup, waiting,
active, planning_only, paused or error. The summary is a sentence a person can
read, such as "Holding back heating by 13.3 degrees", in English or Swedish to
match Home Assistant's language.
"""

from __future__ import annotations

import time
from dataclasses import dataclass, field
from enum import StrEnum
from typing import TYPE_CHECKING, Final

from .indoor import COLD_ROOM_RECOVERY
from .reported import ReportedStatus
from .supply import SupplyStatus

if TYPE_CHECKING:
    from .controller import TemperatureController

# Offsets this small do not change what the heat pump does. Matches the panel.
THRESHOLD: Final = 0.2

# Home Assistant caps a state at 255 characters.
MAX_STATE_LENGTH: Final = 255


class Status(StrEnum):
    # No temperature sensors chosen yet.
    SETUP = "setup"
    # Something the plan needs is not ready; the heat pump runs on its own.
    WAITING = "waiting"
    # The plan reaches the heat pump.
    ACTIVE = "active"
    # Kompromiss plans, but no device is chosen to send the plan to.
    PLANNING_ONLY = "planning_only"
    # Turned off with the Enabled switch.
    PAUSED = "paused"
    # Something needs fixing.
    ERROR = "error"


@dataclass(frozen=True)
class Report:
    status: Status
    # Which message describes it, also exposed for automations.
    reason: str
    values: dict[str, float | str | None] = field(default_factory=dict)
    # The error text behind an error status, when there is one.
    detail: str | None = None
    # Which message adds to the summary, such as that prices are missing.
    note: str | None = None


# One sentence per line reads better than wrapped strings when comparing the
# languages.
# pylint: disable=line-too-long
MESSAGES: Final[dict[str, dict[str, str]]] = {
    "en": {
        "setup": "Choose an outdoor sensor and at least one indoor sensor in the Kompromiss panel to start.",
        "paused": "Paused. The heat pump runs on its own heat curve.",
        "waiting_outdoor_sensor": "Waiting for {entity} to report a temperature. Until then the heat pump runs on its own heat curve.",
        "waiting_indoor_sensor": "Waiting for {entity} to report a temperature. Until then the heat pump runs on its own heat curve.",
        "waiting_indoor_sensors": "Waiting for the indoor sensors to report a temperature. Until then the heat pump runs on its own heat curve.",
        "waiting_plan": "Making the first plan.",
        "error_outdoor_sensor": "{entity} does not exist. Choose another outdoor sensor in the Kompromiss panel.",
        "error_indoor_sensor": "{entity} does not exist. Choose another indoor sensor in the Kompromiss panel.",
        "error_indoor_sensors": "None of the indoor sensors exist. Choose others in the Kompromiss panel.",
        "error_plan": "Could not make a plan, so the heat pump runs on its own heat curve. The Home Assistant log has the details.",
        "error_output_unavailable": "{entity} is unavailable, so the heat pump does not get the plan.",
        "error_output_failed": "Could not set {entity}, so the heat pump does not get the plan.",
        "error_reported_differs": "The heat pump reads {value} outside but should read {expected}. Check the wiring between the device and the heat pump.",
        "error_not_following": "The heat pump heats for the real outdoor temperature, so it is not getting the plan. Check the device and its wiring.",
        "active_less": "Holding back heating by {offset}. The heat pump is told it is {sent} outside. It is really {actual}.",
        "active_more": "Boosting heating by {offset}. The heat pump is told it is {sent} outside. It is really {actual}.",
        "active_same": "Heating as usual. The heat pump gets the real outdoor temperature, {actual}.",
        "planning_only_less": "The plan holds back heating by {offset}, using {sent} instead of the real {actual}. No device is chosen to send it to.",
        "planning_only_more": "The plan boosts heating by {offset}, using {sent} instead of the real {actual}. No device is chosen to send it to.",
        "planning_only_same": "The plan uses the real outdoor temperature, {actual}. No device is chosen to send it to.",
        "no_prices": "Electricity prices are missing, so the plan aims for comfort alone until they are back.",
        "degrees": "{value} degrees",
        "cold_room_title": "A room is below the lowest allowed",
        "cold_room": "Below the lowest allowed, {minimum}, for over 30 minutes: {rooms}.\n\nKompromiss stops holding back heat until every room is above {recovered}, so the heat pump heats at least as much as its own heat curve gives. If the room stays cold, check for an open window or door, or a radiator that is turned off.",
    },
    "sv": {
        "setup": "Välj en utegivare och minst en innegivare i Kompromiss-panelen för att börja.",
        "paused": "Pausad. Värmepumpen går på sin egen värmekurva.",
        "waiting_outdoor_sensor": "Väntar på att {entity} ska visa en temperatur. Tills dess går värmepumpen på sin egen värmekurva.",
        "waiting_indoor_sensor": "Väntar på att {entity} ska visa en temperatur. Tills dess går värmepumpen på sin egen värmekurva.",
        "waiting_indoor_sensors": "Väntar på att innegivarna ska visa en temperatur. Tills dess går värmepumpen på sin egen värmekurva.",
        "waiting_plan": "Gör den första planen.",
        "error_outdoor_sensor": "{entity} finns inte. Välj en annan utegivare i Kompromiss-panelen.",
        "error_indoor_sensor": "{entity} finns inte. Välj en annan innegivare i Kompromiss-panelen.",
        "error_indoor_sensors": "Ingen av innegivarna finns. Välj andra i Kompromiss-panelen.",
        "error_plan": "Kunde inte göra en plan, så värmepumpen går på sin egen värmekurva. Home Assistants logg har detaljerna.",
        "error_output_unavailable": "{entity} är inte tillgänglig, så värmepumpen får inte planen.",
        "error_output_failed": "Kunde inte ställa in {entity}, så värmepumpen får inte planen.",
        "error_reported_differs": "Värmepumpen läser {value} ute men borde läsa {expected}. Kontrollera kopplingen mellan enheten och värmepumpen.",
        "error_not_following": "Värmepumpen värmer för den verkliga utetemperaturen, så den får inte planen. Kontrollera enheten och kopplingen.",
        "active_less": "Håller igen värmen med {offset}. Värmepumpen får höra att det är {sent} ute. Egentligen är det {actual}.",
        "active_more": "Ökar värmen med {offset}. Värmepumpen får höra att det är {sent} ute. Egentligen är det {actual}.",
        "active_same": "Värmer som vanligt. Värmepumpen får den verkliga utetemperaturen, {actual}.",
        "planning_only_less": "Planen håller igen värmen med {offset}, med {sent} i stället för verkliga {actual}. Ingen enhet är vald att skicka den till.",
        "planning_only_more": "Planen ökar värmen med {offset}, med {sent} i stället för verkliga {actual}. Ingen enhet är vald att skicka den till.",
        "planning_only_same": "Planen använder den verkliga utetemperaturen, {actual}. Ingen enhet är vald att skicka den till.",
        "no_prices": "Elpriserna saknas, så planen siktar bara på komfort tills de finns igen.",
        "degrees": "{value} grader",
        "cold_room_title": "Ett rum är under lägsta tillåtna",
        "cold_room": "Under lägsta tillåtna, {minimum}, i mer än 30 minuter: {rooms}.\n\nKompromiss slutar hålla igen värmen tills alla rum är över {recovered}, så värmepumpen värmer minst så mycket som dess egen värmekurva ger. Förblir rummet kallt, kontrollera om ett fönster eller en dörr står öppen eller om ett element är avstängt.",
    },
}
# pylint: enable=line-too-long

# Placeholders that hold a temperature, and the one that holds a difference.
_TEMPERATURES: Final = ("sent", "actual", "value", "expected", "minimum", "recovered")
_DIFFERENCES: Final = ("offset",)


def report(controller: TemperatureController) -> Report:
    """Work out the status, most pressing first."""
    if not _configured(controller):
        return Report(Status.SETUP, "setup")
    if not controller.planning.enabled:
        return Report(Status.PAUSED, "paused")
    if unready := _unready(controller):
        return unready[0]

    state = controller.planning.state
    plan = state.simulated_outdoor_temperatures
    offsets = state.outdoor_temperature_offsets
    if not plan or not offsets:
        return Report(Status.WAITING, "waiting_plan")

    offset = float(offsets[0]["temperature"])
    if offset > THRESHOLD:
        direction = "less"
    elif offset < -THRESHOLD:
        direction = "more"
    else:
        direction = "same"
    values: dict[str, float | str | None] = {
        "sent": float(plan[0]["temperature"]),
        "actual": state.actual_outdoor_temperature,
        "offset": abs(offset),
    }

    # Price control is on but the plan had no prices to follow.
    note = (
        "no_prices"
        if controller.planning.price_control_enabled and state.priced is False
        else None
    )

    if not controller.output.entity_id:
        return Report(
            Status.PLANNING_ONLY, f"planning_only_{direction}", values, note=note
        )
    delivery = _delivery_problems(controller, time.time())
    return next(
        iter(delivery),
        Report(Status.ACTIVE, f"active_{direction}", values, note=note),
    )


def problems(controller: TemperatureController, now: float) -> list[Report]:
    """Every error at once, most pressing first.

    `report` shows only one thing; this lists everything that needs fixing,
    including a broken device while the plan still waits for something.
    """
    if not _configured(controller):
        return []
    found = [
        unready for unready in _unready(controller) if unready.status is Status.ERROR
    ]
    # Each room is checked against the lowest allowed on its own, so a sensor
    # that stops reporting leaves its room unwatched, even while the others
    # keep the plan going. Sensors that do not exist at all are reported above.
    silent = controller.planning.silent_indoor_sensors()
    if silent and not any(
        report.reason.startswith("error_indoor_sensor") for report in found
    ):
        found.append(
            Report(Status.ERROR, "error_indoor_silent", {"entity": ", ".join(silent)})
        )
    # Without prices the plan aims for comfort alone, so the status only adds a
    # note. A price source that stays broken still needs fixing.
    found += [
        Report(Status.ERROR, "error_prices", {}, step["error"])
        for step in controller.readiness()
        if step["step"] == "prices" and step["status"] == "failed"
    ]
    # A paused heat pump is meant to follow the real outdoor temperature.
    if controller.planning.enabled and controller.output.entity_id:
        found += _delivery_problems(controller, now)
    return found


def _configured(controller: TemperatureController) -> bool:
    return bool(
        controller.planning.outdoor_temperature_entity_id
        and controller.planning.indoor_temperature_entity_ids
    )


def _unready(controller: TemperatureController) -> list[Report]:
    """What the plan is still waiting for or failed to get, in planning order."""
    found = []
    for step in controller.readiness():
        # Without prices the plan aims for comfort alone; the note says so.
        if step["status"] == "done" or step["step"] == "prices":
            continue
        status = Status.ERROR if step["status"] == "failed" else Status.WAITING
        reason = f"{status}_{step['step']}"
        # With several indoor sensors, the plan waits for all of them.
        if (
            step["step"] == "indoor_sensor"
            and len(controller.planning.indoor_temperature_entity_ids) > 1
        ):
            reason += "s"
        found.append(
            Report(
                status,
                reason,
                {"entity": step["name"] or step["entity_id"]},
                step["error"],
            )
        )
    return found


def _delivery_problems(controller: TemperatureController, now: float) -> list[Report]:
    """Why the plan does not reach the heat pump, if it does not."""
    found = []
    output = controller.output
    if output.error == "unavailable":
        found.append(
            Report(
                Status.ERROR, "error_output_unavailable", {"entity": output.entity_id}
            )
        )
    elif output.error:
        found.append(
            Report(
                Status.ERROR,
                "error_output_failed",
                {"entity": output.entity_id},
                output.error,
            )
        )

    reported = controller.planning.reported
    if reported.status(now) is ReportedStatus.DIFFERS:
        found.append(
            Report(
                Status.ERROR,
                "error_reported_differs",
                {"value": reported.value, "expected": reported.expected},
            )
        )
    if controller.planning.supply_status() is SupplyStatus.REAL_OUTDOOR:
        found.append(Report(Status.ERROR, "error_not_following"))
    return found


def summary(described: Report, language: str | None) -> str:
    """One or two sentences describing the report."""
    code = (language or "en").split("-")[0].lower()
    messages = MESSAGES.get(code, MESSAGES["en"])
    placeholders = {
        name: _format(name, value, code, messages)
        for name, value in described.values.items()
    }
    text = messages[described.reason].format(**placeholders)
    if described.note:
        text = f"{text} {messages[described.note]}"
    return text[:MAX_STATE_LENGTH]


def cold_room_notice(
    rooms: list[str], minimum: float, language: str | None
) -> tuple[str, str]:
    """The title and text of the notification that rooms are too cold."""
    code = (language or "en").split("-")[0].lower()
    messages = MESSAGES.get(code, MESSAGES["en"])
    text = messages["cold_room"].format(
        rooms=", ".join(rooms),
        minimum=_format("minimum", minimum, code, messages),
        recovered=_format("recovered", minimum + COLD_ROOM_RECOVERY, code, messages),
    )
    return messages["cold_room_title"], text


def _format(
    name: str, value: float | str | None, language: str, messages: dict[str, str]
) -> str:
    if value is None:
        return "?"
    if isinstance(value, str):
        return value
    number = f"{value:.1f}"
    if language == "sv":
        # Swedish writes a decimal comma and a real minus sign.
        number = number.replace(".", ",").replace("-", "−")
    if name in _DIFFERENCES:
        return messages["degrees"].format(value=number)
    if name in _TEMPERATURES:
        return f"{number} °C"
    return number
