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
from .api.settings import SETTINGS, current_settings
from .api.websocket_api import history, learning, snapshot
from .controller import TemperatureController
from .history import RETENTION, accuracy
from .repositories.recorded_states import RecordedStatesRepository
from .repositories.recorder import recorder_keep_days
from .services.indoor import entity_ids
from .services.sensors import power_sensor_ids
from .services.supply import coldest_for_supply, fit_heat_curve
from .status import problems, report, summary

_MAX_ATTRIBUTE_ITEMS: Final = 24
ROWS_HOURS: Final = 48
DEFAULT_RECORDED_DAYS: Final = 10.0

# pylint: disable=line-too-long
GUIDE: Final[dict[str, Any]] = {
    "purpose": (
        "Kompromiss controls a heat pump by telling it a fake outdoor temperature. "
        "A model predictive controller (MPC) plans that temperature for the hours "
        "ahead, weighing indoor comfort against electricity prices with one slider. "
        "The house model is learned from the house's own history. This file is "
        "meant to be read by a person or an AI agent helping to find faults and "
        "judge how well the learning goes."
    ),
    "model": [
        "The house is two thermal masses driven by temperatures alone (regulator/house.py): d emitter/dt = water * (supply - emitter) + emitter_room * (room - emitter); d room/dt = room_emitter * (emitter - room) + room_outdoor * (outdoor - room) + disturbance. The emitter is the radiators and their water, or a floor slab. All four parameters are rates per hour. There are no watts: a house with only thermometers cannot tell them apart.",
        "The heat pump cannot cool: when the supply is colder than the emitter, the water neither warms nor cools it (the compressor idles).",
        "Told that it is u outside, the heat pump gives supply = intercept + slope * u: the supply curve. With a supply or return sensor this is fitted to what the sensor measured, with only a setpoint sensor to the setpoint, and otherwise it is the heat curve from the settings (learning.supply_curve.source says which). The model's input is the supply sensor when one is set and otherwise the return sensor (panel.supply.input says which); the curve and the house rates are fitted to that sensor's readings alone. Changing the supply, return or setpoint sensor forgets its history and the curve fitted to it.",
        "learning.model describes the rates: supply_gain is how far the room settles per degree of supply (the rest goes outdoors), fast_hours and slow_hours the two time constants with the supply held, disturbance_gain how far the room settles per K/h of disturbance.",
        "A Kalman filter (regulator/kalman.py) estimates room, emitter and disturbance at every plan, with the measured supply as input. Each fit in use hands it the emitter and disturbance its own filter ended with over the history, since a steady room cannot tell a warmer emitter from more heat loss. A supply or return reading more than 8 °C warmer than the curve asks for is hot water through a sensor before the diverter, and so is the time the hot water tank sensor rose, from its lowest reading to its last rise: the filter takes that time as no water to the emitter at all and trusts the model ten times less for the interval. panel.tank.heating stays on for 10 minutes after the last rise, in case another follows; that wait is not hot water, but the supply measured in it is left out and its interval is trusted less all the same. The plan expects hot water as often, and in runs as long, as over the last day (learning.hot_water), at the water rate that gives the emitter the same heat on average.",
        "With add-on heater switches set, each one that is on counts as one stage of the heat pump's electric add-on heater, and the history keeps the mean number of stages over each quarter hour (history addon). Each fit searches how many °C each stage raises the supply above the supply curve, between 0 and 15 (fit.addon.searched_gain), with the fitted rates held: the filter's input is the supply plus that gain times the stages, outside hot water. The gain is used (fit.addon.used, learning.addon.gain) when there are at least 3 hours of add-on in the history, it makes the filter's surprises at least 2 more likely (fit.addon.evidence, in log likelihood) and the 6 hour forecast is no worse; otherwise it is 0. The live filter adds it the same way, so the disturbance does not take up the add-on's heat and carry it through the plan, which expects no add-on ahead.",
        "With a compressor sensor set, the history keeps its mean reading over each quarter hour (history compressor): 1 while an on/off entity is on and 0 while it is off, a percentage as a share (50 % is 0.5), and Hz or rpm as they are. The compressor's share of each quarter is that reading over fit.compressor.scale, the highest reading in the month or 1 if that is higher. Each fit searches a weight w between 0 and 1 (fit.compressor.searched_weight), with the fitted rates and the add-on gain held: the heat the supply gives the emitter, water * (supply - emitter), is multiplied by 1 - w * (1 - share), so with w 1 a stopped compressor gives no heat, and with w 0 the compressor is ignored. The weight is used (fit.compressor.used, learning.compressor.weight) when the history holds at least 3 hours of the compressor stopped, counted as the sum of 1 - share outside hot water, it makes the filter's surprises at least 2 more likely (fit.compressor.evidence) and the score that chooses the rates is no worse; otherwise it is 0. The live filter multiplies the same way with the mean share since the last plan. The plan expects the compressor's mean share over the last day of the history (learning.compressor.share), so it multiplies the water rate by learning.compressor.planned. Quarters with the compressor stopped the whole time are left out of the measured supply curve, the live curve correction and the electricity fit.",
        "The daily pattern (regulator/daily.py) is how the house gains and loses heat over the day beyond the model, in K/h against the local time of day: three waves of 24, 12 and 8 hours, so its mean over the day is zero. Each fit estimates it from the filter's surprises with the fitted rates held and the heat pump's long stops left out, pulled towards zero, and each wave is shrunk by how much it changes when one day at a time is left out and by the wave at the same period in the heat the control sent. fit.daily.waves lists for each period in hours the wave's size before that, its doubt, and heat, the size of the sent heat's wave as the room feels it, all in K/h; the share kept is 1 - (doubt² + heat²) / size², or nothing when that is negative. The effect of the supply is estimated beside it and then thrown away (fit.daily.heat_effect, roughly how many times stronger the supply looks than the fitted rates say; closed-loop control makes this number uncertain, so do not read it as a measurement), and what it cannot separate the comparison with the sent heat covers: a wave no larger than the control's own, as when the control follows prices with the same shape every day, may be that heat felt through wrong rates, so it is not used. A real pattern is made smaller, or lost, for the same reason when the heat has a strong daily rhythm. The pattern is used (fit.daily.used, learning.daily.used) only when it forecasts days it was not fitted on better at both 3 and 6 hours, by more than one standard error over at least 5 days and also on average over the last 3 of them, so that a pattern that has changed is dropped; otherwise it is zero and everything works as without it (fit.daily.reason: days, unclear when no wave stands out from its doubt and the sent heat, no_better, or times when the history has no times). The live filter adds it to the prediction, so the filter's disturbance is only what the pattern does not explain, and the plan adds it to that disturbance step by step. The end of the plan leaves it out, since its mean over a day is zero.",
        "Every 6 hours, and 5 minutes after a start, the four rates and the supply curve are fitted to the month of history: the rates that make the filter's surprises (innovations) least, with a prior that is a typical house with radiators or one with floor heating, whichever is nearer, holding them where the data says little (maximum a posteriori). The search starts from both typical houses, and from the rates in use. heating is the typical house that forecasts the history better at 6 hours (heating_skill has both errors); the plan falls back on it while it has no fitted rates, and prior_skill is its skill. The fit replays forecasts 1, 3 and 6 hours ahead and compares them with the prior's and with assuming nothing changes. The rates are then chosen (chosen) by one score, lowest best: the one-step cost counted as one independent reading per 6 hours, plus the mean log of the 3 and 6 hour errors counted once per day, plus the prior. A second search from the best of the search, the rates in use and the typical house lowers that score (refined). The forecast error alone does not choose, since the control sends heat just when the room falls, and rates where heat hardly reaches the room then forecast well. The plan uses the fitted rates when they forecast better than the prior at 6 hours and the fit's confidence is not low.",
        "Confidence (0 to 1) is earned by how close forecasts 6 hours ahead come to what was measured: full when their mean absolute error is at most a quarter of the comfort margin (target minus minimum_indoor_temperature, learning.comfort_margin; 0.375 °C with 21 and 19.5 °C), none at twice that, linear between, times the share of 96 forecasts there are. Skill against assuming nothing changes does not count, since a room held steady barely moves and so is hard to forecast better than that. Confidence is the larger of the plans' own forecasts over the last week and the fit's replayed forecasts (whole with high confidence, half with medium), but no more than what the last day's forecasts earn; that cap falls at once and rises by at most 1/24 per hour. Confidence sets authority, how far u may move from the real outdoor temperature: 6 °C at no confidence, 30 °C near full, unlimited at full. Confidence also scales the weight on prices (learning.price_share): with little authority the plan cannot move heat between hours, and a bill that counted would only make the house colder. learning_gate off gives full confidence from the start.",
        "The plan keeps its forecast of the room learning.margin above the minimum indoor temperature, since forecasts err: the mean absolute error of its forecasts 6 hours ahead over the last week, 0.2 °C until there are 48 of them, at most 0.5 °C and half the distance from the minimum to the target. Cold rooms are still judged against the minimum itself.",
        "While confidence is below full and the last 48 hours hold less than 1.5 °C of spread in u minus outdoor, the plan is pulled towards a square wave of ±3 °C around the outdoor temperature with a 6 hour period (learning.probing), so the fit gets variation to learn from.",
        "Each step of the plan costs: (indoor - target)^2, plus 1000 * (degrees outside the band, its lowest edge raised and its highest edge lowered by the margin, + its square), plus (change in u)^2, plus 100 per degree of supply the heat pump would not give because it idles, all averaged over the plan. With prices, the plan adds cost_weight(savings) * confidence times its electricity cost as a share of what the comfort plan's would cost, each kWh priced at its price less the mean price, and must keep the comfort plan's mean indoor temperature over the planned steps: price moves heat between hours, but the house is no colder on average. cost_weight is 0 at savings 0, 3.1 at 25, 6.7 at 50, 14 at 75 and 30 at 100 (K² of mean squared distance from the target per whole bill). With no weight (savings 0 or confidence 0) the plan is the comfort plan. Electricity per heat grows with the supply temperature, so the electricity cost is not a convex quadratic: its convex part is kept exactly and the rest is linearized around the comfort plan and again around the first priced plan, which never understates the cost. A pass is kept only when it lowers the whole cost, so the plan sent never scores worse than the comfort plan. Before sending, a first step that gives no heat is raised to the u whose supply sits 0.2 °C below the estimated emitter, and no further. The supply curve the plan uses is the fitted one (or the settings) shifted by learning.curve_correction, the slow mean of how far the supply sensor sits above the curve while the heat pump heats.",
        "A stop is a stretch where the heat pump gives the house no heat although the supply curve asks for water at least 5 °C warmer than the room (regulator/stops.py). A quarter is idle when its power is at most a tenth of the 90th percentile of the power, or the compressor sensor reads stopped, with the add-on off. An idle quarter counts when the supply is more than 3 °C colder than the curve asks for, or the power is below half its median while idle, as when the circulation pump stops too. Hot water does not end the stretch. From 3 hours of counted quarters it is a stop. The fits of the house, the supply curve and the electricity leave stops out (fit.stopped_hours), except quarters with a compressor reading, where the fit follows the compressor instead. Without a curve learned from a sensor, or without a power or compressor sensor, no stops are found. A stop in the last 7 days that began while the heat pump was told at least 10 °C, and at least 2 °C more than it really was, raises heating_stopped until highest_simulated_temperature is below what it was told then.",
        "Prices are for electricity. Electricity per heat is learning.electricity: constant + supply * supply temperature + outdoor * outdoor temperature, 1 at 35 °C supply and 0 °C outdoors. Without power sensors (source assumed) it is the supply temperature over 35 °C. With power sensors, every 6 hours the quarter hours with a power reading, no hot water and no add-on heater are fitted to power = base + watts * electricity per heat * heat, heat being the model's water rate times how far the supply is above the emitter: source scaled fits only watts and base with the assumed shape; source measured also fits the shape, once the heating quarters span 4 °C of supply and 4 °C of outdoor temperature, the shape is physical (warmer supply and colder outdoors cost more, by at most 10 % per K) and it explains the power at least 5 % better. The plan uses the shape, the part of its cost that is not convex linearized around the plan before so it stays a convex quadratic program; watts and base only turn the plan into kW (panel.plan[].power, W) and kWh (panel.energy). What is known about the electric add-on heater comes from one of two places, named in addon_source. history peak is the highest five-minute power in each quarter from the recorder's statistics, and a median line through the peaks of quarters where the heat pump ran, against the supply the curve asks for, is what the compressor draws (ceiling + ceiling_slope * asked supply). With add-on heater entities set (addon_source entity) they alone say when the add-on ran (addon_quarters): the line is drawn through the quarters with every entity off, and heater_watts has, per entity in the order set, the power the meter showed above the line for the share of the quarter it was on, a trimmed least squares over the quarters with the add-on on, null until that entity has been on in 8 quarters whose per-entity shares are known (history heaters; quarters from before those were kept have only addon). Without five-minute peaks the fit's power for the heat of the supply curve stands in for the line. What the add-on drew in a quarter is then each entity's watts times its share, or the power above the line where those are not known. Without any add-on entity and with addon_detection on (addon_source power), the add-on is looked for in the power alone, and counts as found only when there is a gap: a band above the line, at least 4 spreads of the peaks wide and at least 30 % of the height of its upper edge, with at least 8 quarters in the next band of the same width above it and at most a fifth as many inside it. A compressor with an inverter has no such gap, and then nothing is learned. Peaks above the middle of the gap (ceiling_margin above the line) are the add-on (addon_quarters), what they drew is their power above the line, at most the peak's step, and addon_levels are the medians of the groups those steps fall in, each at least 3 quarters and 4 spreads from the next. With addon_detection off and no entity, addon_source is null and nothing is learned. From either source, what the add-on drew is fitted to addon_rate W per degree of asked supply above addon_knee, when at least 8 add-on quarters lie above the knee and the fit explains at least 10 % of that power; otherwise addon_knee is null. A fit that finds no addon_knee keeps the one from the fit before (addon_kept true), and the heater_watts and addon_levels it could not learn again, while the source and the add-on heater entities are the same, so a mild spell without the add-on does not forget it. It drops them when the kept addon_rate and addon_knee expected the add-on to draw at least 8 quarters of its smallest step over this fit's quarters and it drew less than half of that. With fitted electricity, the priced plan pays price * addon_rate per degree its asked supply sits above addon_knee, and panel.plan[].power counts it. With a compressor sensor, standby is the median power of the quarters with the compressor stopped and running the median power of the quarters with it at 90 % of its highest reading or more, both without hot water and the add-on, each once there are 32 such quarters; otherwise null. They check the compressor sensor: while it reads stopped, power at least halfway from standby to running counts as the compressor running, when every add-on entity is off or, without add-on entities, the power is below the smallest addon_levels; while it reads running, power within a fifth of the share of the way from standby to running counts as idle. Once 2 hours of such time add up while the reading stays the same and the meter moves, the issue compressor_stuck_off or compressor_stuck_on is raised; it needs running at least twice standby, and pauses while power_frozen holds.",
        "The plan is remade every 15 minutes and whenever a temperature sensor changes. Only its first step is sent.",
    ],
    "settings": {
        const.TARGET_TEMPERATURE: "Indoor temperature the plan aims for (°C).",
        const.MINIMUM_INDOOR_TEMPERATURE: "Lower edge of the comfort band (°C). Falling below it is expensive in the plan. It also applies to each indoor sensor on its own: once one has stayed below it for 30 minutes (panel.indoor_sensors[].too_cold), the plan sends no u warmer than the real outdoor temperature, so it holds back no heat, until that sensor is 0.3 °C above it.",
        const.MAXIMUM_INDOOR_TEMPERATURE: "Upper edge of the comfort band (°C). With prices on, the band is the room the plan has to store heat in cheap hours.",
        const.SAVINGS: "0 to 100: how far the plan lets the room swing around the target for cheaper electricity. The plan keeps the mean room temperature of the plan that ignores prices, so the average stays. 0 ignores prices, 100 uses the whole band. It takes effect as far as the plan has earned confidence (learning.price_share).",
        const.ELECTRICITY_PRICE_ENABLED: "Whether the plan follows electricity prices. Without enough prices (8 hours ahead) the plan aims for comfort alone.",
        const.ELECTRICITY_PRICE_SOURCE: "Where prices come from: nordpool:<area>, tibber or a price sensor.",
        const.OUTPUT_ENTITY: "Number entity that stands in for the heat pump's outdoor sensor, such as an Ohmigo. Empty: Kompromiss only plans.",
        const.OUTPUT_SWITCH: "Switch that puts the output device in control, such as the Ohmigo's relay (on: Active, the heat pump gets what Kompromiss sends; off: Bypass, it reads its own sensor). Turned on with every value sent while enabled, so a device that falls back to Bypass without commands stays Active; turned off when paused, unloaded or shut down. Empty: no switch.",
        const.REPORTED_TEMPERATURE_SENSOR: "Sensor with the outdoor temperature the heat pump says it reads, to check that what was sent arrived (within 1 °C, after 10 minutes).",
        const.WEATHER_ENTITY: "Weather entity whose hourly forecast gives the real outdoor temperature through the plan. Empty: the plan holds today's reading.",
        const.SUPPLY_TEMPERATURE_SENSOR: "Sensor on the supply (forward) water. The model's input when set: the filter takes its mean between plans, and the supply curve is fitted to it.",
        const.RETURN_TEMPERATURE_SENSOR: "Sensor on the return water. The model's input when no supply sensor is set. With both, it only helps tell hot water from space heating.",
        const.HOT_WATER_TANK_SENSOR: "Temperature sensor in the hot water tank. While it rises by 1 °C or more within 15 minutes, and rose within the last 10, the heat pump is taken to be making hot water. So is a tank more than 4 °C above the median top of its last 10 runs that rose within the last 30 minutes, as when it is held hot to kill legionella. While that holds the supply reading is not trusted. What counts as hot water for the filter and the plan is the time from the tank's lowest reading to its last rise, without the 10 minutes of waiting for another, and all the time the tank is held hot, with or without a supply or return sensor.",
        const.POWER_SENSORS: "Sensors with the heat pump's electric power, comma separated: one sensor, or one per phase as on a Shelly 3EM, added together. Every 6 hours the electricity per heat is fitted to them (learning.electricity) and the plan uses that fit. panel.measured_savings is measured with them.",
        const.ADDON_HEATERS: "On/off entities (binary sensors, switches or input booleans) that are on while a stage of the heat pump's electric add-on heater runs, comma separated: one per stage, counted together. Optional. The fit learns how much each stage raises the supply (learning.addon), the filter takes it as known heat, and the electricity fit leaves those quarters out, takes them alone as the times the add-on ran and learns each entity's power from the meter (learning.electricity.heater_watts).",
        const.ADDON_DETECTION: "Whether the add-on heater is looked for in the heat pump's power when no add-on heater entity is set (learning.electricity.addon_source power). With an entity set this changes nothing.",
        const.COMPRESSOR_SENSOR: "One entity that shows whether, or how fast, the heat pump's compressor runs: an on/off entity (binary sensor, switch or input boolean) for a compressor that starts and stops, or a sensor in %, Hz or rpm for one with an inverter. Optional. The fit learns how far the heat follows the compressor (learning.compressor), the filter and the plan use it, and quarters with it stopped stay out of the supply curve and the electricity fit.",
        const.HEATING_SETPOINT_SENSOR: "Sensor with the supply temperature the heat pump reports it aims for. Without a supply sensor the supply curve is fitted to it.",
        const.HEAT_CURVE_SLOPE: "Slope of the heat pump's heat curve: supply = intercept + slope * outdoor. Used until a supply curve is learned from a supply or setpoint sensor, and always without one.",
        const.HEAT_CURVE_INTERCEPT: "Intercept of the heat curve (°C). Used like heat_curve_slope.",
        const.MAXIMUM_SUPPLY_TEMPERATURE: "Warmest supply water the heat pump's compressor makes (°C). The plan sends no u colder than where the supply curve reaches it, unless the real outdoor temperature is colder still.",
        const.LOWEST_SIMULATED_TEMPERATURE: "Coldest temperature the plan may send (°C).",
        const.HIGHEST_SIMULATED_TEMPERATURE: "Warmest temperature the plan may send (°C), below the heat pump's summer mode. When it is really warmer, the real temperature is sent.",
        const.PREDICTION_HORIZON: "Number of plan steps. horizon * time_step is how far the plan looks ahead.",
        const.TIME_STEP: "Length of a plan step (s).",
        const.OUTDOOR_RAMP_LIMIT: "Most the sent temperature may change between steps (°C).",
        const.LEARNING_GATE: "Whether the plan's authority grows with its forecasts (see model). Off: full range from the start.",
    },
    "reading_the_data": [
        "Times are UTC ISO strings, or Unix seconds where the key ends in _at. Temperatures are °C, heat in percent of what holds the target at the outdoor temperature then, disturbance in K/h, and prices the source's currency per kWh.",
        "settings lists every setting with its value, default and range; changed is true where the user moved it from the default.",
        "panel is what the Kompromiss panel shows now. panel.plan has one row per step ahead: indoor and emitter (predicted), heat, supply (what the supply curve gives for what is sent, or the emitter while the heat pump idles), simulated_outdoor (what is sent), offset and outdoor (the forecast real temperature, only with a weather entity). panel.measured_savings is what the heat pump's electricity cost over the complete quarter hours of the last 7 days that have both a power reading and a price: per quarter, energy comes from the recorder's five-minute power statistics when they cover the whole quarter, otherwise from the metered power over the time it was read (kWh), and price the mean price while prices were followed. cost sums price * energy, flat_cost adds up, for each local calendar day, the mean of that day's quarter prices times that day's energy, average_price is flat_cost over energy, saved is flat_cost - cost, share is saved over flat_cost (null unless flat_cost is positive), and hours is how many quarters counted. Quarters where the power meter was stuck (history.columns.meter_stuck) are left out. It is null without power sensors, without followed prices or with no energy used. panel.addon lists the add-on heater switches with their states, and stages is how many are on now (null when none reads on or off). panel.compressor is the compressor sensor with its state and unit, reading (as the history keeps it) and share (reading over fit.compressor.scale), or null without one.",
        "learning is what the plan knows: fitted (whether fitted rates are in use), heating (radiators or floor: the typical house that forecast the history better in the last fit, null before a fit), parameters, model, supply_curve, hot_water (share of time and run length in hours the plan expects hot water to take), addon (gain: °C of supply per add-on heater stage the filter adds, 0 unless the fit found it), compressor (weight: how far the heat follows the compressor's share, 0 unless the fit found it; share: the last day's mean share the plan expects; planned: what the plan multiplies the water rate by), daily (the daily pattern in use: used, and by_hour, K/h at each whole local hour from 0 to 23, all 0 when not used), confidence (the larger of live_confidence, from the plans' forecasts over the last week, and fit_confidence, from the fit's replayed forecasts, but no more than recent_cap, what the last day's forecasts allow, risen slowly towards recent_earned, what they earn now; both null with too few), comfort_margin (target minus minimum, in K), progress (error is the 6 hour mean_abs, error_needed what earns full confidence), authority (null when unlimited), price_share (how much of the savings slider's weight on prices counts, the confidence), margin (K above the minimum the plan keeps), probing, filter (room, emitter and disturbance now, their spread and the last innovation), fit (the last fit: hours, offset_swing, confidence, the rates and model it chose, chosen (which rates forecast best at 6 hours on the history: search, the likelihood search; start, the rates in use; prior; or refined, a search on the 3 and 6 hour forecast error among rates whose one-step fit is no worse than the prior's), search_parameters and search_skill (what the likelihood search found), skill and prior_skill at each lead with no_change_mean_abs for comparison, innovation_rms, and whiteness: autocorrelation of the normalized innovations at 1 and 4 quarters, near 0 for a model that fits; daily, the search for the daily pattern: days judged, searched_by_hour, coefficients in use, and left_out with the errors at each lead on days left out of the search, mean_abs with the pattern and mean_abs_without, gain, the mean improvement per day, gain_doubt, its standard error, and recent_gain, the same over the last 3 days; when the pattern is used, skill has these left-out errors), and accuracy (the plans' own forecasts over the last week, which confidence comes from).",
        "history.rows has one row per quarter hour over the last 48 hours: indoor and outdoor (measured means), told (what the heat pump was told), heat (what the model expects for told), price, supply and return (measured water temperatures), power (the power sensors' sum, W), peak (the highest five-minute power in the quarter, from the recorder's statistics, W), tank (the hot water tank's temperature), addon (the mean number of add-on heater stages on), heaters (the share of the quarter each add-on heater entity was on, in the order set), compressor (the compressor sensor's mean reading), hot_water (the share of the quarter that went to hot water, each interval between plans counted in the quarters it covers), setpoint, supply_expected (the supply curve for told), emitter and disturbance (the filter's estimates, the disturbance without the daily pattern), paused, reported, supply_status, reported_status, and predicted: what the plans made 1, 3 and 6 hours earlier expected indoors for that quarter.",
        "spend.days has one row per local calendar day that has a quarter hour with both a power reading and a price, oldest first, from the last 3 years: energy (kWh), cost (sum of price * energy), flat_cost (the day's mean quarter price, mean, times its energy), hours counted, stuck (hours left out because the power meter was stuck or gave no reading, see history.columns.meter_stuck), and low and high (its cheapest and dearest quarter price, stuck quarters included). With the quarters, stuck_quarters lists the start and price of each quarter left out. start and end are its local midnights in Unix seconds. Days of the last 30 are measured from history.columns and the recorder; a day settles once it is complete, is measured again while it is in the recorder's last 7 days, and keeps its last totals after that. Today is measured so far. The panel's Cost view sums these days. spend.statistic_id is the long-term statistic Kompromiss writes to the recorder after each read of the recorded power: per hour, the sum over its quarters of (the day's mean price - price) * energy, added up since the first hour written. The first write fills the last 30 days; each later one rewrites the days that are still measured again, from the last sum before them.",
        "history.columns holds the whole month at quarter hours, one list per quantity, for replaying the learning elsewhere: python scripts/replay.py <this file>. meter_stuck marks the quarters where the power meter was stuck, each with the quarter on either side: a run of at least an hour of quarters with exactly the same power, or with one power sensor of several at exactly the same five-minute recorder mean (a sensor that read 0 counts only once it has drawn 100 W in the recorder), while the compressor or add-on ran or the supply water got 5 °C warmer; and a run of quarters without a power reading while the heat pump ran, after a quarter with one (the latest run only while power sensors are set). Their power and peak are null, so the cost, the saving and the electricity fit leave them out.",
        "recorded holds what the Home Assistant recorder kept of every sensor, device and switch Kompromiss uses (entities.used, without the weather entity) over as many days as the recorder keeps (its purge_keep_days, 10 by default, at most the month of history.columns; recorded.hours says how many), every change rather than quarter-hour means. recorded.entities maps each entity_id to t, seconds after recorded.start, and v, the state from then on: a number in the entity's own unit (the unit_of_measurement in entities.used), or a string such as unavailable or on. The first value is the state at recorded.start. It is empty without the recorder.",
        "history.accuracy and accuracy_24h compare those forecasts with the measurement: bias (measured minus predicted), mean_abs, no_change_mean_abs (assuming the reading lead hours earlier holds) and skill, one minus their ratio. Confidence comes from mean_abs at 6 hours; skill only shows whether the model beats standing still.",
        "Plans made while paused are not in the forecasts, because the heat pump did not get them.",
    ],
    "tuning_hints": [
        "Start with faults: status, problems and repairs. A plan that does not reach the heat pump makes every forecast look wrong.",
        "Compare learning.supply_curve with the history's supply against told. A curve from settings while a supply or setpoint sensor is set means too little steady data yet (16 quarters spanning 3 °C of told).",
        "learning.fit.skill against prior_skill shows whether the fit helps; the plan uses the prior whenever chosen is prior or skill is no better at 6 hours. search_skill has the errors of the rates that the one-step likelihood alone would have chosen; skill against no_change_mean_abs whether the model forecasts at all. A room held steady makes no change hard to beat, so near-zero skill there is normal; confidence looks at mean_abs at 6 hours against progress.error_needed.",
        "A whiteness lag_4 above about 0.5 means the model keeps missing the same way: the time constants may be off, or the disturbance (sun) is large. A miss at the same hours every day is what the daily pattern is for: see learning.fit.daily for whether it earned its place. Look at stretches where told moved and compare indoor with predicted.",
        "If learning.fit.confidence stays low, the history lacks variation in told (offset_swing). Price planning gives it naturally; otherwise probing does.",
        "Low confidence with good fit skill means the plans' own forecasts have not caught up yet: confidence looks at a week of them.",
        "Where reported differs from told by more than 1 °C, or reported_status says differs, the heat pump did not get what was sent, so those hours mislead the fit: fix the output device first.",
        "supply_status real_outdoor means that over the last hours (fading with a 4 hour time constant, judged after 6 hours) the supply followed the curve at the real outdoor temperature rather than at told, or that the setpoint sits there now. It raises the not_following problem only when no reported sensor tells: where reported_status is matching the plan does arrive, and the heat pump is held at a limit or its curve differs.",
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


def _derived(settings: dict[str, Any]) -> dict[str, Any]:
    supply_limit = coldest_for_supply(
        float(settings[const.HEAT_CURVE_SLOPE]),
        float(settings[const.HEAT_CURVE_INTERCEPT]),
        float(settings[const.MAXIMUM_SUPPLY_TEMPERATURE]),
    )
    return {
        "plan_length_hours": int(settings[const.PREDICTION_HORIZON])
        * float(settings[const.TIME_STEP])
        / 3600,
        "coldest_for_supply": supply_limit,
    }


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


def _used(
    entry: ConfigEntry, controller: TemperatureController | None
) -> dict[str, list[str]]:
    settings = current_settings(dict(entry.options))
    if controller is not None:
        outdoor = list(controller.planning.sensors.outdoor)
        indoor = list(controller.planning.sensors.indoor)
    else:
        outdoor = entity_ids(entry.data.get(const.ACTUAL_OUTDOOR_TEMPERATURE_SENSOR))
        indoor = entity_ids(entry.data.get(const.INDOOR_TEMPERATURE_SENSOR))
    price_source = str(settings[const.ELECTRICITY_PRICE_SOURCE] or "")
    used = {
        "outdoor": outdoor,
        "indoor": indoor,
        "supply": [settings[const.SUPPLY_TEMPERATURE_SENSOR]],
        "return": [settings[const.RETURN_TEMPERATURE_SENSOR]],
        "setpoint": [settings[const.HEATING_SETPOINT_SENSOR]],
        "tank": [settings[const.HOT_WATER_TANK_SENSOR]],
        "power": list(power_sensor_ids(settings[const.POWER_SENSORS])),
        "addon": list(power_sensor_ids(settings[const.ADDON_HEATERS])),
        "compressor": [settings[const.COMPRESSOR_SENSOR]],
        "reported": [settings[const.REPORTED_TEMPERATURE_SENSOR]],
        "output": [settings[const.OUTPUT_ENTITY], settings[const.OUTPUT_SWITCH]],
        "weather": [settings[const.WEATHER_ENTITY]],
        "price": [price_source] if price_source.startswith("sensor.") else [],
    }
    return {
        role: [entity_id for entity_id in entity_ids if entity_id]
        for role, entity_ids in used.items()
    }


def _entities(
    hass: HomeAssistant, entry: ConfigEntry, controller: TemperatureController | None
) -> dict[str, Any]:
    used = _used(entry, controller)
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
            }
            for role, entity_ids in used.items()
        },
        "kompromiss": {
            entity_id: _entity(hass.states.get(entity_id)) for entity_id in own
        },
    }


