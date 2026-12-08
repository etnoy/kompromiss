"""The diagnostics file Home Assistant offers under the integration's menu.

It holds what someone helping a user, person or AI agent, needs to tune the
settings and find faults without access to the user's Home Assistant: the
settings with their defaults, what the panel shows now, the last two days of
history with the forecast accuracy, the entities Kompromiss reads and writes,
and the Repairs issues. A guide at the top explains the model, each setting
and how to read the rest, so the file can be handed over as it is.

Entity IDs and names stay in: they are needed to make sense of the data.
Home Assistant's location is left out; the time zone is enough to read prices.
"""

from __future__ import annotations

import time
from datetime import UTC, datetime
from typing import Any, Final

from homeassistant.config_entries import ConfigEntry
from homeassistant.const import __version__ as HA_VERSION
from homeassistant.core import HomeAssistant, State
from homeassistant.helpers import entity_registry as er
from homeassistant.helpers import issue_registry as ir
from homeassistant.loader import async_get_integration

from . import const
from .controller import TemperatureController
from .history import RETENTION, accuracy
from .settings import SETTINGS, current_settings
from .status import problems, report, summary
from .supply import coldest_for_supply, fit_heat_curve
from .websocket_api import history, snapshot

# Longer lists and dicts in entity attributes, such as a price sensor's prices,
# are replaced by their length. The plan and prices are already in the file.
_MAX_ATTRIBUTE_ITEMS: Final = 24

