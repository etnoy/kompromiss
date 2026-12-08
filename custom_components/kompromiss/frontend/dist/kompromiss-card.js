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
  panel_updated:
    "Kompromiss has been updated. Reload the page to use the new version.",
  panel_reload: "Reload page",
  no_entries:
    "Kompromiss is not set up yet. Add it under Settings, Devices & services.",
  hero_colder:
    "Telling the heat pump it is {sent} outside. It is really {actual}, so it heats more.",
  hero_warmer:
    "Telling the heat pump it is {sent} outside. It is really {actual}, so it holds back.",
  hero_paused:
    "Paused. The heat pump gets the real outdoor temperature, {actual}, and runs on its own heat curve. Turn on Kompromiss Enabled to send the plan again.",
  hero_same:
    "Passing the real outdoor temperature, {actual}, to the heat pump.",
  hero_indoor: "Indoors it is {indoor}. The target is {target}.",
  vote_title: "Indoor sensors",
  vote_middle: "Kompromiss plans from the middle reading, {value}.",
  vote_many:
    "A room with a fire going counts no more than one that is a little warm.",
  vote_minimum: "Lowest allowed",
  vote_maximum: "Highest allowed",
  vote_below: "Below the lowest allowed",
  vote_cold_rooms:
    "Below the lowest allowed for over 30 minutes: {rooms}. Kompromiss stops holding back heat until every room is above {recovered}.",
  vote_two:
    "With two sensors, the middle reading is their average. Add a third so one warm room cannot pull it up.",
  vote_missing: "No reading",
  setup_title: "Choose your temperature sensors",
  setup_intro:
    "Kompromiss plans from one sensor outside and one or more indoors. Each sensor shows its current value to help you find the right one.",
  setup_outdoor_question: "Which sensor measures the temperature outside?",
  setup_outdoor_help:
    "Pick one in the shade, away from walls that warm up in the sun. Your heat pump's own outdoor sensor is a good choice if Home Assistant can read it.",
  setup_indoor_question: "Which sensors measure the temperature indoors?",
  setup_indoor_help:
    "Tick sensors in rooms you use. Kompromiss keeps the middle reading near your target, so with three or more sensors, a room warmed by the sun or a fireplace does not turn down the heat for the whole house.",
  setup_search: "Search by name, room or ID",
  setup_no_match: "No sensor matches the search.",
  setup_no_sensors:
    "Home Assistant has no sensors that report a temperature. Add one, then come back here.",
  setup_load_failed: "Could not load the sensors: {error}",
  setup_start: "Start planning",
  setup_change: "Change",
  setup_error_same_sensor:
    "The outdoor sensor cannot also count as an indoor sensor.",
  setup_error_not_a_sensor:
    "That sensor no longer reports a temperature. Choose another one.",
  setup_error_sensor_required: "Choose at least one indoor sensor.",
  checklist_title: "Waiting for the first plan",
  checklist_intro:
    "Kompromiss makes a plan as soon as everything below is ready.",
  step_outdoor_sensor: "Outdoor temperature",
  step_indoor_sensor: "Indoor temperature",
  step_prices: "Electricity prices from {source}",
  step_plan: "First plan",
  phase_done: "Done",
  phase_current: "In progress",
  phase_failed: "Failed",
  phase_pending: "Not started",
  sensor_loading: "Waiting for the sensor to load.",
  sensor_unavailable: "The sensor is unavailable.",
  sensor_unknown: "The sensor has no reading yet.",
  sensor_not_numeric:
    'The sensor reports "{state}", which is not a temperature.',
  sensor_missing: "Home Assistant has no entity with this ID.",
  prices_waiting: "Fetching prices.",
  prices_failed: "Could not fetch prices: {error}",
  prices_empty: "{source} has no price for now.",
  prices_done: "{hours} hours ahead",
  retry_on_change:
    "Kompromiss tries again the next time a temperature changes.",
  plan_waiting: "Calculating the plan.",
  plan_failed: "The planner stopped with an error: {error}",
  plan_failed_hint:
    "Check the settings, or the Home Assistant log for details.",
  simulation_note:
    "Kompromiss is experimental. If you let it control your heat pump, you do so at your own risk. Check the indoor temperature now and then, especially when it is cold outside.",
  fact_heat: "Heat",
  fact_change: "Heating adjustment",
  fact_solved: "Planned at {time} in {ms} ms",
  fact_not_solved: "Not planned yet",
  fact_next: "Next plan in {countdown}",
  fact_next_due: "Next plan any moment",
  fact_next_help: "Or sooner, when the outdoor or indoor temperature changes.",
  fact_heat_pump: "Heat pump",
  fact_output: "On the device",
  output_none: "None chosen",
  output_unavailable: "Unavailable",
  output_failed: "Not set",
  output_note_fallback:
    "There is no new plan, so the device has the real outdoor temperature, {value}. The heat pump runs on its own heat curve until Kompromiss plans again.",
  output_note_unavailable:
    "{entity} is unavailable. Kompromiss sets it again when it comes back.",
  output_note_failed: "Kompromiss could not set {entity}: {error}",
  fact_reported: "Heat pump reads",
  reported_note_differs:
    "The heat pump reads {value}, but it should read {expected}. They have been apart for over 10 minutes. Check the wiring between the device and the heat pump.",
  fact_unexplained: "Unexplained warming",
  fact_unexplained_help:
    "How fast the house warms or cools from things the model does not see, such as sun, people, cooking or an open window. Estimated from the indoor temperature and included in the plan.",
  supply_no_sensor: "No supply water sensor",
  supply_waiting: "Checking\u2026",
  supply_following: "Follows Kompromiss",
  supply_catching_up: "Catching up",
  supply_real_outdoor: "Not connected",
  supply_warmer: "Heats more than asked",
  supply_colder: "Heats less than asked",
  supply_note_catching_up:
    "The supply water is {measured} and moving towards the {expected} the heat curve gives for the temperature Kompromiss sends. The water takes a while to warm or cool. While it stays within a few degrees, Kompromiss learns from the heat the supply water shows; further off it does not.",
  supply_note_real_outdoor:
    "The supply water is {measured}. The heat curve gives {real} for the real outdoor temperature and {expected} for the temperature Kompromiss sends, so the heat pump is not using Kompromiss's temperature yet.",
  supply_note_warmer:
    "The supply water is {measured}, warmer than the {expected} the heat curve gives. The heat pump may be making hot water, or its heat curve differs from the one in Settings. While it stays within a few degrees, Kompromiss learns from the heat the supply water shows; further off it does not.",
  supply_note_colder:
    "The supply water is {measured}, colder than the {expected} the heat curve gives. The heat pump may be defrosting, at its limit or in summer mode. While it stays within a few degrees, Kompromiss learns from the heat the supply water shows; further off it does not.",
  prices_missing_plan:
    "Electricity prices are missing, so the plan aims for comfort alone until they are back.",
  chart_label: "Plan for the next {hours} hours",
  chart_hint: "Hover or use the arrow keys to read values.",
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
  series_heat_pump_setpoint: "Heat pump setpoint",
  chart_label_history:
    "The last {past} hours and the plan for the next {hours}",
  history_past: "Look back",
  history_off: "Off",
  history_hours: "{hours} h",
  history_lead: "Forecast made",
  history_lead_after: "earlier",
  history_lead_label: "When the forecast was made",
  history_failed: "Kompromiss could not load its history: {error}",
  series_measured: "Measured",
  series_indoor_forecast: "Forecast from {lead} h earlier",
  series_miss: "Measured minus forecast",
  series_miss_area: "Difference",
  series_assumed: "Assumed by the plan",
  series_told: "Told the heat pump",
  series_told_paused: "Told the heat pump while paused",
  series_heat_estimated: "Estimated heat",
  accuracy:
    "Over the last {hours} hours, the forecasts made {lead} h earlier were off by {error} on average.",
  accuracy_warmer: "The house ended up {bias} warmer than they said.",
  accuracy_colder: "The house ended up {bias} colder than they said.",
  accuracy_collecting:
    "There is not enough history yet. A forecast made {lead} h earlier can only be checked once those {lead} hours have passed.",
  accuracy_help:
    "Each forecast assumes the plan is carried out and the weather does what the plan expected. The longer ago it was made, the more a change in the weather or in the plan adds to its error.",
  now: "Now",
  price_off:
    "Price planning is off. Turn it on in Settings to heat when electricity is cheap.",
  price_missing: "No prices yet. Kompromiss fetches prices once an hour.",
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
  error_minimum_above_target:
    "The lowest allowed temperature must be at or below the target.",
  error_maximum_below_target:
    "The highest allowed temperature must be at or above the target.",
  error_lowest_above_highest:
    "The coldest temperature to send must be below the warmest.",
  error_supply_limit_above_highest:
    "The heat curve asks for warmer water than this even at the warmest temperature to send. Raise it or check the heat curve.",
  error_not_a_sensor:
    "That sensor does not report a temperature. Choose another one.",
  error_no_such_entity: "Home Assistant has no entity with that ID.",
  group_sensors: "Temperature sensors",
  group_sensors_help: "The readings Kompromiss plans from.",
  group_output: "Heat pump input",
  group_output_help:
    "The device that stands in for the heat pump's outdoor sensor, such as an Ohmigo Ohm on WiFi.",
  output_entity: "Device",
  output_entity_help:
    "The device's temperature entity. Kompromiss sets it after every plan. When there is no plan, or Home Assistant shuts down, it sets the real outdoor temperature so the heat pump runs on its own heat curve. Leave empty to send nothing.",
  reported_temperature_sensor: "Heat pump's outdoor reading",
  reported_temperature_sensor_help:
    "Optional. The outdoor temperature as the heat pump reports it. Kompromiss warns you if it stays more than 1 \xB0C from the temperature sent for 10 minutes.",
  outdoor_temperature_sensor: "Outdoor sensor",
  outdoor_temperature_sensor_help:
    "Pick one in the shade, away from walls that warm up in the sun. The heat pump's own outdoor sensor works well if Home Assistant can read it.",
  indoor_temperature_sensor: "Indoor sensors",
  indoor_temperature_sensor_help:
    "Kompromiss keeps the middle reading near the target. With three or more sensors, one room warmed by the sun or a fireplace cannot pull it up.",
  indoor_add: "Add an indoor sensor",
  indoor_remove: "Remove {name}",
  indoor_remove_short: "Remove",
  error_sensor_required:
    "Choose a sensor. Planning needs one outside and at least one indoors.",
  error_same_sensor:
    "The outdoor sensor is in this list. Remove it or choose another outdoor sensor.",
  group_comfort: "Comfort",
  group_comfort_help:
    "How warm the house should be, and how much comfort may give way to a lower bill.",
  group_price: "Electricity price",
  group_price_help:
    "Uses prices from the official Nord Pool or Tibber integration, or from a price sensor.",
  group_heat_pump: "Heat pump",
  group_heat_pump_help: "Copy these from your heat pump's own settings.",
  group_building: "House model",
  group_building_help:
    "Kompromiss learns how the house warms and cools from its history. Only the kind of heating needs saying.",
  group_optimizer: "Planner",
  group_optimizer_help:
    "How far ahead to plan, and how much to trust what was learned.",
  target_temperature: "Target",
  target_temperature_help:
    "Where the indoor temperature settles when nothing else matters. Small deviations are left alone.",
  minimum_indoor_temperature: "Lowest allowed",
  minimum_indoor_temperature_help:
    "Kompromiss tries to keep every room with an indoor sensor at or above this. When heat is expensive, the plan may let the house cool to it, but no further. If a room stays below it for 30 minutes, Kompromiss stops holding back heat until the room is warm again.",
  maximum_indoor_temperature: "Highest allowed",
  maximum_indoor_temperature_help:
    "The plan can warm the house to this temperature when heat is cheap. Above it, the plan holds back hard.",
  electricity_price_enabled: "Plan around electricity prices",
  electricity_price_enabled_help:
    "Heat more when electricity is cheap and less when it is expensive.",
  electricity_price_source: "Price source",
  price_provider_nordpool: "Nord Pool",
  price_provider_tibber: "Tibber",
  price_provider_sensor: "Price sensors",
  price_source: "Prices in {currency} per kWh.",
  price_source_choose: "Choose a price source",
  price_source_missing:
    "Set up the official Nord Pool or Tibber integration, or a price sensor such as Nordpool from HACS or Energi Data Service, to plan around prices.",
  sensor_none: "None",
  supply_temperature_sensor: "Supply water sensor",
  supply_temperature_sensor_help:
    "Optional. A sensor on the water going out to the radiators or floor. Kompromiss compares it with the heat curve to check that the heat pump follows what it is sent.",
  heating_setpoint_sensor: "Heat pump's heating setpoint",
  heating_setpoint_sensor_help:
    "Optional. The supply temperature the heat pump says it aims for, often called heating setpoint or calculated supply temperature. Kompromiss then judges the supply water against it instead of the heat curve here, tells a heat pump at its limit from one that does not get the temperature sent, and the diagnostics fit the heat curve to it.",
  heat_curve: "Heat curve",
  heat_curve_axes:
    "Water temperature against outdoor temperature, both in \xB0C.",
  heat_curve_range: "The shaded band is the range Kompromiss can send.",
  heat_curve_supply_limit:
    "The dashed line is the warmest supply water. Kompromiss sends nothing colder than where the curve crosses it, {coldest} \xB0C, unless it is colder outside.",
  heat_curve_measured:
    "The dot is the measured supply water, {supply} \xB0C, at the {sent} \xB0C Kompromiss sends.",
  heat_curve_slope: "Heat curve slope",
  heat_curve_slope_help:
    "How much warmer the water gets per degree colder outside. Enter it as a negative number. Used to check the heat pump against the supply water sensor, to find where the water reaches its warmest, and by price planning to count warm supply water as dearer heat.",
  heat_curve_intercept: "Heat curve at 0 \xB0C",
  heat_curve_intercept_help:
    "The water temperature the heat curve asks for when it is 0 \xB0C outside.",
  maximum_supply_temperature: "Warmest supply water",
  maximum_supply_temperature_help:
    "The warmest water the heat pump makes without its electric add-on heater. Kompromiss sends nothing colder than where the heat curve reaches it, unless it is colder outside: then it may send the real temperature, so it never gives less heat than the heat pump would on its own.",
  lowest_simulated_temperature: "Coldest temperature to send",
  lowest_simulated_temperature_help:
    "The temperature sent to the heat pump never goes below this.",
  highest_simulated_temperature: "Warmest temperature to send",
  highest_simulated_temperature_help:
    "Keep this below the heat pump's summer mode limit so the circulation pump keeps running.",
  floor_heating: "Floor heating",
  floor_heating_help:
    "The heat pump warms a floor that warms the rooms over hours. Kompromiss starts from a slower house until it has learned the real one.",
  prediction_horizon: "Steps to plan ahead",
  prediction_horizon_help:
    "64 steps of 15 minutes plan 16 hours ahead. More steps take longer to solve.",
  time_step: "Step length",
  time_step_help: "Length of each step in the plan.",
  outdoor_ramp_limit: "Largest change per step",
  outdoor_ramp_limit_help:
    "How far the temperature sent to the heat pump may move from one step to the next.",
  card_description:
    "What Kompromiss tells the heat pump, and its plan for the next hours.",
  card_less: "Holding back heating by {offset}",
  card_more: "Boosting heating by {offset}",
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
    "Its entities are missing or unavailable. Check that the integration is added and has started.",
  card_outdoor: "outdoors",
  card_sent: "sent to the heat pump",
  card_planning_only:
    "No device is chosen, so the heat pump does not get this plan.",
  card_now: "Now",
  card_open: "Open Kompromiss",
  card_chart_label: "Planned heating adjustment for the next {hours} hours",
  card_chart_label_prices:
    "Planned heating adjustment and electricity price for the next {hours} hours",
  card_chart_past:
    "Before now: the adjustment sent to the heat pump over the last {past} hours.",
  card_history_close:
    "Over the last {hours} hours, indoors stayed within {error} of the forecast made three hours earlier.",
  group_weather: "Weather forecast",
  group_weather_help:
    "Optional. With a forecast the plan heats ahead of a cold night and holds back before a mild day. Without one it assumes the outdoor temperature stays where it is.",
  weather_entity: "Weather",
  weather_entity_help:
    "A weather entity with an hourly forecast, such as Met.no or SMHI. The plan starts from your outdoor sensor and moves to the forecast over the next few hours. Leave empty to plan without a forecast.",
  weather_updated: "The plan follows the forecast fetched at {time}.",
  weather_waiting: "Fetching the forecast. The next plan will use it.",
  weather_failed:
    "Could not get a forecast, so the plan assumes the outdoor temperature stays as it is: {error}",
  error_no_hourly_forecast:
    "That weather entity has no hourly forecast. Choose another one.",
  series_forecast: "Forecast outdoors",
  panel_outdoor_sent: "Outdoor forecast and sent temperature",
  forecast_falling: "The forecast drops to {forecast} around {time}.",
  forecast_rising: "The forecast rises to {forecast} around {time}.",
  forecast_steady:
    "The forecast stays near {forecast} for the next {hours} hours.",
  panel_outdoor_and_sent: "Outdoor and sent temperature",
  accuracy_no_change:
    "Assuming the temperature would stay put was off by {still}.",
  fact_savings: "Expected saving",
  fact_savings_help:
    "How much less the plan's electricity costs than the plan that only keeps the target, over the same hours.",
  learning_probing:
    "Learning: the plan nudges the heating up and down a little to see how the house answers.",
  savings: "Comfort or savings",
  savings_help:
    "At comfort, the plan holds the target and ignores the price. Toward savings it lets the house drift within the allowed range to heat when electricity is cheap.",
  savings_low: "Comfort",
  savings_high: "Savings",
  learning_gate: "Grow into control",
  learning_gate_help:
    "Start close to the heat pump's own curve and give the plan more room as its forecasts prove right. Turn off to give the plan full control at once.",
  learned_model: "What Kompromiss has learned",
  learned_fitted: "Fitted to this house's history.",
  learned_prior:
    "Still a typical house; not enough history to fit this one yet.",
  learned_gain:
    "Each degree warmer supply water holds the rooms {gain} \xB0C warmer.",
  learned_times:
    "The radiators or floor settle in about {fast} h and the rooms in about {slow} h.",
  learned_curve_measured:
    "Supply water \u2248 {intercept} {slope} \xD7 sent temperature, from the supply sensor.",
  learned_curve_setpoint:
    "Supply water \u2248 {intercept} {slope} \xD7 sent temperature, from the heat pump's setpoint.",
  learned_curve_settings:
    "Supply water \u2248 {intercept} {slope} \xD7 sent temperature, from the heat curve settings.",
  learned_waiting:
    "{hours} hours of history so far. The first fit needs a day or more with the heating changing.",
  learned_authority:
    "Trust {trust} %: the plan may send up to {authority} \xB0C from the real outdoor temperature.",
  learned_authority_full:
    "Full trust: the plan may send any temperature in the allowed range.",
  learned_skill:
    "Six hours ahead its forecasts are off by {error} \xB0C, against {still} \xB0C for assuming no change.",
  learned_clear: "Forget and start over",
  learned_failed: "Could not clear: {error}",
  savings_value: "{value} % towards savings",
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
    "Kompromiss har uppdaterats. Ladda om sidan f\xF6r att anv\xE4nda den nya versionen.",
  panel_reload: "Ladda om sidan",
  no_entries:
    "Kompromiss \xE4r inte konfigurerat \xE4n. L\xE4gg till det under Inst\xE4llningar, Enheter och tj\xE4nster.",
  hero_colder:
    "V\xE4rmepumpen f\xE5r h\xF6ra att det \xE4r {sent} ute. Egentligen \xE4r det {actual}, s\xE5 den v\xE4rmer mer.",
  hero_warmer:
    "V\xE4rmepumpen f\xE5r h\xF6ra att det \xE4r {sent} ute. Egentligen \xE4r det {actual}, s\xE5 den h\xE5ller igen.",
  hero_paused:
    "Pausad. V\xE4rmepumpen f\xE5r den verkliga utetemperaturen, {actual}, och g\xE5r p\xE5 sin egen v\xE4rmekurva. Sl\xE5 p\xE5 Kompromiss Aktiverad f\xF6r att skicka planen igen.",
  hero_same: "V\xE4rmepumpen f\xE5r den verkliga utetemperaturen, {actual}.",
  hero_indoor: "Inne \xE4r det {indoor}. M\xE5let \xE4r {target}.",
  vote_title: "Innegivare",
  vote_middle: "Kompromiss planerar efter mittv\xE4rdet, {value}.",
  vote_many:
    "Ett rum med en brasa r\xE4knas inte mer \xE4n ett som \xE4r lite varmt.",
  vote_minimum: "L\xE4gsta till\xE5tna",
  vote_maximum: "H\xF6gsta till\xE5tna",
  vote_below: "Under l\xE4gsta till\xE5tna",
  vote_cold_rooms:
    "Under l\xE4gsta till\xE5tna i mer \xE4n 30 minuter: {rooms}. Kompromiss slutar h\xE5lla igen v\xE4rmen tills alla rum \xE4r \xF6ver {recovered}.",
  vote_two:
    "Med tv\xE5 givare blir mittv\xE4rdet deras medelv\xE4rde. L\xE4gg till en tredje s\xE5 kan inte ett varmt rum dra upp det.",
  vote_missing: "Inget v\xE4rde",
  setup_title: "V\xE4lj dina temperaturgivare",
  setup_intro:
    "Kompromiss planerar utifr\xE5n en givare ute och en eller flera inne. Varje givare visar sitt aktuella v\xE4rde s\xE5 att du hittar r\xE4tt.",
  setup_outdoor_question: "Vilken givare m\xE4ter temperaturen ute?",
  setup_outdoor_help:
    "V\xE4lj en som sitter i skugga, en bit fr\xE5n v\xE4ggar som v\xE4rms av solen. V\xE4rmepumpens egen utegivare \xE4r ett bra val om Home Assistant kan l\xE4sa den.",
  setup_indoor_question: "Vilka givare m\xE4ter temperaturen inne?",
  setup_indoor_help:
    "Kryssa i givare i rum som ni anv\xE4nder. Kompromiss h\xE5ller mittv\xE4rdet n\xE4ra din m\xE5ltemperatur, s\xE5 med tre eller fler givare s\xE4nker inte ett rum som v\xE4rms av solen eller en brasa v\xE4rmen i hela huset.",
  setup_search: "S\xF6k p\xE5 namn, rum eller ID",
  setup_no_match: "Ingen givare matchar s\xF6kningen.",
  setup_no_sensors:
    "Home Assistant har inga givare som rapporterar en temperatur. L\xE4gg till en och kom sedan tillbaka hit.",
  setup_load_failed: "Kunde inte l\xE4sa in givarna: {error}",
  setup_start: "B\xF6rja planera",
  setup_change: "\xC4ndra",
  setup_error_same_sensor:
    "Utegivaren kan inte ocks\xE5 r\xE4knas som innegivare.",
  setup_error_not_a_sensor:
    "Den givaren rapporterar inte l\xE4ngre en temperatur. V\xE4lj en annan.",
  setup_error_sensor_required: "V\xE4lj minst en innegivare.",
  checklist_title: "V\xE4ntar p\xE5 den f\xF6rsta planen",
  checklist_intro:
    "Kompromiss g\xF6r en plan s\xE5 snart allt nedan \xE4r klart.",
  step_outdoor_sensor: "Utetemperatur",
  step_indoor_sensor: "Innetemperatur",
  step_prices: "Elpriser fr\xE5n {source}",
  step_plan: "F\xF6rsta planen",
  phase_done: "Klart",
  phase_current: "P\xE5g\xE5r",
  phase_failed: "Misslyckades",
  phase_pending: "Inte p\xE5b\xF6rjat",
  sensor_loading: "V\xE4ntar p\xE5 att givaren ska laddas.",
  sensor_unavailable: "Givaren \xE4r inte tillg\xE4nglig.",
  sensor_unknown: "Givaren har inget v\xE4rde \xE4n.",
  sensor_not_numeric:
    'Givaren rapporterar "{state}", vilket inte \xE4r en temperatur.',
  sensor_missing: "Home Assistant har ingen entitet med detta ID.",
  prices_waiting: "H\xE4mtar priser.",
  prices_failed: "Kunde inte h\xE4mta priser: {error}",
  prices_empty: "{source} har inget pris f\xF6r nu.",
  prices_done: "{hours} timmar fram\xE5t",
  retry_on_change:
    "Kompromiss f\xF6rs\xF6ker igen n\xE4sta g\xE5ng en temperatur \xE4ndras.",
  plan_waiting: "R\xE4knar fram planen.",
  plan_failed: "Planeraren stoppade med ett fel: {error}",
  plan_failed_hint:
    "Kontrollera inst\xE4llningarna, eller l\xE4s Home Assistants logg f\xF6r detaljer.",
  simulation_note:
    "Kompromiss \xE4r experimentell. Om du l\xE5ter den styra din v\xE4rmepump g\xF6r du det p\xE5 egen risk. H\xE5ll koll p\xE5 innetemperaturen, s\xE4rskilt n\xE4r det \xE4r kallt ute.",
  fact_heat: "V\xE4rme",
  fact_change: "V\xE4rmejustering",
  fact_solved: "Planerat {time} p\xE5 {ms} ms",
  fact_not_solved: "Inte planerat \xE4n",
  fact_next: "N\xE4sta plan om {countdown}",
  fact_next_due: "N\xE4sta plan n\xE4r som helst",
  fact_next_help: "Eller tidigare, om ute- eller innetemperaturen \xE4ndras.",
  fact_heat_pump: "V\xE4rmepump",
  fact_output: "P\xE5 enheten",
  output_none: "Ingen vald",
  output_unavailable: "Inte tillg\xE4nglig",
  output_failed: "Inte inst\xE4lld",
  output_note_fallback:
    "Det finns ingen ny plan, s\xE5 enheten har den verkliga utetemperaturen, {value}. V\xE4rmepumpen g\xE5r p\xE5 sin egen v\xE4rmekurva tills Kompromiss planerar igen.",
  output_note_unavailable:
    "{entity} \xE4r inte tillg\xE4nglig. Kompromiss st\xE4ller in den igen n\xE4r den \xE4r tillbaka.",
  output_note_failed: "Kompromiss kunde inte st\xE4lla in {entity}: {error}",
  fact_reported: "V\xE4rmepumpen l\xE4ser",
  reported_note_differs:
    "V\xE4rmepumpen l\xE4ser {value}, men borde l\xE4sa {expected}. De har skilt sig i mer \xE4n 10 minuter. Kontrollera kablarna mellan enheten och v\xE4rmepumpen.",
  fact_unexplained: "Of\xF6rklarad uppv\xE4rmning",
  fact_unexplained_help:
    "Hur fort huset v\xE4rms eller svalnar av s\xE5dant modellen inte ser, till exempel sol, m\xE4nniskor, matlagning eller ett \xF6ppet f\xF6nster. Uppskattas fr\xE5n innetemperaturen och ing\xE5r i planen.",
  supply_no_sensor: "Ingen framledningsgivare",
  supply_waiting: "Kontrollerar\u2026",
  supply_following: "F\xF6ljer Kompromiss",
  supply_catching_up: "Kommer ikapp",
  supply_real_outdoor: "Inte ansluten",
  supply_warmer: "V\xE4rmer mer \xE4n beg\xE4rt",
  supply_colder: "V\xE4rmer mindre \xE4n beg\xE4rt",
  supply_note_catching_up:
    "Framledningen \xE4r {measured} och n\xE4rmar sig de {expected} som v\xE4rmekurvan ger f\xF6r temperaturen Kompromiss skickar. Vattnet tar en stund att v\xE4rmas eller svalna. S\xE5 l\xE4nge den ligger inom n\xE5gra grader l\xE4r sig Kompromiss av v\xE4rmen som framledningen visar, l\xE4ngre ifr\xE5n inte.",
  supply_note_real_outdoor:
    "Framledningen \xE4r {measured}. V\xE4rmekurvan ger {real} f\xF6r den verkliga utetemperaturen och {expected} f\xF6r temperaturen Kompromiss skickar, s\xE5 v\xE4rmepumpen anv\xE4nder inte Kompromiss temperatur \xE4n.",
  supply_note_warmer:
    "Framledningen \xE4r {measured}, varmare \xE4n de {expected} som v\xE4rmekurvan ger. V\xE4rmepumpen kanske g\xF6r varmvatten, eller s\xE5 skiljer sig dess v\xE4rmekurva fr\xE5n den i Inst\xE4llningar. S\xE5 l\xE4nge den ligger inom n\xE5gra grader l\xE4r sig Kompromiss av v\xE4rmen som framledningen visar, l\xE4ngre ifr\xE5n inte.",
  supply_note_colder:
    "Framledningen \xE4r {measured}, kallare \xE4n de {expected} som v\xE4rmekurvan ger. V\xE4rmepumpen kanske avfrostar, g\xE5r p\xE5 max eller st\xE5r i sommarl\xE4ge. S\xE5 l\xE4nge den ligger inom n\xE5gra grader l\xE4r sig Kompromiss av v\xE4rmen som framledningen visar, l\xE4ngre ifr\xE5n inte.",
  prices_missing_plan:
    "Elpriserna saknas, s\xE5 planen siktar bara p\xE5 komfort tills de finns igen.",
  chart_label: "Plan f\xF6r de kommande {hours} timmarna",
  chart_hint:
    "H\xE5ll muspekaren \xF6ver eller anv\xE4nd piltangenterna f\xF6r att l\xE4sa v\xE4rden.",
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
  series_heat_pump_setpoint: "V\xE4rmepumpens b\xF6rv\xE4rde",
  chart_label_history:
    "De senaste {past} timmarna och planen f\xF6r de kommande {hours}",
  history_past: "Bak\xE5t",
  history_off: "Av",
  history_hours: "{hours} h",
  history_lead: "Prognos gjord",
  history_lead_after: "tidigare",
  history_lead_label: "N\xE4r prognosen gjordes",
  history_failed: "Kompromiss kunde inte l\xE4sa in sin historik: {error}",
  series_measured: "Uppm\xE4tt",
  series_indoor_forecast: "Prognos fr\xE5n {lead} h tidigare",
  series_miss: "Uppm\xE4tt minus prognos",
  series_miss_area: "Skillnad",
  series_assumed: "Planen r\xE4knar med",
  series_told: "Skickat till v\xE4rmepumpen",
  series_told_paused: "Skickat till v\xE4rmepumpen under paus",
  series_heat_estimated: "Uppskattad v\xE4rme",
  accuracy:
    "De senaste {hours} timmarna l\xE5g prognoserna fr\xE5n {lead} h tidigare i snitt {error} fel.",
  accuracy_warmer: "Huset blev {bias} varmare \xE4n de sa.",
  accuracy_colder: "Huset blev {bias} kallare \xE4n de sa.",
  accuracy_collecting:
    "Det finns inte tillr\xE4ckligt med historik \xE4n. En prognos som gjordes {lead} h tidigare g\xE5r att pr\xF6va f\xF6rst n\xE4r de {lead} timmarna har g\xE5tt.",
  accuracy_help:
    "Varje prognos r\xE4knar med att planen f\xF6ljs och att v\xE4dret blir som planen r\xE4knade med. Ju l\xE4ngre sedan den gjordes, desto mer bidrar \xE4ndrat v\xE4der eller en \xE4ndrad plan till felet.",
  now: "Nu",
  price_off:
    "Planering efter elpris \xE4r avst\xE4ngd. Sl\xE5 p\xE5 den under Inst\xE4llningar f\xF6r att v\xE4rma n\xE4r elen \xE4r billig.",
  price_missing:
    "Inga priser \xE4n. Kompromiss h\xE4mtar priser en g\xE5ng i timmen.",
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
  error_minimum_above_target:
    "L\xE4gsta till\xE5tna temperatur f\xE5r inte vara h\xF6gre \xE4n m\xE5let.",
  error_maximum_below_target:
    "H\xF6gsta till\xE5tna temperatur f\xE5r inte vara l\xE4gre \xE4n m\xE5let.",
  error_lowest_above_highest:
    "Kallaste temperaturen att skicka m\xE5ste vara l\xE4gre \xE4n den varmaste.",
  error_supply_limit_above_highest:
    "V\xE4rmekurvan vill ha varmare vatten \xE4n s\xE5 h\xE4r \xE4ven vid den varmaste temperaturen att skicka. H\xF6j v\xE4rdet eller kontrollera v\xE4rmekurvan.",
  error_not_a_sensor:
    "Den givaren rapporterar ingen temperatur. V\xE4lj en annan.",
  error_no_such_entity: "Home Assistant har ingen entitet med det id:t.",
  group_sensors: "Temperaturgivare",
  group_sensors_help: "M\xE4tv\xE4rdena Kompromiss planerar utifr\xE5n.",
  group_output: "V\xE4rmepumpens givaring\xE5ng",
  group_output_help:
    "Enheten som ers\xE4tter v\xE4rmepumpens utegivare, till exempel en Ohmigo Ohm on WiFi.",
  output_entity: "Enhet",
  output_entity_help:
    "Enhetens temperaturentitet. Kompromiss st\xE4ller in den efter varje plan. N\xE4r det inte finns n\xE5gon plan, eller n\xE4r Home Assistant st\xE4ngs av, st\xE4ller den in den verkliga utetemperaturen s\xE5 att v\xE4rmepumpen g\xE5r p\xE5 sin egen v\xE4rmekurva. L\xE4mna tomt f\xF6r att inte skicka n\xE5got.",
  reported_temperature_sensor: "V\xE4rmepumpens utetemperatur",
  reported_temperature_sensor_help:
    "Valfri. Utetemperaturen s\xE5 som v\xE4rmepumpen sj\xE4lv rapporterar den. Kompromiss varnar om den skiljer sig mer \xE4n 1 \xB0C fr\xE5n den skickade temperaturen i 10 minuter.",
  outdoor_temperature_sensor: "Utegivare",
  outdoor_temperature_sensor_help:
    "V\xE4lj en i skugga, en bit fr\xE5n v\xE4ggar som v\xE4rms av solen. V\xE4rmepumpens egen utegivare fungerar bra om Home Assistant kan l\xE4sa den.",
  indoor_temperature_sensor: "Innegivare",
  indoor_temperature_sensor_help:
    "Kompromiss h\xE5ller mittv\xE4rdet n\xE4ra m\xE5let. Med tre eller fler givare kan inte ett enda rum som v\xE4rms av solen eller en brasa dra upp det.",
  indoor_add: "L\xE4gg till en innegivare",
  indoor_remove: "Ta bort {name}",
  indoor_remove_short: "Ta bort",
  error_sensor_required:
    "V\xE4lj en givare. Planeringen beh\xF6ver en ute och minst en inne.",
  error_same_sensor:
    "Utegivaren finns i listan. Ta bort den eller v\xE4lj en annan utegivare.",
  group_comfort: "Komfort",
  group_comfort_help:
    "Hur varmt huset ska vara och hur mycket komforten f\xE5r ge efter f\xF6r en l\xE4gre elr\xE4kning.",
  group_price: "Elpris",
  group_price_help:
    "Anv\xE4nder priser fr\xE5n den officiella Nord Pool- eller Tibber-integrationen, eller fr\xE5n en prissensor.",
  group_heat_pump: "V\xE4rmepump",
  group_heat_pump_help:
    "H\xE4mta v\xE4rdena fr\xE5n v\xE4rmepumpens egna inst\xE4llningar.",
  group_building: "Husmodell",
  group_building_help:
    "Kompromiss l\xE4r sig hur huset v\xE4rms och svalnar fr\xE5n historiken. Bara typen av v\xE4rme beh\xF6ver anges.",
  group_optimizer: "Planerare",
  group_optimizer_help:
    "Hur l\xE5ngt fram planen str\xE4cker sig och hur mycket den litar p\xE5 det inl\xE4rda.",
  target_temperature: "M\xE5l",
  target_temperature_help:
    "Hit drar sig innetemperaturen n\xE4r inget annat spelar roll. Sm\xE5 avvikelser f\xE5r vara.",
  minimum_indoor_temperature: "L\xE4gsta till\xE5tna",
  minimum_indoor_temperature_help:
    "Kompromiss f\xF6rs\xF6ker h\xE5lla varje rum med en innegivare p\xE5 minst den h\xE4r temperaturen. N\xE4r v\xE4rmen \xE4r dyr f\xE5r planen l\xE5ta huset svalna hit, men inte mer. Ligger ett rum under den i 30 minuter slutar Kompromiss h\xE5lla igen v\xE4rmen tills rummet \xE4r varmt igen.",
  maximum_indoor_temperature: "H\xF6gsta till\xE5tna",
  maximum_indoor_temperature_help:
    "Planen kan v\xE4rma huset till den h\xE4r temperaturen n\xE4r v\xE4rmen \xE4r billig. \xD6ver den h\xE5ller planen igen ordentligt.",
  electricity_price_enabled: "Planera efter elpris",
  electricity_price_enabled_help:
    "V\xE4rm mer n\xE4r elen \xE4r billig och mindre n\xE4r den \xE4r dyr.",
  electricity_price_source: "Prisk\xE4lla",
  price_provider_nordpool: "Nord Pool",
  price_provider_tibber: "Tibber",
  price_provider_sensor: "Prissensorer",
  price_source: "Priser i {currency} per kWh.",
  price_source_choose: "V\xE4lj en prisk\xE4lla",
  price_source_missing:
    "L\xE4gg till den officiella Nord Pool- eller Tibber-integrationen, eller en prissensor som Nordpool fr\xE5n HACS eller Energi Data Service, f\xF6r att planera efter elpris.",
  sensor_none: "Ingen",
  supply_temperature_sensor: "Framledningsgivare",
  supply_temperature_sensor_help:
    "Valfri. En givare p\xE5 vattnet som g\xE5r ut till radiatorerna eller golvet. Kompromiss j\xE4mf\xF6r den med v\xE4rmekurvan f\xF6r att se att v\xE4rmepumpen f\xF6ljer det den f\xE5r.",
  heating_setpoint_sensor: "V\xE4rmepumpens b\xF6rv\xE4rde f\xF6r v\xE4rme",
  heating_setpoint_sensor_help:
    "Valfri. Framledningstemperaturen som v\xE4rmepumpen s\xE4ger att den siktar p\xE5, ofta kallad b\xF6rv\xE4rde eller ber\xE4knad framledning. Kompromiss j\xE4mf\xF6r d\xE5 framledningen med den i st\xE4llet f\xF6r med v\xE4rmekurvan h\xE4r, skiljer en v\xE4rmepump som g\xE5r p\xE5 max fr\xE5n en som inte f\xE5r den skickade temperaturen, och diagnostiken anpassar v\xE4rmekurvan efter den.",
  heat_curve: "V\xE4rmekurva",
  heat_curve_axes: "Vattentemperatur mot utetemperatur, b\xE5da i \xB0C.",
  heat_curve_range:
    "Det skuggade bandet \xE4r intervallet Kompromiss kan skicka.",
  heat_curve_supply_limit:
    "Den streckade linjen \xE4r den varmaste framledningen. Kompromiss skickar inget kallare \xE4n d\xE4r kurvan korsar den, {coldest} \xB0C, utom n\xE4r det \xE4r kallare ute.",
  heat_curve_measured:
    "Punkten \xE4r den uppm\xE4tta framledningen, {supply} \xB0C, vid de {sent} \xB0C som Kompromiss skickar.",
  heat_curve_slope: "V\xE4rmekurvans lutning",
  heat_curve_slope_help:
    "Hur mycket varmare vattnet blir per grad kallare ute. Ange som ett negativt tal. Anv\xE4nds f\xF6r att kontrollera v\xE4rmepumpen mot framledningsgivaren, f\xF6r att hitta var vattnet n\xE5r sin h\xF6gsta temperatur och av prisplaneringen f\xF6r att r\xE4kna v\xE4rme med varmt framledningsvatten som dyrare.",
  heat_curve_intercept: "V\xE4rmekurvan vid 0 \xB0C",
  heat_curve_intercept_help:
    "Vattentemperaturen som v\xE4rmekurvan ger n\xE4r det \xE4r 0 \xB0C ute.",
  maximum_supply_temperature: "Varmaste framledning",
  maximum_supply_temperature_help:
    "Det varmaste vatten v\xE4rmepumpen g\xF6r utan sin elpatron. Kompromiss skickar inget kallare \xE4n d\xE4r v\xE4rmekurvan n\xE5r den, utom n\xE4r det \xE4r kallare ute: d\xE5 kan den skicka den riktiga temperaturen, s\xE5 att den aldrig ger mindre v\xE4rme \xE4n v\xE4rmepumpen skulle ge sj\xE4lv.",
  lowest_simulated_temperature: "Kallaste temperatur att skicka",
  lowest_simulated_temperature_help:
    "Temperaturen som skickas till v\xE4rmepumpen blir aldrig l\xE4gre \xE4n s\xE5 h\xE4r.",
  highest_simulated_temperature: "Varmaste temperatur att skicka",
  highest_simulated_temperature_help:
    "H\xE5ll den under v\xE4rmepumpens gr\xE4ns f\xF6r sommarl\xE4ge s\xE5 att cirkulationspumpen forts\xE4tter g\xE5.",
  floor_heating: "Golvv\xE4rme",
  floor_heating_help:
    "V\xE4rmepumpen v\xE4rmer ett golv som v\xE4rmer rummen under flera timmar. Kompromiss utg\xE5r fr\xE5n ett tr\xF6gare hus tills den har l\xE4rt sig det riktiga.",
  prediction_horizon: "Steg att planera fram\xE5t",
  prediction_horizon_help:
    "64 steg p\xE5 15 minuter planerar 16 timmar fram\xE5t. Fler steg tar l\xE4ngre tid att l\xF6sa.",
  time_step: "Stegl\xE4ngd",
  time_step_help: "L\xE4ngden p\xE5 varje steg i planen.",
  outdoor_ramp_limit: "St\xF6rsta \xE4ndring per steg",
  outdoor_ramp_limit_help:
    "Hur mycket temperaturen som skickas till v\xE4rmepumpen f\xE5r \xE4ndras fr\xE5n ett steg till n\xE4sta.",
  card_description:
    "Vad Kompromiss s\xE4ger till v\xE4rmepumpen, och planen f\xF6r de n\xE4rmaste timmarna.",
  card_less: "H\xE5ller igen v\xE4rmen med {offset}",
  card_more: "\xD6kar v\xE4rmen med {offset}",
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
    "Dess entiteter saknas eller \xE4r inte tillg\xE4ngliga. Kontrollera att integrationen \xE4r tillagd och har startat.",
  card_outdoor: "ute",
  card_sent: "till v\xE4rmepumpen",
  card_planning_only:
    "Ingen enhet \xE4r vald, s\xE5 v\xE4rmepumpen f\xE5r inte planen.",
  card_now: "Nu",
  card_open: "\xD6ppna Kompromiss",
  card_chart_label:
    "Planerad v\xE4rmejustering de n\xE4rmaste {hours} timmarna",
  card_chart_label_prices:
    "Planerad v\xE4rmejustering och elpris de n\xE4rmaste {hours} timmarna",
  card_chart_past:
    "F\xF6re nu: justeringen som skickats till v\xE4rmepumpen de senaste {past} timmarna.",
  card_history_close:
    "De senaste {hours} timmarna l\xE5g innetemperaturen inom {error} fr\xE5n prognosen som gjordes tre timmar tidigare.",
  group_weather: "V\xE4derprognos",
  group_weather_help:
    "Valfritt. Med en prognos v\xE4rmer planen i f\xF6rv\xE4g inf\xF6r en kall natt och h\xE5ller igen inf\xF6r en mild dag. Utan prognos antar den att utetemperaturen ligger kvar d\xE4r den \xE4r.",
  weather_entity: "V\xE4der",
  weather_entity_help:
    "En v\xE4derentitet med timprognos, till exempel Met.no eller SMHI. Planen utg\xE5r fr\xE5n din utegivare och g\xE5r \xF6ver till prognosen under de n\xE4rmaste timmarna. L\xE4mna tomt f\xF6r att planera utan prognos.",
  weather_updated: "Planen f\xF6ljer prognosen som h\xE4mtades {time}.",
  weather_waiting: "H\xE4mtar prognosen. N\xE4sta plan anv\xE4nder den.",
  weather_failed:
    "Kunde inte h\xE4mta n\xE5gon prognos, s\xE5 planen antar att utetemperaturen ligger kvar: {error}",
  error_no_hourly_forecast:
    "Den v\xE4derentiteten har ingen timprognos. V\xE4lj en annan.",
  series_forecast: "Prognos ute",
  panel_outdoor_sent: "Utomhusprognos och skickad temperatur",
  forecast_falling: "Prognosen sjunker till {forecast} kring {time}.",
  forecast_rising: "Prognosen stiger till {forecast} kring {time}.",
  forecast_steady:
    "Prognosen ligger kring {forecast} de n\xE4rmaste {hours} timmarna.",
  panel_outdoor_and_sent: "Utetemperatur och skickad temperatur",
  accuracy_no_change: "Att anta att temperaturen l\xE5g kvar gav {still} fel.",
  fact_savings: "F\xF6rv\xE4ntad besparing",
  fact_savings_help:
    "Hur mycket mindre elen i planen kostar \xE4n i en plan som bara h\xE5ller m\xE5let, under samma timmar.",
  learning_probing:
    "L\xE4r sig: planen h\xF6jer och s\xE4nker v\xE4rmen lite f\xF6r att se hur huset svarar.",
  savings: "Komfort eller besparing",
  savings_help:
    "Vid komfort h\xE5ller planen m\xE5let och bryr sig inte om priset. Mot besparing l\xE5ter den huset glida inom det till\xE5tna intervallet f\xF6r att v\xE4rma n\xE4r elen \xE4r billig.",
  savings_low: "Komfort",
  savings_high: "Besparing",
  learning_gate: "V\xE4x in i styrningen",
  learning_gate_help:
    "B\xF6rja n\xE4ra v\xE4rmepumpens egen kurva och ge planen mer utrymme n\xE4r dess prognoser visar sig st\xE4mma. St\xE4ng av f\xF6r att ge planen full styrning direkt.",
  learned_model: "Vad Kompromiss har l\xE4rt sig",
  learned_fitted: "Anpassad till husets historik.",
  learned_prior:
    "Fortfarande ett typiskt hus; f\xF6r lite historik f\xF6r att anpassa till det h\xE4r \xE4n.",
  learned_gain:
    "Varje grad varmare framledning h\xE5ller rummen {gain} \xB0C varmare.",
  learned_times:
    "Elementen eller golvet st\xE4ller in sig p\xE5 ungef\xE4r {fast} h och rummen p\xE5 ungef\xE4r {slow} h.",
  learned_curve_measured:
    "Framledning \u2248 {intercept} {slope} \xD7 skickad temperatur, fr\xE5n framledningsgivaren.",
  learned_curve_setpoint:
    "Framledning \u2248 {intercept} {slope} \xD7 skickad temperatur, fr\xE5n v\xE4rmepumpens b\xF6rv\xE4rde.",
  learned_curve_settings:
    "Framledning \u2248 {intercept} {slope} \xD7 skickad temperatur, fr\xE5n inst\xE4llningarna f\xF6r v\xE4rmekurvan.",
  learned_waiting:
    "{hours} timmars historik hittills. F\xF6rsta anpassningen beh\xF6ver ett dygn eller mer d\xE4r v\xE4rmen \xE4ndras.",
  learned_authority:
    "F\xF6rtroende {trust} %: planen f\xE5r skicka upp till {authority} \xB0C fr\xE5n den verkliga utetemperaturen.",
  learned_authority_full:
    "Fullt f\xF6rtroende: planen f\xE5r skicka vilken temperatur som helst inom det till\xE5tna.",
  learned_skill:
    "Sex timmar fram sl\xE5r prognoserna fel med {error} \xB0C, mot {still} \xB0C om man antar att inget \xE4ndras.",
  learned_clear: "Gl\xF6m och b\xF6rja om",
  learned_failed: "Kunde inte nollst\xE4lla: {error}",
  savings_value: "{value} % mot besparing",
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
