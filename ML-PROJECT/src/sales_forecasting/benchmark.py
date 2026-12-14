from __future__ import annotations

from collections.abc import Callable
from typing import Any

import numpy as np
import pandas as pd
from sales_forecasting.config import PipelineConfig
from sales_forecasting.exceptions import LeakageError
from sales_forecasting.features import feature_columns, leakage_assertions
from sales_forecasting.metrics import forecast_accuracy, mae, rmse
from sales_forecasting.models import BaseForecaster, ModelResult, default_registry
from sales_forecasting.performance import timed_stage, PerformanceReport
from sales_forecasting.logging_utils import get_logger

logger = get_logger(__name__)

StatusCallback = Callable[[str, str], None]


def _notify(cb: StatusCallback | None, model: str, status: str) -> None:
    logger.info("Model %s status=%s", model, status)
    if cb:
        cb(model, status)


def matrices(train: pd.DataFrame, test: pd.DataFrame) -> tuple[np.ndarray, np.ndarray, np.ndarray, np.ndarray, list[str]]:
    cols = feature_columns(train)
    X_train = train[cols].astype(float).to_numpy()
    X_test = test[cols].astype(float).to_numpy()
    y_train = train["target"].astype(float).to_numpy()
    y_test = test["target"].astype(float).to_numpy()
    return X_train, y_train, X_test, y_test, cols


def run_models(
    train: pd.DataFrame,
    test: pd.DataFrame,
    config: PipelineConfig,
    report: PerformanceReport,
    status_callback: StatusCallback | None = None,
    models: list[BaseForecaster] | None = None,
) -> tuple[list[ModelResult], list[str]]:
    problems = leakage_assertions(train, test)
    if problems:
        raise LeakageError("; ".join(problems))
    X_train, y_train, X_test, y_test, cols = matrices(train, test)
    estimators = models if models is not None else default_registry(config)
    results: list[ModelResult] = []
    for estimator in estimators:
        result = ModelResult(
            name=estimator.name,
            status="Waiting",
            n_features=len(cols),
            n_train=len(y_train),
            complexity=estimator.get_complexity(),
            hyperparameters=estimator.get_metadata().get("hyperparameters", {}),
        )
        _notify(status_callback, estimator.name, "Waiting")
        try:
            _notify(status_callback, estimator.name, "Training")
            result.status = "Training"
            with timed_stage(f"Train {estimator.name}", report) as train_t:
                estimator.fit(X_train, y_train)
            result.train_seconds = train_t["seconds"]
            result.peak_memory_bytes = train_t["peak_memory_bytes"]
            result.memory_source = train_t["memory_source"]
            _notify(status_callback, estimator.name, "Predicting")
            result.status = "Predicting"
            with timed_stage(f"Predict {estimator.name}", report) as pred_t:
                y_pred = estimator.predict(X_test)
            result.predict_seconds = pred_t["seconds"]
            result.predictions = y_pred
            result.n_predict = int(len(y_pred))
            _notify(status_callback, estimator.name, "Evaluating")
            result.status = "Evaluating"
            with timed_stage(f"Evaluate {estimator.name}", report) as ev_t:
                result.rmse = rmse(y_test, y_pred)
                result.mae = mae(y_test, y_pred)
                result.forecast_accuracy = forecast_accuracy(y_test, y_pred)
            result.evaluate_seconds = ev_t["seconds"]
            result.hyperparameters = estimator.get_metadata().get("hyperparameters", {})
            result.status = "Completed"
            _notify(status_callback, estimator.name, "Completed")
        except Exception as exc:
            logger.exception("Model %s failed", estimator.name)
            result.status = "Failed"
            result.error = str(exc)
            _notify(status_callback, estimator.name, "Failed")
        results.append(result)
    return results, cols


def recursive_forecast(
    model: BaseForecaster,
    history: pd.DataFrame,
    horizon: int,
    feature_cols: list[str],
    config: PipelineConfig,
) -> pd.DataFrame:
    """Multi-step forecast using predicted lags. Future holiday/promo default to 0."""
    hist = history.sort_values("date").copy()
    last_date = hist["date"].max()
    freq = hist["date"].diff().median()
    if pd.isna(freq) or freq <= pd.Timedelta(0):
        freq = pd.Timedelta(days=7)
    rows = []
    targets = list(hist["target"].astype(float))
    current = last_date
    for _ in range(horizon):
        current = current + freq
        lags = {}
        for lag in config.lag_orders:
            lags[f"lag_{lag}"] = targets[-lag] if len(targets) >= lag else targets[-1]
        roll_src = targets[-config.rolling_window :] if targets else [0.0]
        feat = {
            "year": current.year,
            "month": current.month,
            "dayofweek": current.dayofweek,
            "weekofyear": int(current.isocalendar().week),
            "day": current.day,
            "holiday_flag": 0,
            "promotion": 0,
            "discount": 0.0,
            f"roll_mean_{config.rolling_window}": float(np.mean(roll_src)),
            **lags,
        }
        x = np.array([[feat.get(c, 0.0) for c in feature_cols]], dtype=float)
        yhat = float(model.predict(x)[0])
        targets.append(yhat)
        rows.append({"date": current, "forecast": yhat})
    return pd.DataFrame(rows)
