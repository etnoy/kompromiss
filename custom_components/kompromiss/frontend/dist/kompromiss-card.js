// Generated from custom_components/kompromiss/frontend/src/kompromiss-card.ts by pnpm run build. Do not edit.
// custom_components/kompromiss/frontend/src/lib/i18n/en.json
var en_default = {
  title: "Kompromiss",
  back: "Back",
  view_forecast: "Forecast",
  view_cost: "Cost",
  view_settings: "Settings",
  entry: "Heat pump",
  loading: "Loading",
  connection_lost: "Lost the connection to Home Assistant. Reconnecting.",
  load_failed: "Could not load Kompromiss: {error}",
  panel_updated: "Kompromiss was updated. Reload to use the new version.",
  panel_reload: "Reload page",
  no_entries:
    "Kompromiss is not set up yet. Add it under Settings, Devices & services.",
  hero_colder: "Boosting the heat pump by {offset}.",
  hero_warmer: "Holding back the heat pump by {offset}.",
  hero_paused: "Paused. The heat pump runs on its own heat curve.",
  hero_same: "Heating as usual.",
  hero_indoor: "Indoors {indoor}, target {target}.",
  vote_title: "Indoor sensors",
  vote_minimum: "Lowest allowed",
  vote_maximum: "Highest allowed",
  vote_below: "Below the lowest allowed",
  vote_cold_rooms:
    "Below the lowest allowed for over 30 minutes: {rooms}. No holding back until every room is above {recovered}.",
  vote_two:
    "With two sensors this is their average. A third stops one warm room from pulling it up.",
  vote_missing: "No reading",
  outdoor_vote_title: "Outdoor sensors",
  outdoor_vote_two:
    "With two sensors this is their average. A third stops one sunny wall from pulling it up.",
  outdoor_vote_warmer: "Warmer than the others",
  outdoor_vote_colder: "Colder than the others",
  outdoor_vote_forecast: "Forecast",
  setup_title: "Choose your temperature sensors",
  setup_outdoor_question: "Outdoor sensors",
  setup_outdoor_help:
    "In the shade, away from sunny walls. The heat pump's own sensor works if Home Assistant can read it. With three or more, one sensor in the sun cannot turn down the heat.",
  setup_indoor_question: "Indoor sensors",
  setup_indoor_help:
    "Rooms you use. With three or more, one room warmed by sun or a fire cannot turn down the whole house.",
  setup_search: "Search by name, room or ID",
  setup_no_match: "No sensor matches the search.",
  setup_no_sensors:
    "Home Assistant has no temperature sensors. Add one, then come back.",
  setup_load_failed: "Could not load the sensors: {error}",
  setup_start: "Start planning",
  setup_change: "Change",
  setup_next: "Next",
  setup_error_same_sensor: "An outdoor sensor cannot also be an indoor sensor.",
  setup_error_not_a_sensor: "That sensor no longer reports a temperature.",
  setup_error_sensor_required:
    "Choose at least one outdoor sensor and one indoor sensor.",
  checklist_title: "Waiting for the first plan",
  step_outdoor_sensor: "Outdoor temperature",
  step_indoor_sensor: "Indoor temperature",
  step_prices: "Electricity prices from {source}",
  step_plan: "First plan",
  phase_done: "Done",
  phase_current: "In progress",
  phase_failed: "Failed",
  phase_pending: "Not started",
  sensor_loading: "Loading.",
  sensor_unavailable: "Unavailable.",
  sensor_unknown: "No reading yet.",
  sensor_not_numeric: 'Reports "{state}", not a temperature.',
  sensor_missing: "No such entity.",
  prices_waiting: "Fetching.",
  prices_failed: "Could not fetch prices: {error}",
  prices_empty: "{source} has no price for now.",
  prices_done: "{hours} hours ahead",
  retry_on_change: "Retries when a temperature changes.",
  plan_waiting: "Calculating.",
  plan_failed: "The planner failed: {error}",
  plan_failed_hint: "Check the settings, or the Home Assistant log.",
  simulation_note:
    "Kompromiss is experimental and controls your heat pump at your own risk. Keep an eye on the indoor temperature, especially in cold weather.",
  output_note_fallback:
    "No new plan, so the device has the real outdoor temperature, {value}.",
  output_note_moving:
    "No new plan, so the device is moving to the real outdoor temperature, {outdoor}. It now has {value}.",
  supply_note_catching_up: "{water} is {measured}, on its way to {expected}.",
  supply_note_warmer:
    "{water} is {measured}, warmer than the {expected} the heat curve gives. Hot water, or a heat curve that differs from Settings.",
  supply_note_colder:
    "{water} is {measured}, colder than the {expected} the heat curve gives. Defrosting, at its limit or in summer mode.",
  water_supply: "The supply water",
  water_return: "The return water",
  prices_missing_plan:
    "No electricity prices, so the plan aims for comfort until they return.",
  prices_wait_for_confidence:
    "Prices count once Kompromiss is confident in its plan; until then it aims for comfort.",
  chart_label: "Plan for the next {hours} hours",
  chart_hint: "Use the arrow keys to read values.",
  panel_indoor: "Indoor temperature",
  panel_projected_indoor: "Projected indoor temperature",
  panel_projected_supply: "Projected supply water temperature",
  panel_change: "Heating adjustment",
  panel_price: "Electricity price",
  panel_price_unit: "Electricity price, {currency}/kWh",
  series_planned: "Planned",
  series_target: "Target",
  series_minimum: "Lowest allowed",
  series_maximum: "Highest allowed",
  series_sent: "Simulated temperature",
  series_sent_paused: "Simulated temperature while paused",
  series_more: "Heats more",
  series_less: "Holds back",
  series_none: "No change",
  series_heat: "Heat",
  series_price: "Price",
  series_price_dear: "Dearer than average",
  series_price_average: "Average {value}",
  series_price_cheap: "Cheaper than average",
  series_emitter: "Radiators or floor",
  series_supply: "Supply water",
  panel_supply: "Supply water temperature",
  series_heat_curve: "Heat curve",
  series_supply_measured: "Supply water, measured",
  series_supply_curve: "Supply water, heat curve",
  series_return: "Return",
  series_return_measured: "Return water, measured",
  series_heat_pump_setpoint: "Heat pump setpoint",
  chart_label_history:
    "The last {past} hours and the plan for the next {hours}",
  history_failed: "Could not load the history: {error}",
  series_measured: "Measured",
  series_indoor_forecast: "Forecast from {lead} h earlier",
  series_miss_area: "Difference",
  series_assumed: "Assumed by the plan",
  now: "Now",
  price_off: "Price planning is off.",
  price_missing: "No prices yet.",
  table_show: "Show as table",
  table_time: "Time",
  save: "Save changes",
  saving: "Saving",
  saved: "Saved",
  discard: "Discard",
  unsaved: "{count} unsaved changes",
  unsaved_one: "1 unsaved change",
  save_failed: "Could not save: {error}",
  default_value: "Default {value}",
  error_required: "Enter a value.",
  error_not_a_number: "Enter a number.",
  error_whole_number: "Enter a whole number.",
  error_too_low: "Enter {minimum} or more.",
  error_too_high: "Enter {maximum} or less.",
  error_minimum_above_target: "Must be at or below the target.",
  error_maximum_below_target: "Must be at or above the target.",
  error_lowest_above_highest:
    "Must be below the highest simulated temperature.",
  error_supply_limit_above_highest:
    "The heat curve needs warmer water than this even at the highest simulated temperature. Raise it or check the heat curve.",
  error_not_a_sensor: "That sensor does not report a temperature.",
  error_no_such_entity: "No such entity.",
  group_sensors: "Temperature sensors",
  group_output: "Heat pump input",
  group_output_help:
    "The device standing in for the heat pump's outdoor sensor, such as an Ohmigo Ohm on WiFi.",
  output_entity: "Device",
  output_entity_help:
    "Set after every plan. Without a plan, or when Home Assistant stops, it gets the real outdoor temperature. Leave empty to send nothing.",
  output_switch: "Active switch",
  output_switch_help:
    "Optional. A switch that must be on for the device to pass the temperature on, such as the Ohmigo's relay (on is Active, off is Bypass). Kompromiss turns it on with every temperature it sends, so the device's safety timer falls back to Bypass only if Home Assistant stops. Pausing Kompromiss turns it off, and the heat pump reads its own sensor. Filled in from the device when it has one switch.",
  reported_temperature_sensor: "Heat pump's outdoor reading",
  reported_temperature_sensor_help:
    "Optional. Kompromiss warns if it differs from the simulated temperature by more than 1 \xB0C for 10 minutes.",
  outdoor_temperature_sensor: "Outdoor sensors",
  outdoor_temperature_sensor_help:
    "In the shade, away from sunny walls. The plan follows their middle reading, so with three or more one sensor in the sun cannot pull it up.",
  indoor_temperature_sensor: "Indoor sensors",
  indoor_temperature_sensor_help:
    "The plan keeps their middle reading near the target. With three or more, one warm room cannot pull it up.",
  indoor_add: "Add an indoor sensor",
  outdoor_add: "Add an outdoor sensor",
  indoor_remove: "Remove {name}",
  indoor_rename: "Rename {name}",
  indoor_rename_short: "Rename",
  indoor_name: "Name shown in Kompromiss for {entity}",
  indoor_name_hint: "Empty uses the name from Home Assistant.",
  indoor_remove_short: "Remove",
  error_sensor_required:
    "Planning needs at least one sensor outside and one indoors.",
  error_same_sensor: "An outdoor sensor is in this list.",
  group_comfort: "Comfort",
  group_price: "Electricity price",
  group_heat_pump: "Heat pump",
  group_heat_pump_help: "Copy these from the heat pump's own settings.",
  group_building: "House model",
  group_building_help: "Learned from the house's history.",
  group_optimizer: "Planner",
  target_temperature: "Target",
  minimum_indoor_temperature: "Lowest allowed",
  minimum_indoor_temperature_help:
    "Applies to every room with a sensor. If one stays below for 30 minutes, the plan stops holding back until it is warm again.",
  maximum_indoor_temperature: "Highest allowed",
  electricity_price_enabled: "Plan around electricity prices",
  electricity_price_source: "Price source",
  price_provider_nordpool: "Nord Pool",
  price_provider_tibber: "Tibber",
  price_provider_sensor: "Price sensors",
  price_source: "Prices in {currency} per kWh.",
  price_source_choose: "Choose a price source",
  price_source_missing:
    "Set up the official Nord Pool or Tibber integration, or a price sensor such as Nordpool from HACS or Energi Data Service.",
  sensor_none: "None",
  supply_temperature_sensor: "Supply water sensor",
  supply_temperature_sensor_help:
    "Recommended. On the water out to the radiators or floor. Kompromiss learns the heat pump's real curve from it, and prefers it when a return sensor is also set.",
  return_temperature_sensor: "Return water sensor",
  return_temperature_sensor_help:
    "Optional. On the water coming back to the heat pump. Without a supply water sensor, Kompromiss learns from this one. With both, it only helps spot when the heat pump makes hot water.",
  heating_setpoint_sensor: "Heat pump's heating setpoint",
  heating_setpoint_sensor_help:
    "Optional. The supply temperature the heat pump aims for, often called heating setpoint or calculated supply temperature. Tells a heat pump at its limit from one that ignores the simulated temperature.",
  heat_curve: "Heat curve",
  heat_curve_axes: "Supply water against outdoor temperature, \xB0C.",
  heat_curve_range: "Shaded: the range of simulated temperatures.",
  heat_curve_supply_limit:
    "Dashed: the warmest supply water. No simulated temperature is colder than {coldest} \xB0C unless the real outdoor temperature is colder.",
  heat_curve_measured:
    "Dot: the measured supply water, {supply} \xB0C, at {sent} \xB0C simulated.",
  heat_curve_slope: "Heat curve slope",
  heat_curve_slope_help:
    "Degrees warmer water per degree colder outside, as a negative number.",
  heat_curve_intercept: "Heat curve at 0 \xB0C",
  maximum_supply_temperature: "Warmest supply water",
  maximum_supply_temperature_help:
    "The warmest the heat pump makes without its electric add-on heater. The plan never counts on heat beyond it.",
  lowest_simulated_temperature: "Lowest simulated temperature",
  highest_simulated_temperature: "Highest simulated temperature",
  highest_simulated_temperature_help:
    "Below the heat pump's summer mode limit, so the circulation pump keeps running.",
  prediction_horizon: "Steps to plan ahead",
  prediction_horizon_help: "64 steps of 15 minutes is 16 hours.",
  time_step: "Step length",
  outdoor_ramp_limit: "Largest change per step",
  card_description:
    "What Kompromiss tells the heat pump, and its plan for the next hours.",
  card_less: "Holding back the heat pump by {offset}",
  card_more: "Boosting the heat pump by {offset}",
  card_same: "Heating as usual",
  card_same_detail:
    "The heat pump gets the real outdoor temperature, {actual}.",
  card_paused: "Paused",
  card_paused_detail:
    "The heat pump gets the real outdoor temperature and runs on its own heat curve.",
  card_waiting: "Waiting",
  card_setup: "Not set up yet",
  card_error: "Needs attention",
  card_missing: "Kompromiss is not running",
  card_missing_detail:
    "Its entities are missing or unavailable. Check that the integration is running.",
  card_outdoor: "outdoors",
  card_sent: "simulated",
  card_planning_only:
    "No device chosen, so the heat pump does not get this plan.",
  card_now: "Now",
  card_open: "Open Kompromiss",
  card_chart_label: "Planned heating adjustment for the next {hours} hours",
  card_chart_label_prices:
    "Planned heating adjustment and electricity price for the next {hours} hours",
  card_chart_past:
    "Before now: the adjustment sent over the last {past} hours.",
  card_history_close:
    "Over the last {hours} hours, indoors stayed within {error} of the 3-hour forecast.",
  group_weather: "Weather forecast",
  group_weather_help:
    "Optional. Without a forecast the plan assumes the outdoor temperature stays put.",
  weather_entity: "Weather",
  weather_entity_help:
    "A weather entity with an hourly forecast, such as Met.no or SMHI.",
  weather_updated: "Forecast fetched at {time}.",
  weather_waiting: "Fetching the forecast.",
  weather_failed:
    "No forecast, so the plan assumes the outdoor temperature stays put: {error}",
  error_no_hourly_forecast: "That weather entity has no hourly forecast.",
  series_forecast: "Forecast outdoors",
  series_outdoors: "Outdoors",
  tooltip_forecast: "{time} forecast",
  panel_outdoor_sent: "Outdoor forecast and simulated temperature",
  panel_outdoor_and_sent: "Outdoor and simulated temperature",
  learning_probing:
    "Learning: nudging the heat up and down to see how the house responds.",
  savings: "Comfort or savings",
  savings_help:
    "Towards savings, the house swings around the target within the allowed range to heat when electricity is cheap, as far as Kompromiss is confident in its plan. The average stays at the target.",
  savings_low: "Comfort",
  savings_high: "Savings",
  learning_gate: "Grow into control",
  learning_gate_help:
    "Start near the heat pump's own curve and widen the range as the forecasts prove right. Off gives full control at once.",
  learned_model: "Learned thermal model",
  learned_times: "Time constants",
  learned_time_heating: "Heating system",
  learned_time_rooms: "Rooms",
  learned_hours: "{hours} h",
  learned_addon: "Add-on heater",
  learned_addon_now: "Now",
  learned_addon_stages: "{on} of {of} stages on",
  learned_addon_heat: "Heat",
  learned_addon_gain: "+{gain} \xB0C supply per stage",
  learned_addon_hours: "Learning: {have} of {need} h with it on",
  learned_addon_none: "Nothing beyond the heat curve",
  learned_addon_starts: "Starts above",
  learned_addon_knee: "{supply} \xB0C supply, then {watts} W more per \xB0C",
  learned_addon_kept: "Kept from earlier, not seen lately",
  learned_addon_power: "Power",
  learned_addon_source: "Known from",
  learned_addon_source_entity: "Its entities",
  learned_addon_source_power: "Steps in the power",
  learned_addon_kw: "{kw} kW",
  learned_addon_heater: "{name}: {power}",
  learned_addon_unseen: "not learned yet",
  learned_compressor: "Compressor",
  learned_compressor_now: "Now",
  learned_compressor_heat: "Heat",
  learned_compressor_weight: "{value} % of the heat stops with it",
  learned_compressor_hours: "Learning: {have} of {need} h with it stopped",
  learned_compressor_none: "The heat does not follow it",
  learned_compressor_plan: "Plan",
  learned_compressor_share: "Expects {value} % running, as over the last day",
  learned_confidence: "Confidence",
  learned_percent: "{value} %",
  learned_clear: "Forget and start over",
  learned_failed: "Could not clear: {error}",
  savings_value: "{value} % towards savings",
  learned_progress: "Still to learn",
  learned_step_history: "History",
  learned_step_variation: "Varied heating",
  learned_step_fit: "Fitted to this house",
  learned_step_forecasts: "Forecasts checked",
  learned_step_error: "Forecasts close enough",
  learned_history_left: "{have} of {need} h, about {left} h left.",
  learned_variation_left:
    "The simulated temperature varied {have} of {need} \xB0C over the last two days.",
  learned_variation_probing: "Nudging the heat up and down to get there.",
  learned_fit_next: "Next fit at {time}.",
  learned_fit_rejected:
    "The typical house still forecasts better. Next try at {time}.",
  learned_forecasts_left: "{have} of {need}, about {left} h left.",
  learned_error_left:
    "Off by {have} \xB0C on average six hours ahead. {need} \xB0C earns full confidence.",
  learned_error_waiting: "Not checked yet.",
  learned_clear_title: "Forget what was learned?",
  learned_clear_text:
    "Kompromiss drops the fitted house model and supply curve and plans from a typical house. The history stays, and the next fit learns from it again.",
  learned_clear_confirm: "Forget",
  cancel: "Cancel",
  hot_water_tank_sensor: "Hot water tank sensor",
  hot_water_tank_sensor_help:
    "Optional. A temperature sensor in the hot water tank. While it warms, Kompromiss knows the heat pump is making hot water and not heating the house, with or without a supply water sensor.",
  power_sensors: "Heat pump power",
  power_sensors_help:
    "Optional. The heat pump's electric power: one sensor, or one per phase as on a Shelly 3EM, added together. Kompromiss learns how much electricity the heat pump uses for its heat in different weather, plans with it and shows the saving in money.",
  power_add: "Add a power sensor",
  error_not_a_power_sensor: "That sensor does not report power.",
  addon_heaters: "Add-on heater",
  addon_heaters_help:
    "Optional. Switches or binary sensors that are on while the heat pump's electric add-on heater runs, one per stage. Kompromiss learns how much heat the add-on adds so it does not mistake it for the house, and leaves it out of the heat pump's electricity. With them set, they alone say when the add-on runs, and the power sensor shows how much each one draws.",
  addon_add: "Add an add-on heater switch",
  addon_detection: "Find the add-on heater in the power",
  addon_detection_help:
    "Without an add-on heater entity, Kompromiss looks for the heater's steps in the heat pump's power and plans around what they cost. Turn it off if a compressor that changes speed gets taken for a heater. With an entity set, only the entity counts.",
  error_not_an_on_off_entity: "That entity is not a switch or binary sensor.",
  compressor_sensor: "Compressor",
  compressor_sensor_help:
    "Optional. A binary sensor or switch that is on while the compressor runs, or a sensor with its speed in %, Hz or rpm. Kompromiss learns how much of the heat stops when the compressor stops, and does not use the time it stood still to learn the heat curve or the heat pump's electricity.",
  error_not_a_compressor_sensor:
    "That entity does not show whether the compressor runs or how fast.",
  state_on: "On",
  state_off: "Off",
  panel_power: "Heat pump power",
  series_power_measured: "Power, measured",
  series_power_planned: "Power, planned",
  series_expected: "Expected",
  series_planned_energy: "Planned, {energy} kWh",
  series_power_expected: "Power, expected",
  power_learning:
    "The plan shows power once Kompromiss has learned what the heat pump draws",
  series_tank: "Hot water tank",
  spend_paid: "Paid {price}",
  spend_average: "Daily average {price}",
  spend_plot: "Energy used at each price",
  spend_tip_energy: "used, {share} % of the heating",
  spend_tip_hours: "at this price",
  spend_unit: "{currency}/kWh",
  plan_updated: "Plan last updated {time}, took {ms} ms.",
  plan_not_updated: "No plan yet.",
  plan_next: "Next plan in {countdown}.",
  plan_next_due: "Next plan any moment.",
  problem_output_unavailable_title: "Kompromiss cannot reach the heat pump",
  problem_output_unavailable_text:
    "{entity} is unavailable, so the heat pump does not get the plan. Check that the device has power and is connected to Home Assistant.",
  problem_output_failed_title:
    "Kompromiss cannot set the heat pump's temperature",
  problem_output_failed_text:
    "Could not set {entity}, so the heat pump does not get the plan. The error was: {error}",
  problem_output_stuck_title:
    "The device does not take the temperature Kompromiss sends",
  problem_output_stuck_text:
    "{entity} shows {value} but should show {expected}, so the heat pump does not get the plan. The device may have hung. Restart it, and update its firmware if there is a newer one.",
  problem_relay_stuck_title: "The Active switch stays off",
  problem_relay_stuck_text:
    "{entity} stays off although Kompromiss turns it on, so the heat pump reads its own outdoor sensor and does not get the plan. The device may have hung. Restart it, then turn the switch on in Home Assistant and check that it stays on.",
  problem_reported_differs_title:
    "The heat pump reads the wrong outdoor temperature",
  problem_reported_differs_text:
    "The heat pump reads {value} outside but should read {expected}, so it does not get the plan. Check the wiring between the device and the heat pump's outdoor sensor input.",
  problem_not_following_title: "The heat pump is not getting the plan",
  problem_not_following_text:
    "The heat pump heats for the real outdoor temperature and runs on its own heat curve. Check that the device is connected to the heat pump's outdoor sensor input in place of the real sensor.",
  problem_heating_stopped_title:
    "The heat pump stops heating at the temperature Kompromiss sends",
  problem_heating_stopped_text:
    "The heat pump gave the house no heat for hours, starting when Kompromiss told it that it was {value} outside. It most likely switched to summer mode. Set the highest simulated temperature under Settings a few degrees below the heat pump's summer mode limit, or a few degrees below {value} if you cannot find it.",
  problem_sensor_missing_title: "A temperature sensor is missing",
  problem_sensor_missing_text:
    "{entity} does not exist, so Kompromiss cannot plan and the heat pump runs on its own heat curve. Choose another sensor under Settings.",
  problem_outdoor_sensor_silent_title: "An outdoor sensor is not reporting",
  problem_outdoor_sensor_silent_text:
    "No temperature has come from {entity} for a while. The plan follows the outdoor sensors that do report. Check the sensor's battery and connection, or remove it under Settings.",
  problem_indoor_sensor_silent_title: "An indoor sensor is not reporting",
  problem_indoor_sensor_silent_text:
    "No temperature has come from {entity} for a while. The plan follows the indoor sensors that do report. Check the sensor's battery and connection, or remove it under Settings.",
  problem_power_frozen_title: "The heat pump's power meter is stuck",
  problem_power_frozen_text:
    "{entity} has shown {watts} W for over an hour while the heat pump ran, so the meter has stopped updating. Until it works again, Kompromiss leaves those hours out of the cost of heating and out of what it learns about electricity use. Check the meter and its integration, or restart the meter.",
  problem_power_missing_title: "The heat pump's power meter gives no reading",
  problem_power_missing_text:
    "{entity} has given no reading for over an hour while the heat pump ran. Until it works again, Kompromiss leaves those hours out of the cost of heating and out of what it learns about electricity use. Check the meter and its integration, or restart the meter.",
  problem_compressor_stuck_off_title:
    "The heat pump's compressor sensor is stuck at stopped",
  problem_compressor_stuck_off_text:
    "The power meter has shown the compressor running for over 2 hours in all while {entity} said it was stopped, so the sensor has most likely stopped updating. Until it works again, Kompromiss thinks no heat came while the heat pump heated. It leaves those hours out when it learns the heat curve and the heat pump's electricity, and it plans too little compressor time. Check the sensor and its integration, or restart the integration.",
  problem_compressor_stuck_on_title:
    "The heat pump's compressor sensor is stuck at running",
  problem_compressor_stuck_on_text:
    "The power meter has shown the heat pump idle for over 2 hours in all while {entity} said the compressor ran, so the sensor has most likely stopped updating. Until it works again, Kompromiss counts heat that never came and plans too much compressor time. Check the sensor and its integration, or restart the integration.",
  problem_sensor_stuck_title: "A heat pump sensor is stuck",
  problem_sensor_stuck_text:
    "{entity} has shown the same temperature for hours, although other sensors show that it should have changed. Until it works again, Kompromiss learns from a wrong temperature. Check the sensor and its integration, or remove it under Settings.",
  problem_outdoor_sensor_frozen_title:
    "An outdoor sensor is stuck on one temperature",
  problem_outdoor_sensor_frozen_text:
    "{entity} has shown the same temperature for hours while the outdoor temperature changed. The plan leaves it out while other outdoor sensors report. Restart the sensor, or remove it under Settings.",
  problem_indoor_sensor_frozen_title:
    "An indoor sensor is stuck on one temperature",
  problem_indoor_sensor_frozen_text:
    "{entity} has shown the same temperature for a day while the other rooms changed. The plan leaves it out. Restart the sensor, or remove it under Settings.",
  problem_prices_failed_title: "Kompromiss cannot fetch electricity prices",
  problem_prices_failed_text:
    "Could not fetch electricity prices. Kompromiss plans with the prices it already has and tries again every 5 minutes. When they run out, the plan aims for comfort alone. Check the price source under Settings. The error was: {error}",
  problem_weather_failed_title: "The weather forecast is missing",
  problem_weather_failed_text:
    "Could not fetch a forecast from {entity}, so the plan assumes the outdoor temperature stays put. The error was: {error}",
  problem_weather_stale_title: "The weather forecast has stopped updating",
  problem_weather_stale_text:
    "{entity} has given the same forecast for over 24 hours, so the plan follows an old forecast. Reload the weather integration or choose another weather entity under Settings.",
  problem_plan_failed_title: "Kompromiss cannot make a plan",
  problem_plan_failed_text:
    "The heat pump runs on its own heat curve until a plan works again. The error was: {error}",
  timing_kind_day: "Day",
  timing_kind_week: "Week",
  timing_kind_month: "Month",
  timing_period: "Period",
  timing_earlier: "Earlier",
  timing_later: "Later",
  timing_today: "Today",
  timing_yesterday: "Yesterday",
  timing_week: "Week {week}",
  timing_less_day:
    "Heating cost {amount} less than if the same amount of electricity had been used evenly over the day.",
  timing_more_day:
    "Heating cost {amount} more than if the same amount of electricity had been used evenly over the day.",
  timing_same_day:
    "Heating cost as much as if the electricity had been used evenly over the day.",
  timing_less:
    "Heating cost {amount} less than if the same amount of electricity had been used evenly over each day.",
  timing_more:
    "Heating cost {amount} more than if the same amount of electricity had been used evenly over each day.",
  timing_same:
    "Heating cost as much as if the electricity had been used evenly over each day.",
  timing_none: "The heat pump used no electricity.",
  timing_day_partial:
    "Only {hours} hours of this day have both a power reading and a price.",
  timing_days_partial: "Measured on {days} of the {total} days.",
  timing_used: "Electricity used",
  timing_cost: "Cost",
  timing_paid: "Paid per kWh",
  timing_average: "At even use, per kWh",
  timing_no_power:
    "Choose the heat pump's power sensors in Settings to see what heating costs.",
  timing_open_settings: "Open settings",
  timing_no_data:
    "No quarter hour has both a power reading and a price yet. The first one counts once it ends.",
  timing_failed: "Could not load the cost: {error}",
  timing_quarters_gone:
    "Kompromiss keeps quarter hours for 30 days. Only this day's totals are left.",
  timing_price_lane: "Price, {unit}",
  timing_energy_lane: "Electricity used each quarter hour",
  timing_day_plot: "Price and electricity used in each quarter hour",
  timing_ladder_plot:
    "Each day's prices and the price paid. Choose a day to see its quarter hours.",
  timing_legend_range: "Cheapest to dearest quarter hour",
  timing_legend_average: "Day's average",
  timing_legend_paid: "Paid",
  timing_column: "paid {paid}, day's average {average}, {saved}",
  timing_column_empty: "no measurements",
  timing_stuck_unknown:
    "What heating cost is unknown, because the power meter was stuck or gave no reading.",
  timing_stuck:
    "The power meter was stuck or gave no reading for {hours} hours while the heat pump ran. Those hours are left out of the cost and the comparison.",
  timing_column_stuck: "power meter stuck",
  timing_tip_stuck: "power meter stuck for {hours} h",
  timing_tip_price: "price",
  timing_tip_used: "used",
  timing_tip_unknown: "not known, the power meter was stuck",
  timing_tip_paid: "paid",
  timing_tip_average: "day's average",
  timing_tip_less: "less than at the average",
  timing_tip_more: "more than at the average",
  timing_histogram: "Electricity used at each price",
  timing_histogram_partial:
    "Covers the last {days} days of the period. Kompromiss keeps quarter hours for 30 days.",
};