# pylint: disable=line-too-long
GUIDE: Final[dict[str, Any]] = {
    "purpose": (
        "Kompromiss controls a heat pump by telling it a fake outdoor temperature. "
        "A model predictive controller (MPC) plans that temperature for the hours "
        "ahead, weighing indoor comfort against electricity prices. This file is "
        "meant to be read by a person or an AI agent helping to tune the settings "
        "and find faults."
    ),
    "model": [
        "The house is one thermal mass: C dT/dt = (T_out - T) / R + Q + d. T is indoors, T_out the real outdoor temperature, R the thermal resistance (K/W), C the thermal mass (J/K), Q the heat from the heat pump and d the unexplained heat (sun, people, model error) that Kompromiss learns.",
        "Told that it is u outside, the heat pump is assumed to deliver what the house loses at u: Q = (target_temperature - u) / R. So the heat pump's own heat curve is assumed to hold the target when it gets the real outdoor temperature.",
        "A colder u than the real outdoor temperature gives more heat, a warmer u less. offset = u - expected real outdoor temperature; a positive offset holds back heat.",
        "Because both the heat loss and the heat pump's heat scale with 1/R, R does not move where the house settles in the model; it sets how much heat one degree of offset gives and, with C, how fast the house responds (time constant R*C).",
        "With floor_heating the heat warms a concrete slab first (floor_thermal_resistance, floor_thermal_capacitance), which warms the room over hours.",
        "The unexplained heat d is learned once per hour from how far the measured indoor temperature was from the model's prediction. It removes a steady offset; it cannot fix wrong dynamics.",
        "The prediction uses the heat the heat pump really gave. Without a supply sensor that is the heat for u. With one: the heat for u while the supply follows the heat curve; the heat for the real outdoor temperature when it follows that instead; and when it heats but misses the curve (short of it at its limit, or still on its way), the heat for the temperature at which the heat curve gives the mean measured supply. That last case only counts while the smoothed supply stays within 6 °C of the curve for u and between the curves for u and for the real outdoor temperature (give or take 3 °C). An hour with any reading outside that, such as hot water, a long defrost or a heat curve setting that does not match, is not learned from.",
        "With a heating setpoint sensor, the heat pump's reported setpoint takes the place of the heat curve setting for u: the supply is judged against it, a shortfall of x °C below it counts as the heat for u + x / |heat_curve_slope|, and a setpoint closer to the heat curve for the real outdoor temperature than to the one for u means the heat pump did not get u (real_outdoor). A supply that drops far below a steady setpoint is hot water and is not learned from.",
        "Each plan step costs: temperature_deviation_penalty * (indoor - target)^2, plus comfort_band_violation_penalty * (degrees outside the band + its square), plus simulated_outdoor_move_penalty * (change in u)^2, plus, with prices, energy_cost_penalty * kWh of heat * (step price * electricity per heat - credit). Only price differences count, so prices move heat in time rather than cut it: the credit is what one more kWh costs at the mean price of the plan in the plan without prices, so with flat prices the plan is the one without prices.",
        "Prices are for electricity, not heat. Electricity per heat is relative to 35 °C supply and grows with the supply water the heat curve gives for u: proportional to supply - 0 °C, so heat at 55 °C supply takes 1.57 times the electricity of heat at 35 °C, about what heat pump datasheets show. The heat curve is held between 15 and 65 °C. Heat stored at a cold u therefore costs more than its kWh suggest, and heat held back in dear hours saves less. The electric add-on heater is not priced; maximum_supply_temperature keeps the plan out of its range instead.",
        "The plan is remade every 15 minutes and whenever a temperature sensor changes. Only its first step is sent.",
    ],
    "settings": {
        const.TARGET_TEMPERATURE: "Indoor temperature the plan aims for (°C).",
        const.MINIMUM_INDOOR_TEMPERATURE: "Lower edge of the comfort band (°C). Falling below it is expensive in the plan. It also applies to each indoor sensor on its own: once one has stayed below it for 30 minutes (panel.indoor_sensors[].too_cold), the plan sends no u warmer than the real outdoor temperature, so it holds back no heat, until that sensor is 0.3 °C above it.",
        const.MAXIMUM_INDOOR_TEMPERATURE: "Upper edge of the comfort band (°C). With prices on, the band is the room the plan has to store heat in cheap hours.",
        const.ELECTRICITY_PRICE_ENABLED: "Whether the plan follows electricity prices. Without enough prices (8 hours ahead) the plan aims for comfort alone.",
        const.ELECTRICITY_PRICE_SOURCE: "Where prices come from: nordpool:<area>, tibber or a price sensor. Prices are converted to the currency per kWh.",
        const.OUTPUT_ENTITY: "Number entity that stands in for the heat pump's outdoor sensor, such as an Ohmigo. Empty: Kompromiss only plans.",
        const.REPORTED_TEMPERATURE_SENSOR: "Sensor with the outdoor temperature the heat pump says it reads, to check that what was sent arrived (within 1 °C, after 10 minutes).",
        const.WEATHER_ENTITY: "Weather entity whose hourly forecast gives the real outdoor temperature through the plan. Empty: the plan holds today's reading.",
        const.SUPPLY_TEMPERATURE_SENSOR: "Sensor on the supply water. Compared with the heat curve to tell whether the heat pump follows what was sent. When it heats but falls a few degrees short of the curve, the hour is learned from with the heat the measured supply stands for; hours where it does something else, such as hot water, are not learned from.",
        const.HEATING_SETPOINT_SENSOR: "Sensor with the supply temperature the heat pump reports it aims for (its own heat curve's value for the outdoor temperature it reads). With it, the supply is judged against this setpoint instead of the heat curve setting, the setpoint shows whether the heat pump acts on the temperature sent or the real one, and heat_curve_fit fits the heat curve to it.",
        const.HEAT_CURVE_SLOPE: "Slope of the heat pump's heat curve: supply = intercept + slope * outdoor. The supply check uses it, learning uses it to turn a measured supply into heat, with maximum_supply_temperature it sets the coldest usable u, and with prices the plan uses it for how much electricity a kWh of heat takes at each u.",
        const.HEAT_CURVE_INTERCEPT: "Intercept of the heat curve (°C): the supply water it asks for at 0 °C outside. Used like heat_curve_slope.",
        const.MAXIMUM_SUPPLY_TEMPERATURE: "Warmest supply water the heat pump's compressor makes (°C). The plan sends no u colder than (maximum_supply_temperature - intercept) / slope (derived.coldest_for_supply), where the heat curve reaches it, since colder the add-on heater or nothing would deliver the heat the model counts on. The limit never takes away heat the heat pump's own curve gives: in a step whose real (forecast) outdoor temperature is colder than the limit, the plan may still send down to that real temperature. So in deep cold it cannot boost beyond the heat pump's own curve, but it does not hold heat back either.",
        const.HEATER_THERMAL_POWER: "Most heat the heat pump can deliver (W). Caps the plan's heat and sets the coldest usable u: target - power * R.",
        const.LOWEST_SIMULATED_TEMPERATURE: "Coldest temperature the plan may send (°C). The heater power and maximum_supply_temperature can make the usable range narrower; see derived.usable_simulated_range.",
        const.HIGHEST_SIMULATED_TEMPERATURE: "Warmest temperature the plan may send (°C), below the heat pump's summer mode. When it is really warmer, the real temperature is sent.",
        const.THERMAL_RESISTANCE: "R, between indoors and outdoors (K/W). 1/R is the heat loss in W per degree of difference, and the heat one degree of offset gives.",
        const.THERMAL_CAPACITANCE: "C, the thermal mass of the house (J/K). R*C is how fast the house cools with the heat off.",
        const.FLOOR_HEATING: "Whether the heat goes through a concrete slab (a second model state).",
        const.FLOOR_THERMAL_RESISTANCE: "Between slab and room (K/W). Only with floor_heating.",
        const.FLOOR_THERMAL_CAPACITANCE: "Thermal mass of the slab (J/K). Only with floor_heating.",
        const.PREDICTION_HORIZON: "Number of plan steps. horizon * time_step is how far the plan looks ahead.",
        const.TIME_STEP: "Length of a plan step (s).",
        const.OUTDOOR_RAMP_LIMIT: "Most the sent temperature may change between steps (°C).",
        const.TEMPERATURE_DEVIATION_PENALTY: "Weight on the squared distance from the target, also inside the band. Higher holds the target tighter and leaves less room for prices.",
        const.COMFORT_BAND_VIOLATION_PENALTY: "Weight on leaving the comfort band. Should stay far above the others.",
        const.ENERGY_COST_PENALTY: "Weight on price differences times energy, counted as kWh of heat at 35 °C supply. Higher moves more heat to cheap hours. The default suits prices of a few SEK or NOK per kWh; prices in EUR need about ten times more.",
        const.SIMULATED_OUTDOOR_MOVE_PENALTY: "Weight on the squared change of the sent temperature between steps. Higher gives a smoother, slower plan.",
    },
    "reading_the_data": [
        "Times are UTC ISO strings, or Unix seconds where the key ends in _at. Temperatures are °C, heat W and prices the source's currency per kWh.",
        "settings lists every setting with its value, default and range; changed is true where the user moved it from the default.",
        "derived holds figures computed from the settings and the state, such as the time constant and the heat one degree of offset gives.",
        "panel is what the Kompromiss panel shows now. panel.plan has one row per step ahead: indoor (predicted), floor (slab, with floor heating), power (W), simulated_outdoor (what is sent), offset, outdoor (the forecast real temperature, only with a weather entity) and supply (the heat curve's supply water for what is sent).",
        "panel.model: unexplained_heat is the learned d in W (positive: heat the model did not expect, such as sun); residual is measured minus predicted indoor temperature over the last hour; learning says whether that hour was learned from (see model for which hours are).",
        "panel.supply.status: following (the heat pump follows what was sent), catching_up, real_outdoor (it heats for the real temperature: the output does not reach it), warmer or colder (it follows neither: a heat pump at its limit, hot water, defrost or a heat curve setting that does not match), waiting or no_sensor. With catching_up, warmer or colder the hour is learned from the measured supply only while it stays near the heat curve.",
        "panel.reported.status: matching, differs (the heat pump reads something else than was sent), waiting, unavailable or no_sensor.",
        "history.rows has one row per quarter hour over the last 48 hours: indoor and outdoor (measured means), told (what the heat pump was told), power (the heat the model expects for told, not a measurement), price, supply (measured supply water), setpoint (the heat pump's reported heating setpoint, with that sensor), supply_expected (the heat curve setting for told), paused, and predicted, what the plans made 1, 3 and 6 hours earlier expected indoors for that quarter.",
        "Each history row also has: reported (mean of the outdoor temperature the heat pump says it reads; compare with told to see whether what was sent arrived), floor (the model's estimated slab temperature, only with floor_heating), supply_status and reported_status (every verdict of the supply and reported checks during the quarter, in the order seen, null without readings), learned (true if the quarter fell in hours the unexplained heat was learned from, false if any hour touching it was skipped, null if no hour has been judged yet, such as the current one or after a restart), and residual and unexplained_heat, only on the row where an hourly update happened: measured minus predicted indoor temperature over that hour, and d in W after the update.",
        "history.learning lists each hourly update of d over the last 48 hours: from and to, learned, residual, unexplained_heat (d after it) and the supply_status and reported_status verdicts seen while the hour was open. With following (or no_sensor or waiting) the hour uses the heat for told, and with real_outdoor the heat for the real outdoor temperature. With catching_up, warmer or colder it uses the heat the measured supply shows, but only while the supply stays near the heat curve (see model); any time further off, such as hot water, skips the hour. While paused, the heat pump gets the real outdoor temperature and the hour still counts.",
        "history.accuracy and accuracy_24h compare those forecasts with the measurement. bias is the mean of measured minus predicted, so positive means the house ended up warmer than planned; mean_abs is the mean absolute error.",
        "Plans made while paused are not in the forecasts, because the heat pump did not get them.",
        "suggested_settings replays the history's told and outdoor through the model, as the plan would, and searches for the thermal_capacitance (and with floor_heating the floor_thermal_capacitance) that follows the measured indoor temperature best, fitting one constant unexplained heat along with it. current_error and suggested_error are the RMS indoor error (°C) of the replay with the current and the suggested values; hours_used counts the unpaused, unbroken quarters used; offset_swing is the spread of told minus outdoor (5th to 95th percentile). status not_enough_data means too little history or too little variation in told (see required); confidence high needs a day of data, a swing of 4 °C, a suggested_error below 0.3 °C and no value at the search limit. thermal_resistance and floor_thermal_resistance are held: the history only fixes time constants, since R up and capacitances down by the same factor replay the same temperatures. outside_settings_range lists suggested values the settings do not accept.",
        "heat_curve_fit (with a setpoint sensor) fits setpoint = intercept + slope * told by least squares over the history rows with both: count rows, told_range, and residual, the root mean square distance in °C of the setpoints from the fitted line. slope and intercept are null with fewer than 8 rows or when told spans less than 3 °C.",
        "panel.supply.expected is the supply the heat pump aims for: the reported setpoint with that sensor, otherwise the heat curve setting for what was sent. panel.supply.setpoint is the latest setpoint reading.",
    ],
    "tuning_hints": [
        "Start with faults: status, problems and repairs. A plan that does not reach the heat pump makes every forecast look wrong.",
        "With a supply sensor, check panel.supply.status and the history's supply against supply_expected. If they disagree steadily while the heat pump heats normally, heat_curve_slope and heat_curve_intercept do not match the heat pump; fix those before the house model: a wrong curve keeps hours from being learned from, or turns the measured supply into the wrong heat.",
        "With a setpoint sensor, compare heat_curve_fit with heat_curve_slope and heat_curve_intercept. If the fit has a small residual (below about 1 °C) over a told_range of several degrees and differs by more than about 0.1 in slope or 2 °C in the supply it gives at typical told values, set the heat curve to the fit. A large residual usually means the heat pump averages its outdoor reading over time or makes hot water in some rows; then trust the fit less.",
        "derived.unexplained_heat_degrees is how many degrees the learned heat moves the house in steady state. If it stays large in one direction for days, the heat pump's own heat curve holds the house warmer (positive) or colder (negative) than the target, or the house gets a lot of free heat. Adjusting the heat pump's curve is the fix; R and C cannot remove it.",
        "To explain the learned unexplained heat, read history.learning. d moves only on learned hours, by 30 % of what the residual asks for each hour, so a d of 0 after many hours means the hours were skipped (look at their supply_status and compare supply with supply_expected, or with setpoint when there is one: a supply far below it for a stretch is hot water or a defrost, a steady gap at every told is a heat curve that does not match) or the residuals were near zero. A steady residual of one sign on learned hours that d does not catch up with points to wrong dynamics rather than missing heat.",
        "Where reported differs from told by more than 1 °C, or reported_status says differs, the heat pump did not get what was sent, so its hours say nothing about the model: fix the output device first.",
        "If accuracy is good at 1 hour but the error grows at 3 and 6 hours, the dynamics are off. When the house cools or warms faster than predicted after the heat changes, the time constant R*C is too long: lower C. When slower, raise C. Look at periods where told moved away from outdoor and compare indoor with predicted.",
        "If the forecasts react hours too early or too late to changes in told with floor heating, adjust floor_thermal_capacitance (slower slab: higher) or floor_thermal_resistance.",
        "suggested_settings gives capacitances fitted to the stored history. With status ok and worth_changing true, try them, the high-confidence ones first, then watch history.accuracy over the next day; a lower error at 3 and 6 hours confirms them. The fit holds R, so if R is changed for another reason, scale the capacitances by the old R over the new R to keep the time constants.",
        "A mean_abs below about 0.2 to 0.3 °C at 3 hours with a small bias is good for a house model this simple.",
        "If the sent temperature swings back and forth between plans, raise simulated_outdoor_move_penalty or lower outdoor_ramp_limit.",
        "If prices barely move the heat, raise energy_cost_penalty or widen the comfort band. If the house strays too far from the target, raise temperature_deviation_penalty or narrow the band.",
        "If heat often sits at heater_thermal_power or u at the cold end of derived.usable_simulated_range in cold weather, the plan has no room to boost: check heater_thermal_power and thermal_resistance. derived.coldest_for_supply shows whether the supply water limit sets that end.",
        "If the supply water stays below supply_expected while u is cold, the heat pump has reached its limit and the add-on heater may run: set maximum_supply_temperature to the warmest supply measured then.",
        "A panel.computation_ms in the thousands means the horizon is long for the hardware; fewer or longer steps help.",
    ],
}
# pylint: enable=line-too-long


