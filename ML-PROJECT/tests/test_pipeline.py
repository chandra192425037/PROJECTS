from pathlib import Path

import pandas as pd
import pytest

from sales_forecasting.config import PipelineConfig
from sales_forecasting.exceptions import SchemaError
from sales_forecasting.features import leakage_assertions
from sales_forecasting.ingest import file_sha256, load_tabular
from sales_forecasting.mapping import detect_columns, mapping_from_ui, NONE_OPTION
from sales_forecasting.metrics import forecast_accuracy, rmse
from sales_forecasting.pipeline import execute_pipeline
from sales_forecasting.preprocess import parse_holiday, parse_numeric
from sales_forecasting.validate import assess_compatibility


def test_original_filename_and_load(original_csv: Path) -> None:
    assert original_csv.name == "amazon sales dataset.csv"
    df = load_tabular(original_csv)
    assert len(df) == 212
    assert list(df.columns) == [
        "Date",
        "Store_ID",
        "Historical_Sales ($)",
        "Is_Holiday",
        "Promotion_Active",
        "Discount_Pct",
        "Rolling_Avg_7D ($)",
    ]


def test_parse_indian_grouping() -> None:
    assert parse_numeric("1,00,790") == 100790.0
    assert parse_numeric("15%") == 15.0


def test_parse_holiday_tokens() -> None:
    assert parse_holiday("0") == (0, None)
    assert parse_holiday("1 (Thanksgiving)") == (1, "Thanksgiving")
    assert parse_holiday("1") == (1, None)


def test_detect_mapping_on_original(original_csv: Path) -> None:
    df = load_tabular(original_csv)
    mapping = detect_columns(df)
    assert mapping.date == "Date"
    assert mapping.target == "Historical_Sales ($)"
    assert mapping.holiday == "Is_Holiday"
    assert mapping.promotion == "Promotion_Active"
    assert mapping.discount == "Discount_Pct"


def test_incompatible_dataset_rejected(tmp_path: Path) -> None:
    bad = tmp_path / "bad.csv"
    bad.write_text("foo,bar\n1,2\n3,4\n", encoding="utf-8")
    df = load_tabular(bad)
    mapping = mapping_from_ui("foo", "bar", NONE_OPTION, NONE_OPTION, NONE_OPTION)
    check = assess_compatibility(df, mapping)
    assert check.ok is False
    with pytest.raises(SchemaError):
        execute_pipeline(bad, mapping, PipelineConfig())


def test_pipeline_original_does_not_mutate_file(original_csv: Path) -> None:
    before = file_sha256(original_csv)
    before_bytes = original_csv.read_bytes()
    df = load_tabular(original_csv)
    mapping = detect_columns(df)
    outcome = execute_pipeline(original_csv, mapping, PipelineConfig(random_state=42, rf_n_estimators=30))
    after = file_sha256(original_csv)
    assert before == after
    assert original_csv.read_bytes() == before_bytes
    assert outcome.leakage_checks == []
    problems = leakage_assertions(outcome.train, outcome.test)
    assert problems == []
    assert outcome.train["date"].max() < outcome.test["date"].min()
    names = {r.name for r in outcome.results}
    assert names == {"Linear Regression", "Random Forest"}
    for result in outcome.results:
        assert result.status == "Completed"
        assert result.train_seconds is not None and result.train_seconds > 0
        assert result.predict_seconds is not None and result.predict_seconds >= 0
        assert result.rmse is not None and result.rmse > 0
        assert result.mae is not None
        assert result.forecast_accuracy is not None
        assert result.n_predict == len(outcome.test)
        assert result.complexity is not None
        assert result.complexity.train_big_o.startswith("O(")
    times = [s.seconds for s in outcome.timings.stages]
    assert times and all(t >= 0 for t in times)


def test_compatible_renamed_upload(tmp_path: Path, original_csv: Path) -> None:
    src = pd.read_csv(original_csv, dtype=str)
    alt = src.rename(
        columns={
            "Date": "week_start",
            "Historical_Sales ($)": "weekly_sales",
            "Is_Holiday": "holiday_ind",
            "Promotion_Active": "promo_flag",
            "Discount_Pct": "markdown",
        }
    )
    alt_path = tmp_path / "west_region.csv"
    alt.to_csv(alt_path, index=False)
    mapping = mapping_from_ui("week_start", "weekly_sales", "holiday_ind", "promo_flag", "markdown")
    outcome = execute_pipeline(alt_path, mapping, PipelineConfig(rf_n_estimators=20))
    assert outcome.dataset_name == "west_region.csv"
    assert all(r.status == "Completed" for r in outcome.results)
    y_true = outcome.test["target"].to_numpy()
    for result in outcome.results:
        assert result.predictions is not None
        assert abs(result.rmse - rmse(y_true, result.predictions)) < 1e-9
        assert abs(result.forecast_accuracy - forecast_accuracy(y_true, result.predictions)) < 1e-9


def test_optional_holiday_absent(tmp_path: Path, original_csv: Path) -> None:
    src = pd.read_csv(original_csv, dtype=str)
    slim = src[["Date", "Historical_Sales ($)"]]
    path = tmp_path / "sales_only.csv"
    slim.to_csv(path, index=False)
    mapping = mapping_from_ui("Date", "Historical_Sales ($)", NONE_OPTION, NONE_OPTION, NONE_OPTION)
    check = assess_compatibility(load_tabular(path), mapping)
    assert check.ok
    assert any("Holiday column: not available" in text for _, text in check.items)
    outcome = execute_pipeline(path, mapping, PipelineConfig(rf_n_estimators=15))
    assert all(r.status == "Completed" for r in outcome.results)


def test_metrics_formula() -> None:
    import numpy as np

    y = np.array([100.0, 200.0])
    pred = np.array([110.0, 180.0])
    assert abs(rmse(y, pred) - np.sqrt(((10 ** 2) + (20 ** 2)) / 2)) < 1e-12
    mape = (0.10 + 0.10) / 2
    assert abs(forecast_accuracy(y, pred) - 100 * (1 - mape)) < 1e-12