// custom_components/kompromiss/frontend/src/lib/i18n/sv.json
var sv_default = {
  title: "Kompromiss",
  back: "Tillbaka",
  view_forecast: "Prognos",
  view_cost: "Kostnad",
  view_settings: "Inst\xE4llningar",
  entry: "V\xE4rmepump",
  loading: "Laddar",
  connection_lost: "Tappade anslutningen till Home Assistant. Ansluter igen.",
  load_failed: "Kunde inte ladda Kompromiss: {error}",
  panel_updated:
    "Kompromiss har uppdaterats. Ladda om f\xF6r att anv\xE4nda den nya versionen.",
  panel_reload: "Ladda om sidan",
  no_entries:
    "Kompromiss \xE4r inte konfigurerat \xE4n. L\xE4gg till det under Inst\xE4llningar, Enheter och tj\xE4nster.",
  hero_colder: "\xD6kar v\xE4rmepumpen med {offset}.",
  hero_warmer: "H\xE5ller igen v\xE4rmepumpen med {offset}.",
  hero_paused: "Pausad. V\xE4rmepumpen g\xE5r p\xE5 sin egen v\xE4rmekurva.",
  hero_same: "V\xE4rmer som vanligt.",
  hero_indoor: "Inne {indoor}, m\xE5l {target}.",
  vote_title: "Innegivare",
  vote_minimum: "L\xE4gsta till\xE5tna",
  vote_maximum: "H\xF6gsta till\xE5tna",
  vote_below: "Under l\xE4gsta till\xE5tna",
  vote_cold_rooms:
    "Under l\xE4gsta till\xE5tna i mer \xE4n 30 minuter: {rooms}. Ingen \xE5terh\xE5llning f\xF6rr\xE4n alla rum \xE4r \xF6ver {recovered}.",
  vote_two:
    "Med tv\xE5 givare \xE4r detta deras medelv\xE4rde. En tredje hindrar ett varmt rum fr\xE5n att dra upp det.",
  vote_missing: "Inget v\xE4rde",
  outdoor_vote_title: "Utegivare",
  outdoor_vote_two:
    "Med tv\xE5 givare \xE4r detta deras medelv\xE4rde. En tredje hindrar en solig v\xE4gg fr\xE5n att dra upp det.",
  outdoor_vote_warmer: "Varmare \xE4n de andra",
  outdoor_vote_colder: "Kallare \xE4n de andra",
  outdoor_vote_forecast: "Prognos",
  setup_title: "V\xE4lj dina temperaturgivare",
  setup_outdoor_question: "Utegivare",
  setup_outdoor_help:
    "I skugga, en bit fr\xE5n soliga v\xE4ggar. V\xE4rmepumpens egen givare fungerar om Home Assistant kan l\xE4sa den. Med tre eller fler kan inte en givare i solen s\xE4nka v\xE4rmen.",
  setup_indoor_question: "Innegivare",
  setup_indoor_help:
    "Rum som ni anv\xE4nder. Med tre eller fler kan inte ett rum som v\xE4rms av sol eller en brasa s\xE4nka v\xE4rmen i hela huset.",
  setup_search: "S\xF6k p\xE5 namn, rum eller ID",
  setup_no_match: "Ingen givare matchar s\xF6kningen.",
  setup_no_sensors:
    "Home Assistant har inga temperaturgivare. L\xE4gg till en och kom sedan tillbaka.",
  setup_load_failed: "Kunde inte l\xE4sa in givarna: {error}",
  setup_start: "B\xF6rja planera",
  setup_change: "\xC4ndra",
  setup_next: "N\xE4sta",
  setup_error_same_sensor: "En utegivare kan inte ocks\xE5 vara innegivare.",
  setup_error_not_a_sensor:
    "Den givaren rapporterar inte l\xE4ngre en temperatur.",
  setup_error_sensor_required: "V\xE4lj minst en utegivare och en innegivare.",
  checklist_title: "V\xE4ntar p\xE5 den f\xF6rsta planen",
  step_outdoor_sensor: "Utetemperatur",
  step_indoor_sensor: "Innetemperatur",
  step_prices: "Elpriser fr\xE5n {source}",
  step_plan: "F\xF6rsta planen",
  phase_done: "Klart",
  phase_current: "P\xE5g\xE5r",
  phase_failed: "Misslyckades",
  phase_pending: "Inte p\xE5b\xF6rjat",
  sensor_loading: "Laddar.",
  sensor_unavailable: "Inte tillg\xE4nglig.",
  sensor_unknown: "Inget v\xE4rde \xE4n.",
  sensor_not_numeric: 'Rapporterar "{state}", inte en temperatur.',
  sensor_missing: "Ingen s\xE5dan entitet.",
  prices_waiting: "H\xE4mtar.",
  prices_failed: "Kunde inte h\xE4mta priser: {error}",
  prices_empty: "{source} har inget pris f\xF6r nu.",
  prices_done: "{hours} timmar fram\xE5t",
  retry_on_change: "F\xF6rs\xF6ker igen n\xE4r en temperatur \xE4ndras.",
  plan_waiting: "R\xE4knar.",
  plan_failed: "Planeraren misslyckades: {error}",
  plan_failed_hint:
    "Kontrollera inst\xE4llningarna eller Home Assistants logg.",
  simulation_note:
    "Kompromiss \xE4r experimentell och styr din v\xE4rmepump p\xE5 egen risk. H\xE5ll koll p\xE5 innetemperaturen, s\xE4rskilt n\xE4r det \xE4r kallt.",
  output_note_fallback:
    "Ingen ny plan, s\xE5 enheten har den verkliga utetemperaturen, {value}.",
  output_note_moving:
    "Ingen ny plan, s\xE5 enheten g\xE5r mot den verkliga utetemperaturen, {outdoor}. Den har nu {value}.",
  supply_note_catching_up:
    "{water} \xE4r {measured}, p\xE5 v\xE4g mot {expected}.",
  supply_note_warmer:
    "{water} \xE4r {measured}, varmare \xE4n de {expected} som v\xE4rmekurvan ger. Varmvatten, eller en v\xE4rmekurva som skiljer sig fr\xE5n Inst\xE4llningar.",
  supply_note_colder:
    "{water} \xE4r {measured}, kallare \xE4n de {expected} som v\xE4rmekurvan ger. Avfrostning, max eller sommarl\xE4ge.",
  water_supply: "Framledningen",
  water_return: "Returen",
  prices_missing_plan:
    "Inga elpriser, s\xE5 planen siktar p\xE5 komfort tills de \xE4r tillbaka.",
  prices_wait_for_confidence:
    "Priserna r\xE4knas n\xE4r Kompromiss \xE4r s\xE4ker p\xE5 sin plan; tills dess siktar den p\xE5 komfort.",
  chart_label: "Plan f\xF6r de kommande {hours} timmarna",
  chart_hint: "Anv\xE4nd piltangenterna f\xF6r att l\xE4sa v\xE4rden.",
  panel_indoor: "Innetemperatur",
  panel_projected_indoor: "Ber\xE4knad innetemperatur",
  panel_projected_supply: "Ber\xE4knad framledningstemperatur",
  panel_change: "V\xE4rmejustering",
  panel_price: "Elpris",
  panel_price_unit: "Elpris, {currency}/kWh",
  series_planned: "Planerad",
  series_target: "M\xE5l",
  series_minimum: "L\xE4gsta till\xE5tna",
  series_maximum: "H\xF6gsta till\xE5tna",
  series_sent: "Simulerad temperatur",
  series_sent_paused: "Simulerad temperatur under paus",
  series_more: "V\xE4rmer mer",
  series_less: "H\xE5ller igen",
  series_none: "Ingen \xE4ndring",
  series_heat: "V\xE4rme",
  series_price: "Pris",
  series_price_dear: "Dyrare \xE4n snittet",
  series_price_average: "Snitt {value}",
  series_price_cheap: "Billigare \xE4n snittet",
  series_emitter: "Element eller golv",
  series_supply: "Framledning",
  panel_supply: "Framledningstemperatur",
  series_heat_curve: "V\xE4rmekurva",
  series_supply_measured: "Framledning, uppm\xE4tt",
  series_supply_curve: "Framledning, v\xE4rmekurva",
  series_return: "Retur",
  series_return_measured: "Retur, uppm\xE4tt",
  series_heat_pump_setpoint: "V\xE4rmepumpens b\xF6rv\xE4rde",
  chart_label_history:
    "De senaste {past} timmarna och planen f\xF6r de kommande {hours}",
  history_failed: "Kunde inte l\xE4sa in historiken: {error}",
  series_measured: "Uppm\xE4tt",
  series_indoor_forecast: "Prognos fr\xE5n {lead} h tidigare",
  series_miss_area: "Skillnad",
  series_assumed: "Planen r\xE4knar med",
  now: "Nu",
  price_off: "Planering efter elpris \xE4r avst\xE4ngd.",
  price_missing: "Inga priser \xE4n.",
  table_show: "Visa som tabell",
  table_time: "Tid",
  save: "Spara \xE4ndringar",
  saving: "Sparar",
  saved: "Sparat",
  discard: "\xC5ngra",
  unsaved: "{count} osparade \xE4ndringar",
  unsaved_one: "1 osparad \xE4ndring",
  save_failed: "Kunde inte spara: {error}",
  default_value: "Standard {value}",
  error_required: "Ange ett v\xE4rde.",
  error_not_a_number: "Ange ett tal.",
  error_whole_number: "Ange ett heltal.",
  error_too_low: "Ange {minimum} eller mer.",
  error_too_high: "Ange {maximum} eller mindre.",
  error_minimum_above_target: "F\xE5r inte vara h\xF6gre \xE4n m\xE5let.",
  error_maximum_below_target: "F\xE5r inte vara l\xE4gre \xE4n m\xE5let.",
  error_lowest_above_highest:
    "M\xE5ste vara l\xE4gre \xE4n den h\xF6gsta simulerade temperaturen.",
  error_supply_limit_above_highest:
    "V\xE4rmekurvan beh\xF6ver varmare vatten \xE4n s\xE5 h\xE4r \xE4ven vid den h\xF6gsta simulerade temperaturen. H\xF6j v\xE4rdet eller kontrollera v\xE4rmekurvan.",
  error_not_a_sensor: "Den givaren rapporterar ingen temperatur.",
  error_no_such_entity: "Ingen s\xE5dan entitet.",
  group_sensors: "Temperaturgivare",
  group_output: "V\xE4rmepumpens givaring\xE5ng",
  group_output_help:
    "Enheten som ers\xE4tter v\xE4rmepumpens utegivare, till exempel en Ohmigo Ohm on WiFi.",
  output_entity: "Enhet",
  output_entity_help:
    "St\xE4lls in efter varje plan. Utan plan, eller n\xE4r Home Assistant st\xE4ngs av, f\xE5r den den verkliga utetemperaturen. L\xE4mna tomt f\xF6r att inte skicka n\xE5got.",
  output_switch: "Aktiv-brytare",
  output_switch_help:
    "Valfri. En brytare som m\xE5ste vara p\xE5 f\xF6r att enheten ska skicka temperaturen vidare, till exempel Ohmigons rel\xE4 (p\xE5 \xE4r Active, av \xE4r Bypass). Kompromiss sl\xE5r p\xE5 den med varje temperatur den skickar, s\xE5 att enhetens s\xE4kerhetstimer g\xE5r \xF6ver till Bypass bara om Home Assistant stannar. N\xE4r du pausar Kompromiss sl\xE5s den av, och v\xE4rmepumpen l\xE4ser sin egen givare. Fylls i fr\xE5n enheten n\xE4r den har en brytare.",
  reported_temperature_sensor: "V\xE4rmepumpens utetemperatur",
  reported_temperature_sensor_help:
    "Valfri. Kompromiss varnar om den skiljer sig mer \xE4n 1 \xB0C fr\xE5n den simulerade temperaturen i 10 minuter.",
  outdoor_temperature_sensor: "Utegivare",
  outdoor_temperature_sensor_help:
    "I skugga, en bit fr\xE5n soliga v\xE4ggar. Planen f\xF6ljer deras mittv\xE4rde, s\xE5 med tre eller fler kan inte en givare i solen dra upp det.",
  indoor_temperature_sensor: "Innegivare",
  indoor_temperature_sensor_help:
    "Planen h\xE5ller deras mittv\xE4rde n\xE4ra m\xE5let. Med tre eller fler kan inte ett varmt rum dra upp det.",
  indoor_add: "L\xE4gg till en innegivare",
  outdoor_add: "L\xE4gg till en utegivare",
  indoor_remove: "Ta bort {name}",
  indoor_rename: "Byt namn p\xE5 {name}",
  indoor_rename_short: "Byt namn",
  indoor_name: "Namn som visas i Kompromiss f\xF6r {entity}",
  indoor_name_hint: "Tomt ger namnet fr\xE5n Home Assistant.",
  indoor_remove_short: "Ta bort",
  error_sensor_required:
    "Planeringen beh\xF6ver minst en givare ute och en inne.",
  error_same_sensor: "En utegivare finns i listan.",
  group_comfort: "Komfort",
  group_price: "Elpris",
  group_heat_pump: "V\xE4rmepump",
  group_heat_pump_help:
    "H\xE4mta v\xE4rdena fr\xE5n v\xE4rmepumpens egna inst\xE4llningar.",
  group_building: "Husmodell",
  group_building_help: "L\xE4rs in fr\xE5n husets historik.",
  group_optimizer: "Planerare",
  target_temperature: "M\xE5l",
  minimum_indoor_temperature: "L\xE4gsta till\xE5tna",
  minimum_indoor_temperature_help:
    "G\xE4ller varje rum med en givare. Ligger ett rum under i 30 minuter slutar planen h\xE5lla igen tills det \xE4r varmt igen.",
  maximum_indoor_temperature: "H\xF6gsta till\xE5tna",
  electricity_price_enabled: "Planera efter elpris",
  electricity_price_source: "Prisk\xE4lla",
  price_provider_nordpool: "Nord Pool",
  price_provider_tibber: "Tibber",
  price_provider_sensor: "Prissensorer",
  price_source: "Priser i {currency} per kWh.",
  price_source_choose: "V\xE4lj en prisk\xE4lla",
  price_source_missing:
    "L\xE4gg till den officiella Nord Pool- eller Tibber-integrationen, eller en prissensor som Nordpool fr\xE5n HACS eller Energi Data Service.",
  sensor_none: "Ingen",
  supply_temperature_sensor: "Framledningsgivare",
  supply_temperature_sensor_help:
    "Rekommenderas. P\xE5 vattnet ut till radiatorerna eller golvet. Kompromiss l\xE4r sig v\xE4rmepumpens verkliga kurva fr\xE5n den, och anv\xE4nder den hellre \xE4n en returgivare om b\xE5da finns.",
  return_temperature_sensor: "Returgivare",
  return_temperature_sensor_help:
    "Valfri. P\xE5 vattnet tillbaka till v\xE4rmepumpen. Utan framledningsgivare l\xE4r sig Kompromiss fr\xE5n den h\xE4r. Med b\xE5da hj\xE4lper den bara till att se n\xE4r v\xE4rmepumpen g\xF6r varmvatten.",
  heating_setpoint_sensor: "V\xE4rmepumpens b\xF6rv\xE4rde f\xF6r v\xE4rme",
  heating_setpoint_sensor_help:
    "Valfri. Framledningstemperaturen som v\xE4rmepumpen siktar p\xE5, ofta kallad b\xF6rv\xE4rde eller ber\xE4knad framledning. Skiljer en v\xE4rmepump som g\xE5r p\xE5 max fr\xE5n en som struntar i den simulerade temperaturen.",
  heat_curve: "V\xE4rmekurva",
  heat_curve_axes: "Framledning mot utetemperatur, \xB0C.",
  heat_curve_range: "Skuggat: intervallet f\xF6r simulerade temperaturer.",
  heat_curve_supply_limit:
    "Streckat: den varmaste framledningen. Ingen simulerad temperatur \xE4r kallare \xE4n {coldest} \xB0C, utom n\xE4r den verkliga utetemperaturen \xE4r kallare.",
  heat_curve_measured:
    "Punkt: den uppm\xE4tta framledningen, {supply} \xB0C, vid {sent} \xB0C simulerat.",
  heat_curve_slope: "V\xE4rmekurvans lutning",
  heat_curve_slope_help:
    "Grader varmare vatten per grad kallare ute, som ett negativt tal.",
  heat_curve_intercept: "V\xE4rmekurvan vid 0 \xB0C",
  maximum_supply_temperature: "Varmaste framledning",
  maximum_supply_temperature_help:
    "Det varmaste v\xE4rmepumpen g\xF6r utan sin elpatron. Planen r\xE4knar aldrig med v\xE4rme ut\xF6ver det.",
  lowest_simulated_temperature: "L\xE4gsta simulerade temperatur",
  highest_simulated_temperature: "H\xF6gsta simulerade temperatur",
  highest_simulated_temperature_help:
    "Under v\xE4rmepumpens gr\xE4ns f\xF6r sommarl\xE4ge, s\xE5 att cirkulationspumpen forts\xE4tter g\xE5.",
  prediction_horizon: "Steg att planera fram\xE5t",
  prediction_horizon_help: "64 steg p\xE5 15 minuter \xE4r 16 timmar.",
  time_step: "Stegl\xE4ngd",
  outdoor_ramp_limit: "St\xF6rsta \xE4ndring per steg",
  card_description:
    "Vad Kompromiss s\xE4ger till v\xE4rmepumpen, och planen f\xF6r de n\xE4rmaste timmarna.",
  card_less: "H\xE5ller igen v\xE4rmepumpen med {offset}",
  card_more: "\xD6kar v\xE4rmepumpen med {offset}",
  card_same: "V\xE4rmer som vanligt",
  card_same_detail:
    "V\xE4rmepumpen f\xE5r den verkliga utetemperaturen, {actual}.",
  card_paused: "Pausad",
  card_paused_detail:
    "V\xE4rmepumpen f\xE5r den verkliga utetemperaturen och g\xE5r p\xE5 sin egen v\xE4rmekurva.",
  card_waiting: "V\xE4ntar",
  card_setup: "Inte inst\xE4lld \xE4n",
  card_error: "Beh\xF6ver \xE5tg\xE4rdas",
  card_missing: "Kompromiss k\xF6rs inte",
  card_missing_detail:
    "Dess entiteter saknas eller \xE4r inte tillg\xE4ngliga. Kontrollera att integrationen k\xF6rs.",
  card_outdoor: "ute",
  card_sent: "simulerad",
  card_planning_only:
    "Ingen enhet vald, s\xE5 v\xE4rmepumpen f\xE5r inte planen.",
  card_now: "Nu",
  card_open: "\xD6ppna Kompromiss",
  card_chart_label:
    "Planerad v\xE4rmejustering de n\xE4rmaste {hours} timmarna",
  card_chart_label_prices:
    "Planerad v\xE4rmejustering och elpris de n\xE4rmaste {hours} timmarna",
  card_chart_past:
    "F\xF6re nu: justeringen som skickats de senaste {past} timmarna.",
  card_history_close:
    "De senaste {hours} timmarna l\xE5g innetemperaturen inom {error} fr\xE5n prognosen tre timmar tidigare.",
  group_weather: "V\xE4derprognos",
  group_weather_help:
    "Valfritt. Utan prognos antar planen att utetemperaturen ligger kvar.",
  weather_entity: "V\xE4der",
  weather_entity_help:
    "En v\xE4derentitet med timprognos, till exempel Met.no eller SMHI.",
  weather_updated: "Prognosen h\xE4mtades {time}.",
  weather_waiting: "H\xE4mtar prognosen.",
  weather_failed:
    "Ingen prognos, s\xE5 planen antar att utetemperaturen ligger kvar: {error}",
  error_no_hourly_forecast: "Den v\xE4derentiteten har ingen timprognos.",
  series_forecast: "Prognos ute",
  series_outdoors: "Ute",
  tooltip_forecast: "{time} prognos",
  panel_outdoor_sent: "Utomhusprognos och simulerad temperatur",
  panel_outdoor_and_sent: "Utetemperatur och simulerad temperatur",
  learning_probing:
    "L\xE4r sig: h\xF6jer och s\xE4nker v\xE4rmen lite f\xF6r att se hur huset svarar.",
  savings: "Komfort eller besparing",
  savings_help:
    "Mot besparing sv\xE4nger huset kring m\xE5let inom det till\xE5tna intervallet f\xF6r att v\xE4rma n\xE4r elen \xE4r billig, s\xE5 l\xE5ngt Kompromiss \xE4r s\xE4ker p\xE5 sin plan. Medeltemperaturen ligger kvar p\xE5 m\xE5let.",
  savings_low: "Komfort",
  savings_high: "Besparing",
  learning_gate: "V\xE4x in i styrningen",
  learning_gate_help:
    "B\xF6rja n\xE4ra v\xE4rmepumpens egen kurva och vidga utrymmet n\xE4r prognoserna visar sig st\xE4mma. Av ger full styrning direkt.",
  learned_model: "Inl\xE4rd v\xE4rmemodell",
  learned_times: "Tidskonstanter",
  learned_time_heating: "V\xE4rmesystem",
  learned_time_rooms: "Rum",
  learned_hours: "{hours} h",
  learned_addon: "Eltillsats",
  learned_addon_now: "Nu",
  learned_addon_stages: "{on} av {of} steg p\xE5",
  learned_addon_heat: "V\xE4rme",
  learned_addon_gain: "+{gain} \xB0C framledning per steg",
  learned_addon_hours: "L\xE4r sig: {have} av {need} h med den p\xE5",
  learned_addon_none: "Inget ut\xF6ver v\xE4rmekurvan",
  learned_addon_starts: "Startar \xF6ver",
  learned_addon_knee:
    "{supply} \xB0C framledning, sedan {watts} W mer per \xB0C",
  learned_addon_kept: "Kvar sedan tidigare, inte sedd p\xE5 sistone",
  learned_addon_power: "Effekt",
  learned_addon_source: "K\xE4nd fr\xE5n",
  learned_addon_source_entity: "Dess entiteter",
  learned_addon_source_power: "Steg i effekten",
  learned_addon_kw: "{kw} kW",
  learned_addon_heater: "{name}: {power}",
  learned_addon_unseen: "inte inl\xE4rd \xE4n",
  learned_compressor: "Kompressor",
  learned_compressor_now: "Nu",
  learned_compressor_heat: "V\xE4rme",
  learned_compressor_weight:
    "{value} % av v\xE4rmen upph\xF6r n\xE4r den st\xE5r",
  learned_compressor_hours: "L\xE4r sig: {have} av {need} h med den stoppad",
  learned_compressor_none: "V\xE4rmen f\xF6ljer den inte",
  learned_compressor_plan: "Plan",
  learned_compressor_share:
    "R\xE4knar med {value} % drift, som det senaste dygnet",
  learned_confidence: "F\xF6rtroende",
  learned_percent: "{value} %",
  learned_clear: "Gl\xF6m och b\xF6rja om",
  learned_failed: "Kunde inte nollst\xE4lla: {error}",
  savings_value: "{value} % mot besparing",
  learned_progress: "Kvar att l\xE4ra",
  learned_step_history: "Historik",
  learned_step_variation: "Varierad v\xE4rme",
  learned_step_fit: "Anpassad till huset",
  learned_step_forecasts: "Kontrollerade prognoser",
  learned_step_error: "Prognoserna tr\xE4ffar n\xE4ra nog",
  learned_history_left: "{have} av {need} h, ungef\xE4r {left} h kvar.",
  learned_variation_left:
    "Den simulerade temperaturen har varierat {have} av {need} \xB0C de senaste tv\xE5 dygnen.",
  learned_variation_probing:
    "H\xF6jer och s\xE4nker v\xE4rmen lite f\xF6r att komma dit.",
  learned_fit_next: "N\xE4sta anpassning {time}.",
  learned_fit_rejected:
    "Det typiska huset ger fortfarande b\xE4ttre prognoser. Nytt f\xF6rs\xF6k {time}.",
  learned_forecasts_left: "{have} av {need}, ungef\xE4r {left} h kvar.",
  learned_error_left:
    "I snitt {have} \xB0C fel sex timmar fram. {need} \xB0C ger fullt f\xF6rtroende.",
  learned_error_waiting: "Inte kontrollerat \xE4n.",
  learned_clear_title: "Gl\xF6mma det inl\xE4rda?",
  learned_clear_text:
    "Kompromiss sl\xE4pper den anpassade husmodellen och framledningskurvan och planerar utifr\xE5n ett typiskt hus. Historiken finns kvar, och n\xE4sta anpassning l\xE4r sig av den igen.",
  learned_clear_confirm: "Gl\xF6m",
  cancel: "Avbryt",
  hot_water_tank_sensor: "Givare i varmvattenberedaren",
  hot_water_tank_sensor_help:
    "Valfri. En temperaturgivare i varmvattenberedaren. N\xE4r den blir varmare vet Kompromiss att v\xE4rmepumpen g\xF6r varmvatten och inte v\xE4rmer huset, med eller utan framledningsgivare.",
  power_sensors: "V\xE4rmepumpens effekt",
  power_sensors_help:
    "Valfri. V\xE4rmepumpens eleffekt: en givare, eller en per fas som p\xE5 en Shelly 3EM, som l\xE4ggs ihop. Kompromiss l\xE4r sig hur mycket el v\xE4rmepumpen anv\xE4nder f\xF6r sin v\xE4rme i olika v\xE4der, planerar med det och visar besparingen i pengar.",
  power_add: "L\xE4gg till en effektgivare",
  error_not_a_power_sensor: "Den givaren rapporterar ingen effekt.",
  addon_heaters: "Eltillsats",
  addon_heaters_help:
    "Valfri. Brytare eller bin\xE4ra givare som \xE4r p\xE5 medan v\xE4rmepumpens eltillsats g\xE5r, en per steg. Kompromiss l\xE4r sig hur mycket v\xE4rme tillsatsen ger s\xE5 att den inte tas f\xF6r husets egen, och r\xE4knar inte med den i v\xE4rmepumpens el. N\xE4r de \xE4r valda avg\xF6r bara de n\xE4r tillsatsen g\xE5r, och effektgivaren visar hur mycket var och en drar.",
  addon_add: "L\xE4gg till en brytare f\xF6r eltillsatsen",
  addon_detection: "Hitta eltillsatsen i effekten",
  addon_detection_help:
    "Utan entitet f\xF6r eltillsatsen letar Kompromiss efter tillsatsens steg i v\xE4rmepumpens effekt och planerar efter vad de kostar. St\xE4ng av om en kompressor som \xE4ndrar varvtal tas f\xF6r en tillsats. Med en entitet vald r\xE4knas bara den.",
  error_not_an_on_off_entity:
    "Den entiteten \xE4r ingen brytare eller bin\xE4r givare.",
  compressor_sensor: "Kompressor",
  compressor_sensor_help:
    "Valfri. En bin\xE4r givare eller brytare som \xE4r p\xE5 medan kompressorn g\xE5r, eller en givare med dess varvtal i %, Hz eller rpm. Kompromiss l\xE4r sig hur mycket av v\xE4rmen som upph\xF6r n\xE4r kompressorn st\xE5r, och anv\xE4nder inte tiden den stod still f\xF6r att l\xE4ra sig v\xE4rmekurvan eller v\xE4rmepumpens el.",
  error_not_a_compressor_sensor:
    "Den entiteten visar inte om kompressorn g\xE5r eller hur fort.",
  state_on: "P\xE5",
  state_off: "Av",
  panel_power: "V\xE4rmepumpens effekt",
  series_power_measured: "Effekt, uppm\xE4tt",
  series_power_planned: "Effekt, planerad",
  series_expected: "F\xF6rv\xE4ntad",
  series_planned_energy: "Planerad, {energy} kWh",
  series_power_expected: "Effekt, f\xF6rv\xE4ntad",
  power_learning:
    "Planen visar effekt n\xE4r Kompromiss har l\xE4rt sig vad v\xE4rmepumpen drar",
  series_tank: "Varmvattenberedare",
  spend_paid: "Betalt {price}",
  spend_average: "Dygnsmedel {price}",
  spend_plot: "Energi anv\xE4nd vid varje pris",
  spend_tip_energy: "anv\xE4nt, {share} % av uppv\xE4rmningen",
  spend_tip_hours: "till det h\xE4r priset",
  spend_unit: "{currency}/kWh",
  plan_updated: "Planen uppdaterades senast {time} och tog {ms} ms.",
  plan_not_updated: "Ingen plan \xE4n.",
  plan_next: "N\xE4sta plan om {countdown}.",
  plan_next_due: "N\xE4sta plan n\xE4r som helst.",
  problem_output_unavailable_title: "Kompromiss n\xE5r inte v\xE4rmepumpen",
  problem_output_unavailable_text:
    "{entity} \xE4r inte tillg\xE4nglig, s\xE5 v\xE4rmepumpen f\xE5r inte planen. Kontrollera att enheten har str\xF6m och \xE4r ansluten till Home Assistant.",
  problem_output_failed_title:
    "Kompromiss kan inte st\xE4lla in v\xE4rmepumpens temperatur",
  problem_output_failed_text:
    "Kunde inte st\xE4lla in {entity}, s\xE5 v\xE4rmepumpen f\xE5r inte planen. Felet var: {error}",
  problem_output_stuck_title:
    "Enheten tar inte emot temperaturen som Kompromiss skickar",
  problem_output_stuck_text:
    "{entity} visar {value} men borde visa {expected}, s\xE5 v\xE4rmepumpen f\xE5r inte planen. Enheten kan ha h\xE4ngt sig. Starta om den och uppdatera dess firmware om det finns en nyare.",
  problem_relay_stuck_title: "Aktiv-brytaren f\xF6rblir av",
  problem_relay_stuck_text:
    "{entity} f\xF6rblir av fast Kompromiss sl\xE5r p\xE5 den, s\xE5 v\xE4rmepumpen l\xE4ser sin egen utegivare och f\xE5r inte planen. Enheten kan ha h\xE4ngt sig. Starta om den, sl\xE5 sedan p\xE5 brytaren i Home Assistant och kontrollera att den f\xF6rblir p\xE5.",
  problem_reported_differs_title: "V\xE4rmepumpen l\xE4ser fel utetemperatur",
  problem_reported_differs_text:
    "V\xE4rmepumpen l\xE4ser {value} ute men borde l\xE4sa {expected}, s\xE5 den f\xE5r inte planen. Kontrollera kopplingen mellan enheten och v\xE4rmepumpens ing\xE5ng f\xF6r utegivaren.",
  problem_not_following_title: "V\xE4rmepumpen f\xE5r inte planen",
  problem_not_following_text:
    "V\xE4rmepumpen v\xE4rmer f\xF6r den verkliga utetemperaturen och g\xE5r p\xE5 sin egen v\xE4rmekurva. Kontrollera att enheten sitter p\xE5 v\xE4rmepumpens ing\xE5ng f\xF6r utegivaren i st\xE4llet f\xF6r den riktiga givaren.",
  problem_heating_stopped_title:
    "V\xE4rmepumpen slutar v\xE4rma vid temperaturen som Kompromiss skickar",
  problem_heating_stopped_text:
    "V\xE4rmepumpen gav huset ingen v\xE4rme p\xE5 flera timmar, med b\xF6rjan n\xE4r Kompromiss sa till den att det var {value} ute. Den gick troligen \xF6ver i sommarl\xE4ge. S\xE4tt h\xF6gsta simulerade temperatur under Inst\xE4llningar n\xE5gra grader under v\xE4rmepumpens gr\xE4ns f\xF6r sommarl\xE4ge, eller n\xE5gra grader under {value} om du inte hittar den.",
  problem_sensor_missing_title: "En temperaturgivare saknas",
  problem_sensor_missing_text:
    "{entity} finns inte, s\xE5 Kompromiss kan inte planera och v\xE4rmepumpen g\xE5r p\xE5 sin egen v\xE4rmekurva. V\xE4lj en annan givare under Inst\xE4llningar.",
  problem_outdoor_sensor_silent_title: "En utegivare rapporterar inte",
  problem_outdoor_sensor_silent_text:
    "Ingen temperatur har kommit fr\xE5n {entity} p\xE5 ett tag. Planen f\xF6ljer de utegivare som rapporterar. Kontrollera givarens batteri och anslutning, eller ta bort den under Inst\xE4llningar.",
  problem_indoor_sensor_silent_title: "En innegivare rapporterar inte",
  problem_indoor_sensor_silent_text:
    "Ingen temperatur har kommit fr\xE5n {entity} p\xE5 ett tag. Planen f\xF6ljer de innegivare som rapporterar. Kontrollera givarens batteri och anslutning, eller ta bort den under Inst\xE4llningar.",
  problem_power_frozen_title: "V\xE4rmepumpens elm\xE4tare har fastnat",
  problem_power_frozen_text:
    "{entity} har visat {watts} W i mer \xE4n en timme medan v\xE4rmepumpen gick, s\xE5 m\xE4taren har slutat uppdatera. Tills den fungerar igen r\xE4knar Kompromiss inte med de timmarna i kostnaden f\xF6r v\xE4rmen eller i det den l\xE4r sig om elf\xF6rbrukningen. Kontrollera m\xE4taren och dess integration, eller starta om m\xE4taren.",
  problem_power_missing_title: "V\xE4rmepumpens elm\xE4tare ger inget v\xE4rde",
  problem_power_missing_text:
    "{entity} har inte gett n\xE5got v\xE4rde p\xE5 mer \xE4n en timme medan v\xE4rmepumpen gick. Tills den fungerar igen r\xE4knar Kompromiss inte med de timmarna i kostnaden f\xF6r v\xE4rmen eller i det den l\xE4r sig om elf\xF6rbrukningen. Kontrollera m\xE4taren och dess integration, eller starta om m\xE4taren.",
  problem_compressor_stuck_off_title:
    "V\xE4rmepumpens kompressorgivare har fastnat i l\xE4get av",
  problem_compressor_stuck_off_text:
    "Elm\xE4taren har visat att kompressorn g\xE5tt i sammanlagt mer \xE4n 2 timmar medan {entity} visat att den st\xE5tt still, s\xE5 givaren har troligen slutat uppdatera. Tills den fungerar igen tror Kompromiss att ingen v\xE4rme kom medan v\xE4rmepumpen v\xE4rmde. Kompromiss l\xE4mnar de timmarna utanf\xF6r n\xE4r den l\xE4r sig v\xE4rmekurvan och v\xE4rmepumpens el, och planerar f\xF6r lite kompressortid. Kontrollera givaren och dess integration, eller starta om integrationen.",
  problem_compressor_stuck_on_title:
    "V\xE4rmepumpens kompressorgivare har fastnat i l\xE4get p\xE5",
  problem_compressor_stuck_on_text:
    "Elm\xE4taren har visat att v\xE4rmepumpen st\xE5tt stilla i sammanlagt mer \xE4n 2 timmar medan {entity} visat att kompressorn g\xE5tt, s\xE5 givaren har troligen slutat uppdatera. Tills den fungerar igen r\xE4knar Kompromiss med v\xE4rme som aldrig kom och planerar f\xF6r mycket kompressortid. Kontrollera givaren och dess integration, eller starta om integrationen.",
  problem_sensor_stuck_title: "En givare p\xE5 v\xE4rmepumpen har fastnat",
  problem_sensor_stuck_text:
    "{entity} har visat samma temperatur i flera timmar, fast andra givare visar att den borde ha \xE4ndrats. Tills den fungerar igen l\xE4r sig Kompromiss av en felaktig temperatur. Kontrollera givaren och dess integration, eller ta bort den under Inst\xE4llningar.",
  problem_outdoor_sensor_frozen_title:
    "En utegivare st\xE5r still p\xE5 en temperatur",
  problem_outdoor_sensor_frozen_text:
    "{entity} har visat samma temperatur i flera timmar medan utetemperaturen har \xE4ndrats. Planen l\xE4mnar den utanf\xF6r s\xE5 l\xE4nge andra utegivare rapporterar. Starta om givaren eller ta bort den under Inst\xE4llningar.",
  problem_indoor_sensor_frozen_title:
    "En innegivare st\xE5r still p\xE5 en temperatur",
  problem_indoor_sensor_frozen_text:
    "{entity} har visat samma temperatur i ett dygn medan de andra rummen har \xE4ndrats. Planen l\xE4mnar den utanf\xF6r. Starta om givaren eller ta bort den under Inst\xE4llningar.",
  problem_prices_failed_title: "Kompromiss kan inte h\xE4mta elpriser",
  problem_prices_failed_text:
    "Kunde inte h\xE4mta elpriser. Kompromiss planerar med de priser den redan har och f\xF6rs\xF6ker igen var 5:e minut. N\xE4r de tar slut siktar planen bara p\xE5 komfort. Kontrollera prisk\xE4llan under Inst\xE4llningar. Felet var: {error}",
  problem_weather_failed_title: "V\xE4derprognosen saknas",
  problem_weather_failed_text:
    "Kunde inte h\xE4mta en prognos fr\xE5n {entity}, s\xE5 planen antar att utetemperaturen ligger kvar. Felet var: {error}",
  problem_weather_stale_title: "V\xE4derprognosen uppdateras inte l\xE4ngre",
  problem_weather_stale_text:
    "{entity} har gett samma prognos i mer \xE4n 24 timmar, s\xE5 planen f\xF6ljer en gammal prognos. Ladda om v\xE4derintegrationen eller v\xE4lj en annan v\xE4derentitet under Inst\xE4llningar.",
  problem_plan_failed_title: "Kompromiss kan inte g\xF6ra en plan",
  problem_plan_failed_text:
    "V\xE4rmepumpen g\xE5r p\xE5 sin egen v\xE4rmekurva tills en plan fungerar igen. Felet var: {error}",
  timing_kind_day: "Dag",
  timing_kind_week: "Vecka",
  timing_kind_month: "M\xE5nad",
  timing_period: "Period",
  timing_earlier: "Tidigare",
  timing_later: "Senare",
  timing_today: "I dag",
  timing_yesterday: "I g\xE5r",
  timing_week: "Vecka {week}",
  timing_less_day:
    "V\xE4rmen kostade {amount} mindre \xE4n om samma m\xE4ngd el hade anv\xE4nts j\xE4mnt \xF6ver dygnet.",
  timing_more_day:
    "V\xE4rmen kostade {amount} mer \xE4n om samma m\xE4ngd el hade anv\xE4nts j\xE4mnt \xF6ver dygnet.",
  timing_same_day:
    "V\xE4rmen kostade lika mycket som om elen hade anv\xE4nts j\xE4mnt \xF6ver dygnet.",
  timing_less:
    "V\xE4rmen kostade {amount} mindre \xE4n om samma m\xE4ngd el hade anv\xE4nts j\xE4mnt \xF6ver varje dygn.",
  timing_more:
    "V\xE4rmen kostade {amount} mer \xE4n om samma m\xE4ngd el hade anv\xE4nts j\xE4mnt \xF6ver varje dygn.",
  timing_same:
    "V\xE4rmen kostade lika mycket som om elen hade anv\xE4nts j\xE4mnt \xF6ver varje dygn.",
  timing_none: "V\xE4rmepumpen anv\xE4nde ingen el.",
  timing_day_partial:
    "Bara {hours} timmar av dygnet har b\xE5de en effektm\xE4tning och ett pris.",
  timing_days_partial: "M\xE4tt under {days} av {total} dagar.",
  timing_used: "Anv\xE4nd el",
  timing_cost: "Kostnad",
  timing_paid: "Betalt per kWh",
  timing_average: "Vid j\xE4mn f\xF6rbrukning, per kWh",
  timing_no_power:
    "V\xE4lj v\xE4rmepumpens effektsensorer i Inst\xE4llningar f\xF6r att se vad v\xE4rmen kostar.",
  timing_open_settings: "\xD6ppna inst\xE4llningar",
  timing_no_data:
    "Ingen kvart har b\xE5de en effektm\xE4tning och ett pris \xE4n. Den f\xF6rsta r\xE4knas n\xE4r den \xE4r slut.",
  timing_failed: "Kunde inte l\xE4sa kostnaden: {error}",
  timing_quarters_gone:
    "Kompromiss sparar kvartarna i 30 dagar. Bara dygnets summor finns kvar.",
  timing_price_lane: "Pris, {unit}",
  timing_energy_lane: "Anv\xE4nd el varje kvart",
  timing_day_plot: "Pris och anv\xE4nd el varje kvart",
  timing_ladder_plot:
    "Varje dygns priser och det betalda priset. V\xE4lj en dag f\xF6r att se dess kvartar.",
  timing_legend_range: "Billigaste till dyraste kvarten",
  timing_legend_average: "Dygnets medelpris",
  timing_legend_paid: "Betalt",
  timing_column: "betalt {paid}, dygnets medelpris {average}, {saved}",
  timing_column_empty: "inga m\xE4tningar",
  timing_stuck_unknown:
    "Vad v\xE4rmen kostade g\xE5r inte att veta, eftersom elm\xE4taren hade fastnat eller inte gav n\xE5got v\xE4rde.",
  timing_stuck:
    "Elm\xE4taren hade fastnat eller gav inget v\xE4rde i {hours} timmar medan v\xE4rmepumpen gick. De timmarna r\xE4knas inte med i kostnaden eller j\xE4mf\xF6relsen.",
  timing_column_stuck: "elm\xE4taren hade fastnat",
  timing_tip_stuck: "elm\xE4taren fastnade i {hours} h",
  timing_tip_price: "pris",
  timing_tip_used: "anv\xE4nt",
  timing_tip_unknown: "ok\xE4nt, elm\xE4taren hade fastnat",
  timing_tip_paid: "betalt",
  timing_tip_average: "dygnets medelpris",
  timing_tip_less: "mindre \xE4n till medelpriset",
  timing_tip_more: "mer \xE4n till medelpriset",
  timing_histogram: "Anv\xE4nd el vid varje pris",
  timing_histogram_partial:
    "G\xE4ller periodens sista {days} dagar. Kompromiss sparar kvartarna i 30 dagar.",
};