def _iso(timestamp: float | None) -> str | None:
    if timestamp is None:
        return None
    return datetime.fromtimestamp(timestamp, tz=UTC).isoformat()


def _settings(options: dict[str, Any]) -> list[dict[str, Any]]:
    values = current_settings(options)
    return [
        {
            "key": setting.key,
            "group": setting.group,
            "value": values[setting.key],
            "default": setting.default,
            "changed": setting.key in options
            and options[setting.key] != setting.default,
            "unit": setting.unit,
            "minimum": setting.minimum,
            "maximum": setting.maximum,
        }
        for setting in SETTINGS
    ]


def _derived(
    settings: dict[str, Any], controller: TemperatureController | None
) -> dict[str, Any]:
    """Figures an agent would otherwise have to work out from the settings."""
    resistance = float(settings[const.THERMAL_RESISTANCE])
    capacitance = float(settings[const.THERMAL_CAPACITANCE])
    target = float(settings[const.TARGET_TEMPERATURE])
    power = float(settings[const.HEATER_THERMAL_POWER])
    supply_limit = coldest_for_supply(
        float(settings[const.HEAT_CURVE_SLOPE]),
        float(settings[const.HEAT_CURVE_INTERCEPT]),
        float(settings[const.MAXIMUM_SUPPLY_TEMPERATURE]),
    )
    derived: dict[str, Any] = {
        "heat_loss_w_per_k": 1 / resistance,
        "heat_per_degree_offset_w": 1 / resistance,
        "time_constant_hours": resistance * capacitance / 3600,
        "plan_length_hours": int(settings[const.PREDICTION_HORIZON])
        * float(settings[const.TIME_STEP])
        / 3600,
        # Where the heat curve reaches the maximum supply temperature.
        "coldest_for_supply": supply_limit,
        # The range the plan really sends within: no colder than full power
        # gives or than the heat pump's warmest supply water allows, and no
        # warmer than zero heat. In a step whose real temperature is colder
        # than coldest_for_supply, the plan may send down to the real one.
        "usable_simulated_range": [
            max(
                float(settings[const.LOWEST_SIMULATED_TEMPERATURE]),
                target - power * resistance,
                *([] if supply_limit is None else [supply_limit]),
            ),
            min(float(settings[const.HIGHEST_SIMULATED_TEMPERATURE]), target),
        ],
        "floor_time_constant_hours": (
            float(settings[const.FLOOR_THERMAL_RESISTANCE])
            * float(settings[const.FLOOR_THERMAL_CAPACITANCE])
            / 3600
            if settings[const.FLOOR_HEATING]
            else None
        ),
    }
    if controller is not None:
        state = controller.planning.state
        unexplained = state.unexplained_heat
        derived["unexplained_heat_degrees"] = (
            None if unexplained is None else unexplained * resistance
        )
        outdoor = state.actual_outdoor_temperature
        # What the heat pump would give on its own curve right now.
        derived["heat_at_real_outdoor_w"] = (
            None
            if outdoor is None
            else min(max((target - outdoor) / resistance, 0.0), power)
        )
    return derived


