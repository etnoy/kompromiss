from __future__ import annotations

import time
from dataclasses import dataclass, field
from enum import StrEnum
from typing import TYPE_CHECKING, Final

from .services.indoor import COLD_ROOM_RECOVERY
from .services.reported import ReportedStatus
from .services.supply import SupplyStatus

if TYPE_CHECKING:
    from .controller import TemperatureController

THRESHOLD: Final = 0.2

MAX_STATE_LENGTH: Final = 255


class Status(StrEnum):
    SETUP = "setup"
    WAITING = "waiting"
    ACTIVE = "active"
    PLANNING_ONLY = "planning_only"
    PAUSED = "paused"
    ERROR = "error"


@dataclass(frozen=True)
class Report:
    status: Status
    reason: str
    values: dict[str, float | str | None] = field(default_factory=dict)
    detail: str | None = None
    note: str | None = None


# pylint: disable=line-too-long
MESSAGES: Final[dict[str, dict[str, str]]] = {
    "en": {
        "setup": "Choose an outdoor sensor and at least one indoor sensor in the Kompromiss panel to start.",
        "paused": "Paused. The heat pump runs on its own heat curve.",
        "waiting_outdoor_sensor": "Waiting for {entity} to report a temperature. Until then the heat pump runs on its own heat curve.",
        "waiting_outdoor_sensors": "Waiting for the outdoor sensors to report a temperature. Until then the heat pump runs on its own heat curve.",
        "waiting_indoor_sensor": "Waiting for {entity} to report a temperature. Until then the heat pump runs on its own heat curve.",
        "waiting_indoor_sensors": "Waiting for the indoor sensors to report a temperature. Until then the heat pump runs on its own heat curve.",
        "waiting_plan": "Making the first plan.",
        "waiting_home_assistant": "Waiting while Home Assistant starts or stops.",
        "error_outdoor_sensor": "{entity} does not exist. Choose another outdoor sensor in the Kompromiss panel.",
        "error_outdoor_sensors": "None of the outdoor sensors exist. Choose others in the Kompromiss panel.",
        "error_indoor_sensor": "{entity} does not exist. Choose another indoor sensor in the Kompromiss panel.",
        "error_indoor_sensors": "None of the indoor sensors exist. Choose others in the Kompromiss panel.",
        "error_plan": "Could not make a plan, so the heat pump runs on its own heat curve. The Home Assistant log has the details.",
        "error_output_unavailable": "{entity} is unavailable, so the heat pump does not get the plan.",
        "error_output_failed": "Could not set {entity}, so the heat pump does not get the plan.",
        "error_output_stuck": "{entity} shows {value} but should show {expected}, so the heat pump does not get the plan. The device may have hung.",
        "error_relay_stuck": "{entity} stays off although Kompromiss turns it on, so the heat pump runs on its own heat curve. The device may have hung.",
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
        "waiting_outdoor_sensors": "Väntar på att utegivarna ska visa en temperatur. Tills dess går värmepumpen på sin egen värmekurva.",
        "waiting_indoor_sensor": "Väntar på att {entity} ska visa en temperatur. Tills dess går värmepumpen på sin egen värmekurva.",
        "waiting_indoor_sensors": "Väntar på att innegivarna ska visa en temperatur. Tills dess går värmepumpen på sin egen värmekurva.",
        "waiting_plan": "Gör den första planen.",
        "waiting_home_assistant": "Väntar medan Home Assistant startar eller stoppar.",
        "error_outdoor_sensor": "{entity} finns inte. Välj en annan utegivare i Kompromiss-panelen.",
        "error_outdoor_sensors": "Ingen av utegivarna finns. Välj andra i Kompromiss-panelen.",
        "error_indoor_sensor": "{entity} finns inte. Välj en annan innegivare i Kompromiss-panelen.",
        "error_indoor_sensors": "Ingen av innegivarna finns. Välj andra i Kompromiss-panelen.",
        "error_plan": "Kunde inte göra en plan, så värmepumpen går på sin egen värmekurva. Home Assistants logg har detaljerna.",
        "error_output_unavailable": "{entity} är inte tillgänglig, så värmepumpen får inte planen.",
        "error_output_failed": "Kunde inte ställa in {entity}, så värmepumpen får inte planen.",
        "error_output_stuck": "{entity} visar {value} men borde visa {expected}, så värmepumpen får inte planen. Enheten kan ha hängt sig.",
        "error_relay_stuck": "{entity} förblir av fast Kompromiss slår på den, så värmepumpen går på sin egen värmekurva. Enheten kan ha hängt sig.",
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

_TEMPERATURES: Final = ("sent", "actual", "value", "expected", "minimum", "recovered")
_DIFFERENCES: Final = ("offset",)


def report(controller: TemperatureController) -> Report:
    described = _describe(controller)
    if described.status is Status.ERROR and not controller.running:
        return Report(Status.WAITING, "waiting_home_assistant")
    return described


def _describe(controller: TemperatureController) -> Report:
    if not _configured(controller):
        return Report(Status.SETUP, "setup")
    if not controller.planning.enabled:
        return Report(Status.PAUSED, "paused")
    if unready := _unready(controller):
        return unready[0]

    planning = controller.planning
    plan = planning.plan
    if plan is None or not plan.sent:
        return Report(Status.WAITING, "waiting_plan")

    offset = plan.offset[0]
    if offset > THRESHOLD:
        direction = "less"
    elif offset < -THRESHOLD:
        direction = "more"
    else:
        direction = "same"
    values: dict[str, float | str | None] = {
        "sent": plan.sent[0],
        "actual": planning.readings.outdoor,
        "offset": abs(offset),
    }

    note = "no_prices" if planning.prices.enabled and not plan.priced else None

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
    if not controller.running or not _configured(controller):
        return []
    found = [
        unready for unready in _unready(controller) if unready.status is Status.ERROR
    ]
    thermometers = controller.planning.thermometers
    for place in ("outdoor", "indoor"):
        if any(report.reason.startswith(f"error_{place}_sensor") for report in found):
            continue
        for fault, names in (
            ("silent", thermometers.silent(place)),
            ("frozen", thermometers.frozen(place)),
        ):
            if names:
                found.append(
                    Report(
                        Status.ERROR,
                        f"error_{place}_{fault}",
                        {"entity": ", ".join(names)},
                    )
                )
    planning = controller.planning
    instruments = planning.instruments
    for fault in planning.meter.faults(now):
        names = ", ".join(instruments.name(entity_id) for entity_id in fault.entity_ids)
        if fault.watts is None:
            found.append(Report(Status.ERROR, "error_power_missing", {"entity": names}))
        else:
            found.append(
                Report(
                    Status.ERROR,
                    "error_power_frozen",
                    {"entity": names, "watts": fault.watts},
                )
            )
    if stuck := planning.compressor_check.stuck():
        found.append(
            Report(
                Status.ERROR,
                f"error_compressor_stuck_{stuck}",
                {"entity": instruments.name(instruments.sensors.compressor or "")},
            )
        )
    found += [
        Report(
            Status.ERROR, "error_sensor_stuck", {"entity": instruments.name(entity_id)}
        )
        for entity_id in planning.stuck.found(now, planning.sensors)
    ]
    prices = controller.planning.prices
    if prices.enabled and prices.failing_since is not None:
        found.append(Report(Status.ERROR, "error_prices", {}, prices.error))
    weather = controller.planning.weather
    if weather.error:
        found.append(
            Report(
                Status.ERROR,
                "error_weather",
                {"entity": weather.entity_id},
                weather.error,
            )
        )
    elif weather.stale():
        found.append(
            Report(Status.ERROR, "error_weather_stale", {"entity": weather.entity_id})
        )
    if controller.planning.enabled and controller.output.entity_id:
        found += _delivery_problems(controller, now)
        stopped_at = controller.learning.stopped_at()
        if stopped_at is not None:
            found.append(
                Report(Status.ERROR, "error_heating_stopped", {"value": stopped_at})
            )
    return found


def _configured(controller: TemperatureController) -> bool:
    return bool(
        controller.planning.sensors.outdoor and controller.planning.sensors.indoor
    )


def _unready(controller: TemperatureController) -> list[Report]:
    found = []
    for step in controller.readiness():
        if step["status"] == "done" or step["step"] == "prices":
            continue
        status = Status.ERROR if step["status"] == "failed" else Status.WAITING
        reason = f"{status}_{step['step']}"
        if len(_entity_ids(controller, step["step"])) > 1:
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


def _entity_ids(controller: TemperatureController, step: str) -> list[str]:
    if step == "outdoor_sensor":
        return list(controller.planning.sensors.outdoor)
    if step == "indoor_sensor":
        return list(controller.planning.sensors.indoor)
    return []


def _delivery_problems(controller: TemperatureController, now: float) -> list[Report]:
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
    elif output.stuck(now):
        found.append(
            Report(
                Status.ERROR,
                "error_output_stuck",
                {
                    "entity": output.entity_id,
                    "value": output.shown,
                    "expected": output.asked,
                },
            )
        )
    elif output.relay_stuck(now):
        found.append(
            Report(Status.ERROR, "error_relay_stuck", {"entity": output.switch_id})
        )

    reported = controller.planning.reported
    reading = reported.status(now)
    if reading is ReportedStatus.DIFFERS:
        found.append(
            Report(
                Status.ERROR,
                "error_reported_differs",
                {"value": reported.value, "expected": reported.expected},
            )
        )
    elif (
        reading is not ReportedStatus.MATCHING
        and controller.planning.water.supply_status(now) is SupplyStatus.REAL_OUTDOOR
    ):
        found.append(Report(Status.ERROR, "error_not_following"))
    return found


def summary(described: Report, language: str | None) -> str:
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
        number = number.replace(".", ",").replace("-", "−")
    if name in _DIFFERENCES:
        return messages["degrees"].format(value=number)
    if name in _TEMPERATURES:
        return f"{number} °C"
    return number
