// Generated from custom_components/kompromiss/frontend/src/kompromiss-card.ts by pnpm run build. Do not edit.
// custom_components/kompromiss/frontend/src/lib/i18n/en.json
var en_default = {
  title: "Kompromiss",
  back: "Back",
  view_forecast: "Forecast",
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
  setup_title: "Choose your temperature sensors",
  setup_outdoor_question: "Outdoor sensor",
  setup_outdoor_help:
    "In the shade, away from sunny walls. The heat pump's own sensor works if Home Assistant can read it.",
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
  setup_error_same_sensor:
    "The outdoor sensor cannot also be an indoor sensor.",
  setup_error_not_a_sensor: "That sensor no longer reports a temperature.",
  setup_error_sensor_required: "Choose at least one indoor sensor.",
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
  fact_heat: "Heat",
  fact_solved: "Planned at {time} in {ms} ms",
  fact_not_solved: "Not planned yet",
  fact_next: "Next plan in {countdown}",
  fact_next_due: "Next plan any moment",
  fact_heat_pump: "Heat pump",
  fact_output: "On the device",
  output_none: "None chosen",
  output_unavailable: "Unavailable",
  output_failed: "Not set",
  output_note_fallback:
    "No new plan, so the device has the real outdoor temperature, {value}.",
  output_note_unavailable: "{entity} is unavailable.",
  output_note_failed: "Could not set {entity}: {error}",
  fact_reported: "Heat pump reads",
  reported_note_differs:
    "The heat pump has read {value} instead of {expected} for over 10 minutes. Check the wiring to the heat pump.",
  fact_unexplained: "Unexplained warming",
  fact_unexplained_help:
    "Warming or cooling the model does not explain, such as sun, people or an open window.",
  supply_no_sensor: "No supply water sensor",
  supply_waiting: "Checking\u2026",
  supply_following: "Follows Kompromiss",
  supply_catching_up: "Catching up",
  supply_real_outdoor: "Not connected",
  supply_warmer: "Heats more than asked",
  supply_colder: "Heats less than asked",
  supply_note_catching_up: "{water} is {measured}, on its way to {expected}.",
  supply_note_real_outdoor:
    "{water} is {measured}. That fits the real outdoor temperature ({real}), not the one sent ({expected}).",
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
  panel_heat: "Heat",
  panel_price: "Electricity price",
  panel_price_unit: "Electricity price, {currency}/kWh",
  series_planned: "Planned",
  series_target: "Target",
  series_minimum: "Lowest allowed",
  series_maximum: "Highest allowed",
  series_sent: "Sent to heat pump",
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
  history_past: "Look back",
  history_off: "Off",
  history_hours: "{hours} h",
  history_lead: "Forecast made",
  history_lead_after: "earlier",
  history_lead_label: "When the forecast was made",
  history_failed: "Could not load the history: {error}",
  series_measured: "Measured",
  series_indoor_forecast: "Forecast from {lead} h earlier",
  series_miss: "Measured minus forecast",
  series_miss_area: "Difference",
  series_assumed: "Assumed by the plan",
  series_told: "Told the heat pump",
  series_told_paused: "Told the heat pump while paused",
  series_heat_estimated: "Estimated heat",
  accuracy:
    "Over the last {hours} hours, forecasts from {lead} h earlier missed by {error} on average.",
  accuracy_warmer: "The house ended up {bias} warmer.",
  accuracy_colder: "The house ended up {bias} colder.",
  accuracy_collecting:
    "Not enough history yet to check forecasts from {lead} h earlier.",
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
  error_lowest_above_highest: "Must be below the warmest temperature to send.",
  error_supply_limit_above_highest:
    "The heat curve needs warmer water than this even at the warmest temperature to send. Raise it or check the heat curve.",
  error_not_a_sensor: "That sensor does not report a temperature.",
  error_no_such_entity: "No such entity.",
  group_sensors: "Temperature sensors",
  group_output: "Heat pump input",
  group_output_help:
    "The device standing in for the heat pump's outdoor sensor, such as an Ohmigo Ohm on WiFi.",
  output_entity: "Device",
  output_entity_help:
    "Set after every plan. Without a plan, or when Home Assistant stops, it gets the real outdoor temperature. Leave empty to send nothing.",
  reported_temperature_sensor: "Heat pump's outdoor reading",
  reported_temperature_sensor_help:
    "Optional. Kompromiss warns if it differs from the sent temperature by more than 1 \xB0C for 10 minutes.",
  outdoor_temperature_sensor: "Outdoor sensor",
  outdoor_temperature_sensor_help: "In the shade, away from sunny walls.",
  indoor_temperature_sensor: "Indoor sensors",
  indoor_temperature_sensor_help:
    "The plan keeps their middle reading near the target. With three or more, one warm room cannot pull it up.",
  indoor_add: "Add an indoor sensor",
  indoor_remove: "Remove {name}",
  indoor_remove_short: "Remove",
  error_sensor_required:
    "Planning needs one sensor outside and at least one indoors.",
  error_same_sensor: "The outdoor sensor is in this list.",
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
    "Optional. The supply temperature the heat pump aims for, often called heating setpoint or calculated supply temperature. Tells a heat pump at its limit from one that ignores the sent temperature.",
  heat_curve: "Heat curve",
  heat_curve_axes: "Supply water against outdoor temperature, \xB0C.",
  heat_curve_range: "Shaded: the range Kompromiss can send.",
  heat_curve_supply_limit:
    "Dashed: the warmest supply water. Nothing colder than {coldest} \xB0C is sent unless the real outdoor temperature is colder.",
  heat_curve_measured:
    "Dot: the measured supply water, {supply} \xB0C, at {sent} \xB0C sent.",
  heat_curve_slope: "Heat curve slope",
  heat_curve_slope_help:
    "Degrees warmer water per degree colder outside, as a negative number.",
  heat_curve_intercept: "Heat curve at 0 \xB0C",
  maximum_supply_temperature: "Warmest supply water",
  maximum_supply_temperature_help:
    "The warmest the heat pump makes without its electric add-on heater. The plan never counts on heat beyond it.",
  lowest_simulated_temperature: "Coldest temperature to send",
  highest_simulated_temperature: "Warmest temperature to send",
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
  card_sent: "sent to the heat pump",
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
  panel_outdoor_sent: "Outdoor forecast and sent temperature",
  panel_outdoor_and_sent: "Outdoor and sent temperature",
  accuracy_no_change: "Assuming no change missed by {still}.",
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
  learned_model: "What Kompromiss has learned",
  learned_fitted: "Fitted to this house's history.",
  learned_prior: "Still a typical house. Not enough history to fit this one.",
  learned_gain:
    "Each degree warmer supply water holds the rooms {gain} \xB0C warmer.",
  learned_heating_radiators:
    "The history looks most like a house with radiators.",
  learned_heating_floor:
    "The history looks most like a house with floor heating.",
  learned_times:
    "Radiators or floor settle in about {fast} h, the rooms in about {slow} h.",
  learned_curve_measured:
    "Supply water \u2248 {intercept} {slope} \xD7 sent, from the supply sensor.",
  learned_curve_setpoint:
    "Supply water \u2248 {intercept} {slope} \xD7 sent, from the heat pump's setpoint.",
  learned_curve_return:
    "Return water \u2248 {intercept} {slope} \xD7 sent, from the return sensor.",
  learned_curve_settings:
    "Supply water \u2248 {intercept} {slope} \xD7 sent, from the heat curve settings.",
  learned_authority:
    "Confidence {confidence} %: up to {authority} \xB0C from the real outdoor temperature.",
  learned_authority_full:
    "Full confidence: any temperature in the allowed range.",
  learned_clear: "Forget and start over",
  learned_failed: "Could not clear: {error}",
  savings_value: "{value} % towards savings",
  fact_outdoor: "Outdoors",
  fact_learning: "Learning",
  fact_learning_help:
    "What Kompromiss still needs before it is fully confident in its plan. Details under the forecast.",
  learning_short_history: "{left} h of history left",
  learning_short_variation: "Varying the heat",
  learning_short_fit: "Fitting at {time}",
  learning_short_forecasts: "{left} h of checks left",
  learning_short_confidence: "Confidence {confidence} %",
  learned_progress: "Still to learn",
  learned_step_history: "History",
  learned_step_variation: "Varied heating",
  learned_step_fit: "Fitted to this house",
  learned_step_forecasts: "Forecasts checked",
  learned_step_error: "Forecasts close enough",
  learned_history_left: "{have} of {need} h, about {left} h left.",
  learned_variation_left:
    "The sent temperature varied {have} of {need} \xB0C over the last two days.",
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
  fact_power: "Heat pump uses",
  fact_tank: "Hot water tank",
  fact_tank_heating: "{temperature}, heating",
  fact_energy: "Planned electricity",
  fact_energy_help:
    "Electricity the heat pump is expected to use over the plan, from its power sensors.",
  panel_power: "Heat pump power",
  series_power_measured: "Power, measured",
  series_power_planned: "Power, planned",
  series_tank: "Hot water tank",
  learned_electricity_waiting:
    "Power measured for {count} of the 96 quarter hours needed to learn how much electricity the heat pump uses.",
  learned_electricity_scaled:
    "Electricity from the power sensors. Each degree warmer supply water takes about {supply} % more electricity per heat; {base} W runs whatever the heat.",
  learned_electricity_measured:
    "Electricity from the power sensors. Each degree warmer supply water takes about {supply} % more electricity per heat, each degree colder outdoors {outdoor} % more; {base} W runs whatever the heat.",
  spend_title: "The last 24 hours",
  spend_less:
    "Heating cost {share} less than at the average electricity price.",
  spend_more:
    "Heating cost {share} more than at the average electricity price.",
  spend_same: "Heating cost the same as at the average electricity price.",
  spend_detail:
    "The heat pump used {energy} for {cost}, {paid} on average. At the average price, {average}, it would have cost {flat}.",
  spend_partial:
    "Counts the {hours} hours that have both a power reading and a price.",
  spend_paid: "Paid {price}",
  spend_average: "Average {price}",
  spend_plot: "Energy used at each price",
  spend_unit: "{currency}/kWh",
};