def _attribute(value: Any) -> Any:
    if isinstance(value, (list, tuple, dict)) and len(value) > _MAX_ATTRIBUTE_ITEMS:
        return f"<{type(value).__name__} of {len(value)} items>"
    return value


def _entity(state: State | None) -> dict[str, Any] | None:
    if state is None:
        return None
    return {
        "state": state.state,
        "attributes": {
            key: _attribute(value) for key, value in state.attributes.items()
        },
        "last_changed": state.last_changed.isoformat(),
        "last_updated": state.last_updated.isoformat(),
    }


def _entities(
    hass: HomeAssistant, entry: ConfigEntry, controller: TemperatureController | None
) -> dict[str, Any]:
    """The entities Kompromiss reads and sets, and its own."""
    settings = current_settings(dict(entry.options))
    if controller is not None:
        outdoor = controller.planning.outdoor_temperature_entity_id
        indoor = controller.planning.indoor_temperature_entity_ids
    else:
        outdoor = entry.data.get(const.ACTUAL_OUTDOOR_TEMPERATURE_SENSOR)
        indoor = list(entry.data.get(const.INDOOR_TEMPERATURE_SENSOR) or [])
    price_source = str(settings[const.ELECTRICITY_PRICE_SOURCE] or "")
    used = {
        "outdoor": [outdoor] if outdoor else [],
        "indoor": indoor,
        "supply": [settings[const.SUPPLY_TEMPERATURE_SENSOR]],
        "setpoint": [settings[const.HEATING_SETPOINT_SENSOR]],
        "reported": [settings[const.REPORTED_TEMPERATURE_SENSOR]],
        "output": [settings[const.OUTPUT_ENTITY]],
        "weather": [settings[const.WEATHER_ENTITY]],
        # Nord Pool and Tibber are read through their services, not an entity.
        "price": [price_source] if price_source.startswith("sensor.") else [],
    }
    own = sorted(
        entity.entity_id
        for entity in er.async_entries_for_config_entry(
            er.async_get(hass), entry.entry_id
        )
    )
    return {
        "used": {
            role: {
                entity_id: _entity(hass.states.get(entity_id))
                for entity_id in entity_ids
                if entity_id
            }
            for role, entity_ids in used.items()
        },
        "kompromiss": {
            entity_id: _entity(hass.states.get(entity_id)) for entity_id in own
        },
    }