// custom_components/kompromiss/frontend/src/lib/i18n/translations.ts
function messagesFor(language) {
  return language?.split("-", 1)[0] === "sv" ? sv_default : en_default;
}
function translator(language) {
  const localized = messagesFor(language);
  return (key, values) =>
    (localized[key] ?? en_default[key]).replaceAll(
      /\{(\w+)\}/g,
      (match, name) =>
        values && name in values ? String(values[name]) : match,
    );
}

// custom_components/kompromiss/frontend/src/kompromiss-card.ts
var TAG = "kompromiss-card";
var DEFAULT_HOURS = 12;
var MAX_HOURS = 48;
var DEFAULT_HISTORY_HOURS = 3;
var MAX_HISTORY_HOURS = 12;
var KompromissCard = class extends HTMLElement {
  view;
  loading;
  current = null;
  options = {
    title: "Kompromiss",
    hours: DEFAULT_HOURS,
    historyHours: DEFAULT_HISTORY_HOURS,
  };
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
  }
  static getStubConfig() {
    return {};
  }
  setConfig(config) {
    const hours = config.hours ?? DEFAULT_HOURS;
    if (!Number.isSafeInteger(hours) || hours < 1 || hours > MAX_HOURS) {
      throw new Error(`hours must be a whole number from 1 to ${MAX_HOURS}`);
    }
    const historyHours = config.history_hours ?? DEFAULT_HISTORY_HOURS;
    if (
      !Number.isSafeInteger(historyHours) ||
      historyHours < 0 ||
      historyHours > MAX_HISTORY_HOURS
    ) {
      throw new Error(
        `history_hours must be a whole number from 0 to ${MAX_HISTORY_HOURS}`,
      );
    }
    this.options = {
      title: config.title ?? "Kompromiss",
      hours,
      historyHours,
      entryId: config.entry_id,
    };
    if (this.isConnected) {
      this.view?.render(this.options);
    }
  }
  set hass(value) {
    this.current = value;
    this.view?.update(value);
  }
  getCardSize() {
    return 6;
  }
  getGridOptions() {
    return { columns: 12, min_columns: 6 };
  }
  connectedCallback() {
    if (this.view) {
      this.view.render(this.options);
      return;
    }
    this.loading ??= this.load();
  }
  disconnectedCallback() {
    this.view?.destroy();
  }
  async load() {
    const { CardView } = await import("./card-view.js");
    this.view = new CardView(this.shadowRoot);
    this.view.update(this.current);
    if (this.isConnected) {
      this.view.render(this.options);
    }
  }
};
if (!customElements.get(TAG)) {
  customElements.define(TAG, KompromissCard);
  const t = translator(document.documentElement.lang);
  const cards = globalThis.customCards ?? [];
  cards.push({
    type: TAG,
    name: "Kompromiss",
    description: t("card_description"),
    preview: true,
    documentationURL: "https://github.com/etnoy/kompromiss#dashboard",
  });
  Object.assign(globalThis, { customCards: cards });
}
export { KompromissCard };
