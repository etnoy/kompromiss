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

ELECTRICITY_PRICE_ENABLED = "electricity_price_enabled"
DEFAULT_ELECTRICITY_PRICE_ENABLED = False
ELECTRICITY_PRICE_SOURCE = "electricity_price_source"
DEFAULT_ELECTRICITY_PRICE_SOURCE = ""
ELECTRICITY_PRICE_AREA = "electricity_price_area"

ELECTRICITY_PRICE_MINIMUM_HOURS_AVAILABLE = 8

ELECTRICITY_PRICE_UPDATE_INTERVAL = 60 * 60
ELECTRICITY_PRICE_TIME_STEP = 900

SUPPLY_TEMPERATURE_SENSOR = "supply_temperature_sensor"
DEFAULT_SUPPLY_TEMPERATURE_SENSOR = ""
RETURN_TEMPERATURE_SENSOR = "return_temperature_sensor"
DEFAULT_RETURN_TEMPERATURE_SENSOR = ""
POWER_SENSORS = "power_sensors"
DEFAULT_POWER_SENSORS = ""
ADDON_HEATERS = "addon_heaters"
DEFAULT_ADDON_HEATERS = ""
COMPRESSOR_SENSOR = "compressor_sensor"
DEFAULT_COMPRESSOR_SENSOR = ""
HOT_WATER_TANK_SENSOR = "hot_water_tank_sensor"
DEFAULT_HOT_WATER_TANK_SENSOR = ""
HEATING_SETPOINT_SENSOR = "heating_setpoint_sensor"
DEFAULT_HEATING_SETPOINT_SENSOR = ""
OUTPUT_ENTITY = "output_entity"
DEFAULT_OUTPUT_ENTITY = ""
OUTPUT_SWITCH = "output_switch"
DEFAULT_OUTPUT_SWITCH = ""
OUTPUT_INPUT = "output_input"
DEFAULT_OUTPUT_INPUT = "outdoor"
ROOM_ZERO_POINT = "room_zero_point"
DEFAULT_ROOM_ZERO_POINT = 20.0
ROOM_INPUT_RATIO = "room_input_ratio"
DEFAULT_ROOM_INPUT_RATIO = 6.0

REPORTED_TEMPERATURE_SENSOR = "reported_temperature_sensor"
DEFAULT_REPORTED_TEMPERATURE_SENSOR = ""
HEAT_CURVE_SLOPE = "heat_curve_slope"
DEFAULT_HEAT_CURVE_SLOPE = -0.7
HEAT_CURVE_INTERCEPT = "heat_curve_intercept"
DEFAULT_HEAT_CURVE_INTERCEPT = 35.0
MAXIMUM_SUPPLY_TEMPERATURE = "maximum_supply_temperature"
DEFAULT_MAXIMUM_SUPPLY_TEMPERATURE = 55.0

WEATHER_ENTITY = "weather_entity"
DEFAULT_WEATHER_ENTITY = ""
WEATHER_UPDATE_INTERVAL = 30 * 60

REPLAN_INTERVAL = 15 * 60

SENSOR_GRACE_PERIOD = 30 * 60

PREDICTION_HORIZON = "prediction_horizon"

DEFAULT_PREDICTION_HORIZON = 16 * 4
TIME_STEP = "time_step"

DEFAULT_TIME_STEP = 900.0
OUTDOOR_RAMP_LIMIT = "outdoor_ramp_limit"
DEFAULT_OUTDOOR_RAMP_LIMIT = 4.0

LOWEST_SIMULATED_TEMPERATURE = "lowest_simulated_temperature"
DEFAULT_LOWEST_SIMULATED_TEMPERATURE = -30.0
HIGHEST_SIMULATED_TEMPERATURE = "highest_simulated_temperature"
DEFAULT_HIGHEST_SIMULATED_TEMPERATURE = 19.0

SAVINGS = "savings"
DEFAULT_SAVINGS = 50.0
LEARNING_GATE = "learning_gate"
DEFAULT_LEARNING_GATE = True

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
    "floor_heating",
)
