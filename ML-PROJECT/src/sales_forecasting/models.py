from __future__ import annotations

from abc import ABC, abstractmethod
from dataclasses import dataclass, field
from typing import Any

import numpy as np
from sklearn.ensemble import RandomForestRegressor
from sklearn.linear_model import LinearRegression
from sklearn.preprocessing import StandardScaler

from sales_forecasting.config import PipelineConfig


@dataclass
class ComplexitySpec:
    train_big_o: str
    predict_big_o: str
    space_big_o: str
    notes: str
    symbols: dict[str, str]


@dataclass
class ModelResult:
    name: str
    status: str
    train_seconds: float | None = None
    predict_seconds: float | None = None
    evaluate_seconds: float | None = None
    rmse: float | None = None
    mae: float | None = None
    forecast_accuracy: float | None = None
    n_features: int | None = None
    n_train: int | None = None
    n_predict: int | None = None
    peak_memory_bytes: int | None = None
    memory_source: str = "unavailable"
    error: str | None = None
    hyperparameters: dict[str, Any] = field(default_factory=dict)
    predictions: np.ndarray | None = None
    complexity: ComplexitySpec | None = None


class BaseForecaster(ABC):
    name: str

    def __init__(self, config: PipelineConfig) -> None:
        self.config = config
        self.model: Any = None

    @abstractmethod
    def fit(self, X: np.ndarray, y: np.ndarray) -> None:
        raise NotImplementedError

    @abstractmethod
    def predict(self, X: np.ndarray) -> np.ndarray:
        raise NotImplementedError

    @abstractmethod
    def get_complexity(self) -> ComplexitySpec:
        raise NotImplementedError

    @abstractmethod
    def get_metadata(self) -> dict[str, Any]:
        raise NotImplementedError

    def evaluate(self, y_true: np.ndarray, y_pred: np.ndarray) -> dict[str, float]:
        from sales_forecasting.metrics import forecast_accuracy, mae, rmse

        return {
            "rmse": rmse(y_true, y_pred),
            "mae": mae(y_true, y_pred),
            "forecast_accuracy": forecast_accuracy(y_true, y_pred),
        }


class LinearRegressionModel(BaseForecaster):
    """sklearn.linear_model.LinearRegression (ordinary least squares via SVD)."""

    name = "Linear Regression"

    def __init__(self, config: PipelineConfig) -> None:
        super().__init__(config)
        self.scaler = StandardScaler()
        self.model = LinearRegression()

    def fit(self, X: np.ndarray, y: np.ndarray) -> None:
        Xs = self.scaler.fit_transform(X)
        self.model.fit(Xs, y)

    def predict(self, X: np.ndarray) -> np.ndarray:
        return np.asarray(self.model.predict(self.scaler.transform(X)), dtype=float)

    def get_complexity(self) -> ComplexitySpec:
        return ComplexitySpec(
            train_big_o="O(n p²) when n ≥ p (SVD/OLS in sklearn LinearRegression)",
            predict_big_o="O(n_pred · p)",
            space_big_o="O(p) for coefficients (plus O(p) scaler stats)",
            notes=(
                "sklearn LinearRegression uses ordinary least squares. "
                "For n samples and p features with n ≥ p, the dominant SVD/lstsq cost is O(n p²). "
                "If p > n the cost is closer to O(p n²). These are theoretical bounds, not measured runtimes."
            ),
            symbols={
                "n": "number of training observations",
                "p": "number of features",
                "n_pred": "number of prediction rows",
            },
        )

    def get_metadata(self) -> dict[str, Any]:
        return {
            "estimator": "sklearn.linear_model.LinearRegression",
            "hyperparameters": {"fit_intercept": True, "scaler": "StandardScaler (train-fit only)"},
            "purpose": "Linear least-squares mapping from features to sales.",
            "strengths": "Fast, interpretable coefficients, strong baseline.",
            "limitations": "Cannot model sharp holiday spikes or feature interactions unless they are engineered.",
        }


class RandomForestModel(BaseForecaster):
    """sklearn.ensemble.RandomForestRegressor."""

    name = "Random Forest"

    def __init__(self, config: PipelineConfig) -> None:
        super().__init__(config)
        self.model = RandomForestRegressor(
            n_estimators=config.rf_n_estimators,
            max_depth=config.rf_max_depth,
            min_samples_leaf=config.rf_min_samples_leaf,
            random_state=config.random_state,
            n_jobs=1,
        )

    def fit(self, X: np.ndarray, y: np.ndarray) -> None:
        self.model.fit(X, y)

    def predict(self, X: np.ndarray) -> np.ndarray:
        return np.asarray(self.model.predict(X), dtype=float)

    def get_complexity(self) -> ComplexitySpec:
        return ComplexitySpec(
            train_big_o="O(T · n · log n · p) typical for sklearn RandomForestRegressor",
            predict_big_o="O(T · d · n_pred) (depth d per tree)",
            space_big_o="O(T · N_nodes) ≤ O(T · n) in the worst case",
            notes=(
                "Each of T trees splits on a subset of p features while sorting/partitioning n samples "
                "(average depth ~ log n). Prediction walks one path of depth d in each tree. "
                "Big-O is theoretical; wall-clock time also depends on CPython, BLAS, and hardware."
            ),
            symbols={
                "n": "number of training observations",
                "p": "number of features",
                "T": "number of trees (n_estimators)",
                "d": "tree depth (max_depth, or grown depth)",
                "n_pred": "number of prediction rows",
            },
        )

    def get_metadata(self) -> dict[str, Any]:
        grown_depth = None
        if self.model is not None and getattr(self.model, "estimators_", None):
            grown_depth = int(max(est.tree_.max_depth for est in self.model.estimators_))
        return {
            "estimator": "sklearn.ensemble.RandomForestRegressor",
            "hyperparameters": {
                "n_estimators": self.config.rf_n_estimators,
                "max_depth": self.config.rf_max_depth,
                "min_samples_leaf": self.config.rf_min_samples_leaf,
                "random_state": self.config.random_state,
                "n_jobs": 1,
                "grown_max_depth": grown_depth,
            },
            "purpose": "Ensemble of decision trees averaging non-linear sales responses.",
            "strengths": "Captures holiday/promo interactions and outliers without scaling.",
            "limitations": "Slower than linear models; can overfit small series; less interpretable.",
        }


def default_registry(config: PipelineConfig) -> list[BaseForecaster]:
    """All models in this list are executed by the benchmark engine."""
    return [LinearRegressionModel(config), RandomForestModel(config)]
