"""Data quality, correlation analysis, chronological split, and 3-model rainfall forecasting."""

from __future__ import annotations

import io
import math
from typing import Any

import numpy as np
import pandas as pd
from sklearn.ensemble import GradientBoostingRegressor, RandomForestRegressor
from sklearn.linear_model import Ridge
from sklearn.metrics import mean_absolute_error, mean_squared_error, r2_score


def generate_2025_weather_dataset(n_days: int = 365) -> pd.DataFrame:
    """Generates a realistic coastal monsoon + urban microclimate daily dataset (with real missingness/outliers)."""
    rng = np.random.default_rng(2025)
    dates = pd.date_range("2025-01-01", periods=n_days, freq="D")
    doy = np.arange(n_days, dtype=float)

    # Northeast monsoon surge (Oct-Dec) + southwest pre-monsoon showers
    seasonal = 16.0 * np.exp(-0.5 * ((doy - 310.0) / 28.0) ** 2) + 6.0 * np.exp(-0.5 * ((doy - 190.0) / 30.0) ** 2)
    temp_c = 29.5 + 4.5 * np.sin((doy - 70.0) * 2 * np.pi / 365.0) + rng.normal(0, 1.1, n_days)
    humidity_pct = np.clip(62.0 + seasonal * 1.4 + rng.normal(0, 5.0, n_days), 35.0, 99.0)
    pressure_hpa = 1012.0 - seasonal * 0.45 + rng.normal(0, 2.2, n_days)
    wind_kmh = np.clip(11.0 + seasonal * 1.2 + rng.normal(0, 3.5, n_days), 2.0, 78.0)

    rainfall_mm = np.clip(
        0.35 * seasonal * (humidity_pct / 75.0) + np.maximum(0.0, 1013.0 - pressure_hpa) * 2.1 + rng.exponential(2.5, n_days) - 3.0,
        0.0,
        195.0,
    )
    # Inject a few realistic missing entries & extreme cyclone spike
    df = pd.DataFrame(
        {
            "date": dates.strftime("%Y-%m-%d"),
            "temp_c": np.round(temp_c, 2),
            "humidity_pct": np.round(humidity_pct, 2),
            "pressure_hpa": np.round(pressure_hpa, 2),
            "wind_kmh": np.round(wind_kmh, 2),
            "rainfall_mm": np.round(rainfall_mm, 2),
        }
    )
    for idx in (14, 88, 173):
        if idx < n_days:
            df.loc[idx, "humidity_pct"] = np.nan
    for idx in (42, 240):
        if idx < n_days:
            df.loc[idx, "pressure_hpa"] = np.nan
    if 312 < n_days:
        df.loc[312, "rainfall_mm"] = 184.6
    return df


def diagnose_and_clean(df: pd.DataFrame) -> tuple[pd.DataFrame, dict[str, Any]]:
    """Computes missingness, IQR outliers, Pearson correlations, and returns cleaned DataFrame."""
    numeric_cols = [c for c in ["temp_c", "humidity_pct", "pressure_hpa", "wind_kmh", "rainfall_mm"] if c in df.columns]
    missing_counts = {c: int(df[c].isna().sum()) for c in numeric_cols}

    clean = df.copy()
    for c in numeric_cols:
        clean[c] = pd.to_numeric(clean[c], errors="coerce")
        clean[c] = clean[c].fillna(clean[c].median())

    outliers: dict[str, int] = {}
    for c in numeric_cols:
        q1 = float(clean[c].quantile(0.25))
        q3 = float(clean[c].quantile(0.75))
        iqr = max(1e-6, q3 - q1)
        outliers[c] = int(((clean[c] < q1 - 1.5 * iqr) | (clean[c] > q3 + 1.5 * iqr)).sum())

    corr = clean[numeric_cols].corr().round(3).to_dict()
    summary = {
        "rows": len(clean),
        "missing_before_clean": missing_counts,
        "iqr_outliers": outliers,
        "correlations_with_rainfall": corr.get("rainfall_mm", {}),
        "extreme_rain_days": int((clean["rainfall_mm"] >= 64.5).sum()),
    }
    return clean, summary


def run_weather_benchmark(df_raw: pd.DataFrame, test_ratio: float = 0.2) -> dict[str, Any]:
    """Builds lag features without leakage, splits chronologically, and benchmarks 3 ML models."""
    clean, diagnostics = diagnose_and_clean(df_raw)
    work = clean.copy()
    work["rain_lag1"] = work["rainfall_mm"].shift(1).fillna(work["rainfall_mm"].iloc[0])
    work["rain_lag3_mean"] = work["rainfall_mm"].shift(1).rolling(3, min_periods=1).mean().fillna(0.0)
    work["pressure_drop"] = (work["pressure_hpa"].shift(1) - work["pressure_hpa"]).fillna(0.0)

    feature_cols = ["temp_c", "humidity_pct", "pressure_hpa", "wind_kmh", "rain_lag1", "rain_lag3_mean", "pressure_drop"]
    split_idx = max(30, int(len(work) * (1.0 - test_ratio)))

    train = work.iloc[:split_idx]
    test = work.iloc[split_idx:]
    X_train, y_train = train[feature_cols].to_numpy(), train["rainfall_mm"].to_numpy()
    X_test, y_test = test[feature_cols].to_numpy(), test["rainfall_mm"].to_numpy()

    models = {
        "Ridge Linear Baseline": Ridge(alpha=1.0),
        "Random Forest Regressor": RandomForestRegressor(n_estimators=80, max_depth=8, random_state=42),
        "Gradient Boosting Forecaster": GradientBoostingRegressor(n_estimators=90, max_depth=3, random_state=42),
    }

    results: list[dict[str, Any]] = []
    best_model = None
    best_rmse = float("inf")
    best_preds = None

    for name, est in models.items():
        est.fit(X_train, y_train)
        preds = np.clip(est.predict(X_test), 0.0, None)
        rmse_val = float(math.sqrt(mean_squared_error(y_test, preds)))
        mae_val = float(mean_absolute_error(y_test, preds))
        r2_val = float(r2_score(y_test, preds))
        results.append(
            {
                "model": name,
                "rmse": round(rmse_val, 3),
                "mae": round(mae_val, 3),
                "r2": round(r2_val, 3),
            }
        )
        if rmse_val < best_rmse:
            best_rmse = rmse_val
            best_model = name
            best_preds = preds

    dates_test = test["date"].tolist() if "date" in test.columns else [str(i) for i in range(len(test))]
    series = [
        {
            "date": d,
            "actual_mm": round(float(a), 2),
            "predicted_mm": round(float(p), 2),
        }
        for d, a, p in zip(dates_test[-21:], y_test[-21:], (best_preds if best_preds is not None else y_test)[-21:])
    ]

    return {
        "diagnostics": diagnostics,
        "train_rows": len(train),
        "test_rows": len(test),
        "best_model": best_model,
        "results": results,
        "forecast_series": series,
    }


def parse_csv_bytes(raw: bytes) -> pd.DataFrame:
    return pd.read_csv(io.BytesIO(raw))
