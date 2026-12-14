from __future__ import annotations

import pandas as pd

from sales_forecasting.config import PipelineConfig
from sales_forecasting.mapping import ColumnMapping
from sales_forecasting.preprocess import apply_mapping


def build_supervised_frame(raw: pd.DataFrame, mapping: ColumnMapping, config: PipelineConfig) -> pd.DataFrame:
    """Build lag/calendar features using only past target values (no current-row target)."""
    frame = apply_mapping(raw, mapping).dropna(subset=["date", "target"]).copy()
    frame = frame.sort_values("date").drop_duplicates(subset=["date"], keep="last")
    frame["year"] = frame["date"].dt.year
    frame["month"] = frame["date"].dt.month
    frame["dayofweek"] = frame["date"].dt.dayofweek
    frame["weekofyear"] = frame["date"].dt.isocalendar().week.astype(int)
    frame["day"] = frame["date"].dt.day
    for lag in config.lag_orders:
        frame[f"lag_{lag}"] = frame["target"].shift(lag)
    lagged = frame["target"].shift(1)
    frame[f"roll_mean_{config.rolling_window}"] = lagged.rolling(config.rolling_window, min_periods=1).mean()
    lag_cols = [f"lag_{lag}" for lag in config.lag_orders]
    frame = frame.dropna(subset=lag_cols).reset_index(drop=True)
    return frame


def encode_holiday_names(train: pd.DataFrame, test: pd.DataFrame) -> tuple[pd.DataFrame, pd.DataFrame]:
    """One-hot holiday names using train categories only (no test-only dummy leakage)."""
    train = train.copy()
    test = test.copy()
    train_names = train["holiday_name"].fillna("none")
    dummies_train = pd.get_dummies(train_names, prefix="hol", dtype=int)
    if "hol_none" in dummies_train.columns:
        dummies_train = dummies_train.drop(columns=["hol_none"])
    dummy_cols = list(dummies_train.columns)
    dummies_test = pd.get_dummies(test["holiday_name"].fillna("none"), prefix="hol", dtype=int)
    for col in dummy_cols:
        if col not in dummies_test.columns:
            dummies_test[col] = 0
    dummies_test = dummies_test.reindex(columns=dummy_cols, fill_value=0)
    train = pd.concat([train.reset_index(drop=True), dummies_train.reset_index(drop=True)], axis=1)
    test = pd.concat([test.reset_index(drop=True), dummies_test.reset_index(drop=True)], axis=1)
    return train, test


FEATURE_EXCLUDE = {"date", "target", "holiday_name"}


def feature_columns(frame: pd.DataFrame) -> list[str]:
    return [c for c in frame.columns if c not in FEATURE_EXCLUDE]


def leakage_assertions(train: pd.DataFrame, test: pd.DataFrame) -> list[str]:
    problems: list[str] = []
    if train.empty or test.empty:
        problems.append("Train or test split is empty.")
        return problems
    if train["date"].max() >= test["date"].min():
        problems.append("Train dates overlap or exceed the test period.")
    if train["date"].duplicated().any() or test["date"].duplicated().any():
        problems.append("Duplicate dates remain after the split.")
    if not train["date"].is_monotonic_increasing or not test["date"].is_monotonic_increasing:
        problems.append("Split frames are not sorted by date.")
    return problems
