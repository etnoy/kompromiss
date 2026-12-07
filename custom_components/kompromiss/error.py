class RegulationError(Exception):
    """Raised when regulation fails."""


class PriceError(Exception):
    """Raised when electricity prices cannot be fetched."""


class OutputError(Exception):
    """Raised when the device that feeds the heat pump cannot be set."""


class WeatherError(Exception):
    """Raised when a weather entity cannot give an hourly forecast."""


class EntryNotFoundError(Exception):
    """Raised when a Kompromiss config entry does not exist."""
