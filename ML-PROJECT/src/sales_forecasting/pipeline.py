from __future__ import annotations

from dataclasses import dataclass, field
from pathlib import Path
from typing import Any, Callable

import pandas as pd

from sales_forecasting.benchmark import run_models
from sales_forecasting.config import PipelineConfig
from sales_forecasting.exceptions import LeakageError
from sales_forecasting.experiments import new_run_id, records_from_results, ExperimentRecord
from sales_forecasting.features import build_supervised_frame, encode_holiday_names, leakage_assertions
from sales_forecasting.ingest import file_sha256, load_tabular
from sales_forecasting.mapping import ColumnMapping
from sales_forecasting.models import ModelResult, default_registry
from sales_forecasting.performance import PerformanceReport, timed_stage
from sales_forecasting.split import time_series_split
from sales_forecasting.validate import assess_compatibility, require_train_ready

StatusCallback = Callable[[str, str], None]
StageCallback = Callable[[str], None]


@dataclass
class PipelineOutcome:
    run_id: str
    dataset_name: str
    dataset_hash: str | None
    mapping: ColumnMapping
    split_policy: str
    train: pd.DataFrame
    test: pd.DataFrame
    feature_names: list[str]
    results: list[ModelResult]
    timings: PerformanceReport
    history_rows: list[ExperimentRecord]
    leakage_checks: list[str]
    fitted_models: dict[str, Any] = field(default_factory=dict)
    raw_preview: pd.DataFrame | None = None
    n_raw_rows: int = 0


def execute_pipeline(
    path: Path,
    mapping: ColumnMapping,
    config: PipelineConfig | None = None,
    status_callback: StatusCallback | None = None,
    stage_callback: StageCallback | None = None,
) -> PipelineOutcome:
    config = config or PipelineConfig()
    report = PerformanceReport()
    run_id = new_run_id()

    def stage(name: str) -> None:
        if stage_callback:
            stage_callback(name)

    stage("Preparing Data")
    with timed_stage("Data loading", report):
        raw = load_tabular(path)
        dataset_hash = file_sha256(path)
    n_raw = len(raw)

    with timed_stage("Validation", report):
        check = assess_compatibility(raw, mapping)
        require_train_ready(check)

    stage("Feature Engineering")
    with timed_stage("Preprocessing + feature engineering", report):
        supervised = build_supervised_frame(raw, mapping, config)
        train, test, policy = time_series_split(supervised, config)
        train, test = encode_holiday_names(train, test)
        leaks = leakage_assertions(train, test)
        if leaks:
            raise LeakageError("; ".join(leaks))

    stage("Training")
    models = default_registry(config)
    results, feature_names = run_models(
        train, test, config, report, status_callback=status_callback, models=models
    )
    # Keep fitted estimators for recursive forecast (same objects used in run_models)
    fitted = {m.name: m for m in models}

    mapping_dict = {
        "date": mapping.date,
        "target": mapping.target,
        "holiday": mapping.holiday,
        "promotion": mapping.promotion,
        "discount": mapping.discount,
    }
    history = records_from_results(
        run_id=run_id,
        dataset_name=path.name,
        dataset_hash=dataset_hash,
        n_rows=n_raw,
        n_features=len(feature_names),
        split_policy=policy,
        mapping=mapping_dict,
        results=results,
    )
    return PipelineOutcome(
        run_id=run_id,
        dataset_name=path.name,
        dataset_hash=dataset_hash,
        mapping=mapping,
        split_policy=policy,
        train=train,
        test=test,
        feature_names=feature_names,
        results=results,
        timings=report,
        history_rows=history,
        leakage_checks=leaks,
        fitted_models=fitted,
        raw_preview=raw.head(20),
        n_raw_rows=n_raw,
    )
