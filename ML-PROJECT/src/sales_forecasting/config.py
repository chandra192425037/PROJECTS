from __future__ import annotations

from dataclasses import dataclass, field
from pathlib import Path

PROJECT_ROOT = Path(__file__).resolve().parents[2]
DEFAULT_CSV_NAME = "amazon sales dataset.csv"
DEFAULT_CSV_PATH = PROJECT_ROOT / DEFAULT_CSV_NAME


@dataclass(frozen=True)
class PipelineConfig:
    random_state: int = 42
    test_fraction: float = 0.2
    prefer_last_calendar_year: bool = True
    min_train_rows: int = 24
    min_test_rows: int = 8
    lag_orders: tuple[int, ...] = (1, 2, 4)
    rolling_window: int = 4
    rf_n_estimators: int = 100
    rf_max_depth: int | None = None
    rf_min_samples_leaf: int = 1
    default_csv_path: Path = field(default_factory=lambda: DEFAULT_CSV_PATH)