def _repairs(hass: HomeAssistant, entry: ConfigEntry) -> list[dict[str, Any]]:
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
    panel.pop("settings", None)
    panel.pop("definitions", None)
    learned = panel.pop("learning", None)
    panel["solved_at_iso"] = _iso(panel["solved_at"])
    panel["next_plan_at_iso"] = _iso(panel["next_plan_at"])
    panel["outdoor_forecast"] = [
        {"time": _iso(point.time), "temperature": point.temperature}
        for point in controller.planning.weather.points
    ]
    panel["learning_summary"] = (
        None
        if learned is None
        else {
            key: learned[key]
            for key in (
                "fitted",
                "confidence",
                "authority",
                "margin",
                "probing",
                "gate",
            )
        }
    )
    return panel


async def _recorded(
    hass: HomeAssistant,
    entry: ConfigEntry,
    controller: TemperatureController,
    now: float,
) -> dict[str, Any]:
    days = recorder_keep_days(hass) or DEFAULT_RECORDED_DAYS
    hours = min(days * 24, RETENTION / 3600)
    start = now - hours * 3600
    recorded_ids = sorted(
        {
            entity_id
            for role, used_ids in _used(entry, controller).items()
            if role != "weather"
            for entity_id in used_ids
        }
    )
    return {
        "start": _iso(start),
        "hours": hours,
        "entities": await RecordedStatesRepository(hass).async_state_columns(
            recorded_ids, start, now
        ),
    }


async def async_get_config_entry_diagnostics(
    hass: HomeAssistant, entry: ConfigEntry
) -> dict[str, Any]:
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
        "derived": _derived(settings),
        "repairs": _repairs(hass, entry),
        "entities": _entities(hass, entry, controller),
    }
    if controller is None:
        return result

    recent = history(controller, ROWS_HOURS)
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
        "learning": learning(controller),
        "heat_curve_fit": fit_heat_curve(recent["rows"]),
        "history": recent
        | {
            "accuracy_24h": accuracy(last_day),
            "columns": controller.history.columns(
                now,
                recorded=controller.recorded_power.energy,
                peaks=controller.recorded_power.peak,
            ),
        },
        "spend": controller.spend(now, detail=False)
        | {"statistic_id": controller.saving_statistic_id},
        "recorded": await _recorded(hass, entry, controller, now),
    }
    return result