// custom_components/kompromiss/frontend/src/lib/i18n/sv.json
var sv_default = {
  title: "Kompromiss",
  back: "Tillbaka",
  view_forecast: "Prognos",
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
  setup_title: "V\xE4lj dina temperaturgivare",
  setup_outdoor_question: "Utegivare",
  setup_outdoor_help:
    "I skugga, en bit fr\xE5n soliga v\xE4ggar. V\xE4rmepumpens egen givare fungerar om Home Assistant kan l\xE4sa den.",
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
  setup_error_same_sensor: "Utegivaren kan inte ocks\xE5 vara innegivare.",
  setup_error_not_a_sensor:
    "Den givaren rapporterar inte l\xE4ngre en temperatur.",
  setup_error_sensor_required: "V\xE4lj minst en innegivare.",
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
  fact_heat: "V\xE4rme",
  fact_solved: "Planerat {time} p\xE5 {ms} ms",
  fact_not_solved: "Inte planerat \xE4n",
  fact_next: "N\xE4sta plan om {countdown}",
  fact_next_due: "N\xE4sta plan n\xE4r som helst",
  fact_heat_pump: "V\xE4rmepump",
  fact_output: "P\xE5 enheten",
  output_none: "Ingen vald",
  output_unavailable: "Inte tillg\xE4nglig",
  output_failed: "Inte inst\xE4lld",
  output_note_fallback:
    "Ingen ny plan, s\xE5 enheten har den verkliga utetemperaturen, {value}.",
  output_note_unavailable: "{entity} \xE4r inte tillg\xE4nglig.",
  output_note_failed: "Kunde inte st\xE4lla in {entity}: {error}",
  fact_reported: "V\xE4rmepumpen l\xE4ser",
  reported_note_differs:
    "V\xE4rmepumpen har l\xE4st {value} i st\xE4llet f\xF6r {expected} i mer \xE4n 10 minuter. Kontrollera kablarna till v\xE4rmepumpen.",
  fact_unexplained: "Of\xF6rklarad uppv\xE4rmning",
  fact_unexplained_help:
    "Uppv\xE4rmning eller avsvalning som modellen inte f\xF6rklarar, till exempel sol, m\xE4nniskor eller ett \xF6ppet f\xF6nster.",
  supply_no_sensor: "Ingen framledningsgivare",
  supply_waiting: "Kontrollerar\u2026",
  supply_following: "F\xF6ljer Kompromiss",
  supply_catching_up: "Kommer ikapp",
  supply_real_outdoor: "Inte ansluten",
  supply_warmer: "V\xE4rmer mer \xE4n beg\xE4rt",
  supply_colder: "V\xE4rmer mindre \xE4n beg\xE4rt",
  supply_note_catching_up:
    "{water} \xE4r {measured}, p\xE5 v\xE4g mot {expected}.",
  supply_note_real_outdoor:
    "{water} \xE4r {measured}. Det passar den verkliga utetemperaturen ({real}), inte den skickade ({expected}).",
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
  panel_heat: "V\xE4rme",
  panel_price: "Elpris",
  panel_price_unit: "Elpris, {currency}/kWh",
  series_planned: "Planerad",
  series_target: "M\xE5l",
  series_minimum: "L\xE4gsta till\xE5tna",
  series_maximum: "H\xF6gsta till\xE5tna",
  series_sent: "Skickas till v\xE4rmepumpen",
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
  history_past: "Bak\xE5t",
  history_off: "Av",
  history_hours: "{hours} h",
  history_lead: "Prognos gjord",
  history_lead_after: "tidigare",
  history_lead_label: "N\xE4r prognosen gjordes",
  history_failed: "Kunde inte l\xE4sa in historiken: {error}",
  series_measured: "Uppm\xE4tt",
  series_indoor_forecast: "Prognos fr\xE5n {lead} h tidigare",
  series_miss: "Uppm\xE4tt minus prognos",
  series_miss_area: "Skillnad",
  series_assumed: "Planen r\xE4knar med",
  series_told: "Skickat till v\xE4rmepumpen",
  series_told_paused: "Skickat till v\xE4rmepumpen under paus",
  series_heat_estimated: "Uppskattad v\xE4rme",
  accuracy:
    "De senaste {hours} timmarna missade prognoserna fr\xE5n {lead} h tidigare med {error} i snitt.",
  accuracy_warmer: "Huset blev {bias} varmare.",
  accuracy_colder: "Huset blev {bias} kallare.",
  accuracy_collecting:
    "F\xF6r lite historik \xE4n f\xF6r att pr\xF6va prognoser fr\xE5n {lead} h tidigare.",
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
    "M\xE5ste vara l\xE4gre \xE4n den varmaste temperaturen att skicka.",
  error_supply_limit_above_highest:
    "V\xE4rmekurvan beh\xF6ver varmare vatten \xE4n s\xE5 h\xE4r \xE4ven vid den varmaste temperaturen att skicka. H\xF6j v\xE4rdet eller kontrollera v\xE4rmekurvan.",
  error_not_a_sensor: "Den givaren rapporterar ingen temperatur.",
  error_no_such_entity: "Ingen s\xE5dan entitet.",
  group_sensors: "Temperaturgivare",
  group_output: "V\xE4rmepumpens givaring\xE5ng",
  group_output_help:
    "Enheten som ers\xE4tter v\xE4rmepumpens utegivare, till exempel en Ohmigo Ohm on WiFi.",
  output_entity: "Enhet",
  output_entity_help:
    "St\xE4lls in efter varje plan. Utan plan, eller n\xE4r Home Assistant st\xE4ngs av, f\xE5r den den verkliga utetemperaturen. L\xE4mna tomt f\xF6r att inte skicka n\xE5got.",
  reported_temperature_sensor: "V\xE4rmepumpens utetemperatur",
  reported_temperature_sensor_help:
    "Valfri. Kompromiss varnar om den skiljer sig mer \xE4n 1 \xB0C fr\xE5n den skickade temperaturen i 10 minuter.",
  outdoor_temperature_sensor: "Utegivare",
  outdoor_temperature_sensor_help: "I skugga, en bit fr\xE5n soliga v\xE4ggar.",
  indoor_temperature_sensor: "Innegivare",
  indoor_temperature_sensor_help:
    "Planen h\xE5ller deras mittv\xE4rde n\xE4ra m\xE5let. Med tre eller fler kan inte ett varmt rum dra upp det.",
  indoor_add: "L\xE4gg till en innegivare",
  indoor_remove: "Ta bort {name}",
  indoor_remove_short: "Ta bort",
  error_sensor_required:
    "Planeringen beh\xF6ver en givare ute och minst en inne.",
  error_same_sensor: "Utegivaren finns i listan.",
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
    "Valfri. Framledningstemperaturen som v\xE4rmepumpen siktar p\xE5, ofta kallad b\xF6rv\xE4rde eller ber\xE4knad framledning. Skiljer en v\xE4rmepump som g\xE5r p\xE5 max fr\xE5n en som struntar i den skickade temperaturen.",
  heat_curve: "V\xE4rmekurva",
  heat_curve_axes: "Framledning mot utetemperatur, \xB0C.",
  heat_curve_range: "Skuggat: intervallet Kompromiss kan skicka.",
  heat_curve_supply_limit:
    "Streckat: den varmaste framledningen. Inget kallare \xE4n {coldest} \xB0C skickas, utom n\xE4r den verkliga utetemperaturen \xE4r kallare.",
  heat_curve_measured:
    "Punkt: den uppm\xE4tta framledningen, {supply} \xB0C, vid {sent} \xB0C skickat.",
  heat_curve_slope: "V\xE4rmekurvans lutning",
  heat_curve_slope_help:
    "Grader varmare vatten per grad kallare ute, som ett negativt tal.",
  heat_curve_intercept: "V\xE4rmekurvan vid 0 \xB0C",
  maximum_supply_temperature: "Varmaste framledning",
  maximum_supply_temperature_help:
    "Det varmaste v\xE4rmepumpen g\xF6r utan sin elpatron. Planen r\xE4knar aldrig med v\xE4rme ut\xF6ver det.",
  lowest_simulated_temperature: "Kallaste temperatur att skicka",
  highest_simulated_temperature: "Varmaste temperatur att skicka",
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
  card_sent: "till v\xE4rmepumpen",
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
  panel_outdoor_sent: "Utomhusprognos och skickad temperatur",
  panel_outdoor_and_sent: "Utetemperatur och skickad temperatur",
  accuracy_no_change: "Att anta att inget \xE4ndras missade med {still}.",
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
  learned_model: "Vad Kompromiss har l\xE4rt sig",
  learned_fitted: "Anpassad till husets historik.",
  learned_prior:
    "Fortfarande ett typiskt hus. F\xF6r lite historik f\xF6r att anpassa till det h\xE4r.",
  learned_gain:
    "Varje grad varmare framledning h\xE5ller rummen {gain} \xB0C varmare.",
  learned_heating_radiators: "Historiken liknar mest ett hus med element.",
  learned_heating_floor: "Historiken liknar mest ett hus med golvv\xE4rme.",
  learned_times:
    "Element eller golv st\xE4ller in sig p\xE5 ungef\xE4r {fast} h, rummen p\xE5 ungef\xE4r {slow} h.",
  learned_curve_measured:
    "Framledning \u2248 {intercept} {slope} \xD7 skickat, fr\xE5n framledningsgivaren.",
  learned_curve_setpoint:
    "Framledning \u2248 {intercept} {slope} \xD7 skickat, fr\xE5n v\xE4rmepumpens b\xF6rv\xE4rde.",
  learned_curve_return:
    "Retur \u2248 {intercept} {slope} \xD7 skickat, fr\xE5n returgivaren.",
  learned_curve_settings:
    "Framledning \u2248 {intercept} {slope} \xD7 skickat, fr\xE5n inst\xE4llningarna f\xF6r v\xE4rmekurvan.",
  learned_authority:
    "F\xF6rtroende {confidence} %: upp till {authority} \xB0C fr\xE5n den verkliga utetemperaturen.",
  learned_authority_full:
    "Fullt f\xF6rtroende: vilken temperatur som helst inom det till\xE5tna.",
  learned_clear: "Gl\xF6m och b\xF6rja om",
  learned_failed: "Kunde inte nollst\xE4lla: {error}",
  savings_value: "{value} % mot besparing",
  fact_outdoor: "Ute",
  fact_learning: "Inl\xE4rning",
  fact_learning_help:
    "Vad Kompromiss beh\xF6ver innan den \xE4r helt s\xE4ker p\xE5 sin plan. Detaljer under prognosen.",
  learning_short_history: "{left} h historik kvar",
  learning_short_variation: "Varierar v\xE4rmen",
  learning_short_fit: "Anpassar {time}",
  learning_short_forecasts: "{left} h kontroller kvar",
  learning_short_confidence: "F\xF6rtroende {confidence} %",
  learned_progress: "Kvar att l\xE4ra",
  learned_step_history: "Historik",
  learned_step_variation: "Varierad v\xE4rme",
  learned_step_fit: "Anpassad till huset",
  learned_step_forecasts: "Kontrollerade prognoser",
  learned_step_error: "Prognoserna tr\xE4ffar n\xE4ra nog",
  learned_history_left: "{have} av {need} h, ungef\xE4r {left} h kvar.",
  learned_variation_left:
    "Den skickade temperaturen har varierat {have} av {need} \xB0C de senaste tv\xE5 dygnen.",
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
  fact_power: "V\xE4rmepumpen drar",
  fact_tank: "Varmvattenberedare",
  fact_tank_heating: "{temperature}, v\xE4rms",
  fact_energy: "Planerad el",
  fact_energy_help:
    "El som v\xE4rmepumpen v\xE4ntas anv\xE4nda under planen, enligt effektgivarna.",
  panel_power: "V\xE4rmepumpens effekt",
  series_power_measured: "Effekt, uppm\xE4tt",
  series_power_planned: "Effekt, planerad",
  series_tank: "Varmvattenberedare",
  learned_electricity_waiting:
    "Effekten \xE4r uppm\xE4tt under {count} av de 96 kvartar som beh\xF6vs f\xF6r att l\xE4ra sig hur mycket el v\xE4rmepumpen anv\xE4nder.",
  learned_electricity_scaled:
    "Elen kommer fr\xE5n effektgivarna. Varje grad varmare framledning kr\xE4ver ungef\xE4r {supply} % mer el per v\xE4rme; {base} W g\xE5r oavsett v\xE4rme.",
  learned_electricity_measured:
    "Elen kommer fr\xE5n effektgivarna. Varje grad varmare framledning kr\xE4ver ungef\xE4r {supply} % mer el per v\xE4rme, varje grad kallare ute {outdoor} % mer; {base} W g\xE5r oavsett v\xE4rme.",
  spend_title: "De senaste 24 timmarna",
  spend_less: "V\xE4rmen kostade {share} mindre \xE4n till elens medelpris.",
  spend_more: "V\xE4rmen kostade {share} mer \xE4n till elens medelpris.",
  spend_same: "V\xE4rmen kostade lika mycket som till elens medelpris.",
  spend_detail:
    "V\xE4rmepumpen anv\xE4nde {energy} f\xF6r {cost}, i snitt {paid}. Till medelpriset, {average}, hade det kostat {flat}.",
  spend_partial:
    "R\xE4knar de {hours} timmar som har b\xE5de en effektm\xE4tning och ett pris.",
  spend_paid: "Betalt {price}",
  spend_average: "Medel {price}",
  spend_plot: "Energi anv\xE4nd vid varje pris",
  spend_unit: "{currency}/kWh",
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