def _repairs(hass: HomeAssistant, entry: ConfigEntry) -> list[dict[str, Any]]:
    """This entry's issues in Home Assistant's Repairs."""
    return [
        {
            "issue_id": issue.issue_id,
            "severity": str(issue.severity) if issue.severity else None,
            "translation_key": issue.translation_key,
            "placeholders": issue.translation_placeholders,
            "active": issue.active,
            "created": issue.created.isoformat() if issue.created else None,
        }
        for issue in ir.async_get(hass).issues.values()
        if issue.domain == const.DOMAIN
        and issue.issue_id.endswith(f"_{entry.entry_id}")
    ]


def _status(controller: TemperatureController) -> dict[str, Any]:
    described = report(controller)
    return {
        "status": str(described.status),
        "reason": described.reason,
        "detail": described.detail,
        "note": described.note,
        "summary": summary(described, "en"),
    }


def _panel(
    hass: HomeAssistant, entry: ConfigEntry, controller: TemperatureController
) -> dict[str, Any]:
    panel = snapshot(
        entry, controller, hass.data.get(const.DOMAIN, {}).get("panel_version")
    )
    # The settings have their own section, with defaults.
    panel.pop("settings", None)
    panel.pop("definitions", None)
    # Fitted fresh into its own section.
    panel.pop("suggested_settings", None)
    panel["solved_at_iso"] = _iso(panel["solved_at"])
    panel["next_plan_at_iso"] = _iso(panel["next_plan_at"])
    panel["outdoor_forecast"] = [
        {"time": _iso(point.time), "temperature": point.temperature}
        for point in controller.planning.state.outdoor_forecast
    ]
    return panel


