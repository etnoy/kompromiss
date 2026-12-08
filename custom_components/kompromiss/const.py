DOMAIN = "kompromiss"

ACTUAL_OUTDOOR_TEMPERATURE_SENSOR = "actual_outdoor_temperature_sensor"
SIMULATED_OUTDOOR_TEMPERATURE_SENSOR = "simulated_outdoor_temperature_sensor"
TEMPERATURE_OFFSET_SENSOR = "temperature_offset_sensor"
INDOOR_TEMPERATURE_SENSOR = "indoor_temperature_sensor"

TARGET_TEMPERATURE = "target_temperature"
DEFAULT_TARGET_TEMPERATURE = 21.0
MINIMUM_INDOOR_TEMPERATURE = "minimum_indoor_temperature"
DEFAULT_MINIMUM_INDOOR_TEMPERATURE = 19.5
MAXIMUM_INDOOR_TEMPERATURE = "maximum_indoor_temperature"
DEFAULT_MAXIMUM_INDOOR_TEMPERATURE = 22.0

# Radiators or floor heating: which prior the house model starts from (see
# regulator/house.py). Everything else about the house is learned.
FLOOR_HEATING = "floor_heating"
DEFAULT_FLOOR_HEATING = False

ELECTRICITY_PRICE_ENABLED = "electricity_price_enabled"
DEFAULT_ELECTRICITY_PRICE_ENABLED = False
# Where prices come from: "nordpool:<area>", "tibber" or a price sensor's
# entity ID. Empty until the user chooses; Kompromiss never picks one itself.
ELECTRICITY_PRICE_SOURCE = "electricity_price_source"
DEFAULT_ELECTRICITY_PRICE_SOURCE = ""
# Before options version 5 only Nord Pool was supported, and this held its
# area, with empty meaning the first. The migration turns it into a source.
ELECTRICITY_PRICE_AREA = "electricity_price_area"

# How many hours of future electricity price data we require to enable price control
ELECTRICITY_PRICE_MINIMUM_HOURS_AVAILABLE = 8

ELECTRICITY_PRICE_UPDATE_INTERVAL = 60 * 60  # 1 hour in seconds
ELECTRICITY_PRICE_TIME_STEP = 900  # 15 minutes in seconds

# Optional sensor on the supply water, used to check that the heat pump
# follows the temperature Kompromiss sends
SUPPLY_TEMPERATURE_SENSOR = "supply_temperature_sensor"
DEFAULT_SUPPLY_TEMPERATURE_SENSOR = ""
# Optional sensor with the supply temperature the heat pump reports it aims
# for, its own heat curve's value. The supply water is judged against it.
HEATING_SETPOINT_SENSOR = "heating_setpoint_sensor"
DEFAULT_HEATING_SETPOINT_SENSOR = ""
# Number entity that feeds the heat pump's outdoor sensor input, such as an
# Ohmigo Ohm on WiFi. Empty leaves sending the temperature to the user.
OUTPUT_ENTITY = "output_entity"
DEFAULT_OUTPUT_ENTITY = ""

# A sensor with the outdoor temperature the heat pump says it reads, to check
# that what was sent arrived. Optional.
REPORTED_TEMPERATURE_SENSOR = "reported_temperature_sensor"
DEFAULT_REPORTED_TEMPERATURE_SENSOR = ""
# The heat pump's heat curve: supply water temperature = intercept + slope *
# outdoor temperature. The supply check uses it, with the maximum supply
# temperature it sets the coldest temperature the plan sends, and with prices
# the plan uses it to count how much electricity each kWh of heat takes. With a
# supply or setpoint sensor the plan learns the curve the heat pump really
# follows, and these only stand in until it has.
HEAT_CURVE_SLOPE = "heat_curve_slope"
DEFAULT_HEAT_CURVE_SLOPE = -0.7
HEAT_CURVE_INTERCEPT = "heat_curve_intercept"
DEFAULT_HEAT_CURVE_INTERCEPT = 35.0
# The warmest supply water the heat pump's compressor makes. Above it the
# electric add-on heater takes over or the heat is never delivered, so the plan
# sends nothing colder than where the heat curve reaches it, unless it is
# really colder outside: then it may send the real temperature, and never gives
# less heat than the heat pump would on its own. 55 °C is about where common
# air-to-water compressors stop; with the default curve it moves the coldest
# temperature sent in milder weather from -29 to about -28.6 °C.
MAXIMUM_SUPPLY_TEMPERATURE = "maximum_supply_temperature"
DEFAULT_MAXIMUM_SUPPLY_TEMPERATURE = 55.0

# Optional weather entity whose hourly forecast tells the plan how the outdoor
# temperature will change. Empty plans as if it stays at today's reading.
WEATHER_ENTITY = "weather_entity"
DEFAULT_WEATHER_ENTITY = ""
# Ask the weather entity for a new forecast this often, in seconds. A forecast
# is also refetched when the weather entity updates.
WEATHER_UPDATE_INTERVAL = 30 * 60

# Plan again this often even when no sensor changes, in seconds
REPLAN_INTERVAL = 15 * 60

# How long the plan keeps using a temperature sensor's last reading while the
# sensor is unavailable or unknown, in seconds. A short dropout then changes
# nothing; after this the heat pump is handed back, within the ramp limit.
SENSOR_GRACE_PERIOD = 30 * 60

PREDICTION_HORIZON = "prediction_horizon"

# 16 hours with 15 min time steps
DEFAULT_PREDICTION_HORIZON = 16 * 4
TIME_STEP = "time_step"

# 15 minutes in seconds
DEFAULT_TIME_STEP = 900.0
OUTDOOR_RAMP_LIMIT = "outdoor_ramp_limit"
DEFAULT_OUTDOOR_RAMP_LIMIT = 4.0

LOWEST_SIMULATED_TEMPERATURE = "lowest_simulated_temperature"
DEFAULT_LOWEST_SIMULATED_TEMPERATURE = -30.0
HIGHEST_SIMULATED_TEMPERATURE = "highest_simulated_temperature"
# 20 degrees is often where summer mode kicks in, so let's put 19 as the max
DEFAULT_HIGHEST_SIMULATED_TEMPERATURE = 19.0

# One slider from comfort (0) to savings (100): how much distance from the
# target the plan accepts to move heat to cheaper hours. Replaces the four
# optimizer weights of options version 5.
SAVINGS = "savings"
DEFAULT_SAVINGS = 50.0
# Let the plan move the heat pump only as far as its forecasts have earned.
# Off gives the plan the full range from the start.
LEARNING_GATE = "learning_gate"
DEFAULT_LEARNING_GATE = True

# Options that options version 6 replaced with the learned house model and the
# savings slider. Kept by name for the migrations that remove them.
REMOVED_OPTIONS = (
    "thermal_resistance",
    "thermal_capacitance",
    "floor_thermal_resistance",
    "floor_thermal_capacitance",
    "heater_thermal_power",
    "temperature_deviation_penalty",
    "comfort_band_violation_penalty",
    "energy_cost_penalty",
    "simulated_outdoor_move_penalty",
)
