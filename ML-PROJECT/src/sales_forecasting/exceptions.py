class ForecastError(Exception):
    """Base error for the forecasting pipeline."""


class SchemaError(ForecastError):
    """Dataset schema or required-column failure."""


class ParseError(ForecastError):
    """Value parsing failure."""


class SplitError(ForecastError):
    """Invalid time-series split."""


class LeakageError(ForecastError):
    """Time-series leakage detected."""


class MappingError(ForecastError):
    """Invalid user/auto column mapping."""