async def async_get_config_entry_diagnostics(
    hass: HomeAssistant, entry: ConfigEntry
) -> dict[str, Any]:
    """Everything needed to tune Kompromiss and find what is wrong."""
    now = time.time()
    integration = await async_get_integration(hass, const.DOMAIN)
    options = dict(entry.options)
    settings = current_settings(options)
    controller = hass.data.get(const.DOMAIN, {}).get(entry.entry_id)
    if not isinstance(controller, TemperatureController):
        controller = None

    result: dict[str, Any] = {
        "guide": GUIDE,
        "generated_at": now,
        "generated_at_iso": _iso(now),
        "versions": {
            "kompromiss": str(integration.version),
            "home_assistant": HA_VERSION,
        },
        "system": {
            "time_zone": hass.config.time_zone,
            "language": hass.config.language,
            "temperature_unit": hass.config.units.temperature_unit,
        },
        "entry": {
            "title": entry.title,
            "version": entry.version,
            "minor_version": entry.minor_version,
            "state": str(entry.state),
            "data": dict(entry.data),
            "options": options,
        },
        "loaded": controller is not None,
        "settings": _settings(options),
        "derived": _derived(settings, controller),
        "repairs": _repairs(hass, entry),
        "entities": _entities(hass, entry, controller),
    }
    if controller is None:
        return result

    hours = RETENTION / 3600
    recent = history(controller, hours)
    last_day = [
        row
        for row in recent["rows"]
        if datetime.fromisoformat(row["end"]).timestamp() > now - 24 * 3600
    ]
    result |= {
        "status": _status(controller),
        "problems": [
            {
                "status": str(problem.status),
                "reason": problem.reason,
                "values": problem.values,
                "detail": problem.detail,
            }
            for problem in problems(controller, now)
        ],
        "panel": _panel(hass, entry, controller),
        "learned_heat": controller.planning.learned_heat(),
        "heat_curve_fit": fit_heat_curve(recent["rows"]),
        "history": recent
        | {
            "accuracy_24h": accuracy(last_day),
            "learning": controller.history.learning(now, hours),
        },
        "suggested_settings": await controller.suggestions.async_refresh(hass),
    }
    return result
