class RegulationError(Exception):
    """Raised when regulation fails."""


class PriceError(Exception):
    """Raised when electricity prices cannot be fetched."""


class OutputError(Exception):
    """Raised when the device that feeds the heat pump cannot be set."""
