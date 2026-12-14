from __future__ import annotations

import platform
import sys
from dataclasses import asdict, dataclass, field
from datetime import datetime, timezone
from typing import Any

import sklearn

from sales_forecasting import __version__
from sales_forecasting.models import ModelResult


def new_run_id(now: datetime | None = None) -> str:
    stamp = (now or datetime.now(timezone.utc).astimezone()).strftime("%Y%m%d-%H%M%S")
    return f"RUN-{stamp}"


def environment_info() -> dict[str, str]:
    return {
        "python": sys.version.split()[0],
        "platform": platform.platform(),
        "sklearn": sklearn.__version__,
        "package": __version__,
    }


@dataclass
class ExperimentRecord:
    run_id: str
    timestamp: str
    dataset_name: str
    dataset_hash: str | None
    n_rows: int
    n_features: int
    split_policy: str
    mapping: dict[str, Any]
    model_name: str
    hyperparameters: dict[str, Any]
    train_seconds: float | None
    predict_seconds: float | None
    rmse: float | None
    mae: float | None
    forecast_accuracy: float | None
    peak_memory_bytes: int | None
    memory_source: str
    status: str
    environment: dict[str, str] = field(default_factory=environment_info)

    def to_row(self) -> dict[str, Any]:
        return asdict(self)


def records_from_results(
    run_id: str,
    dataset_name: str,
    dataset_hash: str | None,
    n_rows: int,
    n_features: int,
    split_policy: str,
    mapping: dict[str, Any],
    results: list[ModelResult],
) -> list[ExperimentRecord]:
    ts = datetime.now(timezone.utc).astimezone().isoformat(timespec="seconds")
    out: list[ExperimentRecord] = []
    for result in results:
        out.append(
            ExperimentRecord(
                run_id=run_id,
                timestamp=ts,
                dataset_name=dataset_name,
                dataset_hash=dataset_hash,
                n_rows=n_rows,
                n_features=n_features,
                split_policy=split_policy,
                mapping=mapping,
                model_name=result.name,
                hyperparameters=result.hyperparameters,
                train_seconds=result.train_seconds,
                predict_seconds=result.predict_seconds,
                rmse=result.rmse,
                mae=result.mae,
                forecast_accuracy=result.forecast_accuracy,
                peak_memory_bytes=result.peak_memory_bytes,
                memory_source=result.memory_source,
                status=result.status,
            )
        )
    return out
