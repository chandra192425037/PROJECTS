from __future__ import annotations

import pandas as pd

from sales_forecasting.config import PipelineConfig
from sales_forecasting.exceptions import SplitError


def time_series_split(frame: pd.DataFrame, config: PipelineConfig) -> tuple[pd.DataFrame, pd.DataFrame, str]:
    if "date" not in frame.columns:
        raise SplitError("Feature frame is missing the date column.")
    frame = frame.sort_values("date").reset_index(drop=True)
    n = len(frame)
    policy = "fraction"
    cutoff_idx = None
    if config.prefer_last_calendar_year:
        years = sorted(frame["date"].dt.year.unique())
        if len(years) >= 2:
            last_year = years[-1]
            test_mask = frame["date"].dt.year == last_year
            n_test = int(test_mask.sum())
            n_train = n - n_test
            if n_train >= config.min_train_rows and n_test >= config.min_test_rows:
                cutoff_idx = n_train
                policy = f"last_calendar_year_{last_year}"
    if cutoff_idx is None:
        n_test = max(config.min_test_rows, int(round(n * config.test_fraction)))
        n_train = n - n_test
        if n_train < config.min_train_rows:
            raise SplitError(
                f"Not enough rows after lag creation ({n}) for a time-series split "
                f"(need train>={config.min_train_rows}, test>={config.min_test_rows})."
            )
        cutoff_idx = n_train
        policy = f"last_{n_test}_observations ({config.test_fraction:.0%} requested)"
    train = frame.iloc[:cutoff_idx].copy()
    test = frame.iloc[cutoff_idx:].copy()
    if train.empty or test.empty:
        raise SplitError("Chronological split produced an empty train or test set.")
    if train["date"].max() >= test["date"].min():
        raise SplitError("Chronological split leaked overlapping dates.")
    return train, test, policy
