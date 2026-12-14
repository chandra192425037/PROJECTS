from __future__ import annotations

from dataclasses import dataclass, field

import pandas as pd

from sales_forecasting.exceptions import MappingError, SchemaError
from sales_forecasting.mapping import ColumnMapping
from sales_forecasting.preprocess import parse_dates, parse_numeric, NA_TOKENS


@dataclass
class CompatibilityCheck:
    ok: bool
    items: list[tuple[bool, str]]
    errors: list[str]
    warnings: list[str] = field(default_factory=list)
    n_rows: int = 0
    n_duplicates: int = 0
    n_missing_target: int = 0
    n_missing_date: int = 0


def validate_mapping(df: pd.DataFrame, mapping: ColumnMapping) -> None:
    cols = set(df.columns)
    if not mapping.date or mapping.date not in cols:
        raise MappingError("Select a valid date column. Training cannot start without it.")
    if not mapping.target or mapping.target not in cols:
        raise MappingError("Select a valid target/sales column. Training cannot start without it.")
    if mapping.date == mapping.target:
        raise MappingError("Date and target columns must be different.")
    if mapping.holiday and mapping.holiday == mapping.target:
        raise MappingError("Holiday and target columns must be different.")
    for optional, label in (
        (mapping.holiday, "holiday"),
        (mapping.promotion, "promotion"),
        (mapping.discount, "discount"),
    ):
        if optional is not None and optional not in cols:
            raise MappingError(f"Selected {label} column {optional!r} is not in the dataset.")


def assess_compatibility(df: pd.DataFrame, mapping: ColumnMapping) -> CompatibilityCheck:
    items: list[tuple[bool, str]] = []
    errors: list[str] = []
    warnings: list[str] = []
    try:
        validate_mapping(df, mapping)
        items.append((True, f"Date column detected: {mapping.date}"))
        items.append((True, f"Target column detected: {mapping.target}"))
    except MappingError as exc:
        msg = str(exc)
        errors.append(msg)
        if "date" in msg.lower() and "target" not in msg.lower()[:20]:
            items.append((False, "Date column invalid or not identified"))
        if "target" in msg.lower():
            items.append((False, "Target column not identified"))
        return CompatibilityCheck(False, items, errors, warnings, n_rows=len(df))

    dates = parse_dates(df[mapping.date])
    target = df[mapping.target].map(parse_numeric)
    n_missing_date = int(dates.isna().sum())
    n_missing_target = int(target.isna().sum())
    parsed = pd.DataFrame({"date": dates, "target": target}).dropna()
    n_rows = int(len(parsed))
    items.append((n_rows >= 30, f"{n_rows} usable observations after parsing date and target"))
    if n_rows < 30:
        errors.append("Need at least 30 rows with valid date and target values to train.")

    if n_missing_date:
        warnings.append(f"{n_missing_date} rows have an unparseable date and will be dropped.")
    if n_missing_target:
        warnings.append(f"{n_missing_target} rows have a non-numeric target and will be dropped.")
    items.append((n_missing_date == 0, f"Unparseable dates: {n_missing_date}"))
    items.append((n_missing_target == 0, f"Non-numeric target values: {n_missing_target}"))

    dup_all = int(df.duplicated().sum())
    items.append((dup_all == 0, f"Duplicate full rows: {dup_all}"))
    if parsed.empty:
        errors.append("No rows remain after parsing date and target.")
        return CompatibilityCheck(False, items, errors, warnings, n_rows=0)

    dup_dates = int(parsed["date"].duplicated().sum())
    items.append((dup_dates == 0, f"Duplicate timestamps: {dup_dates}"))
    if dup_dates:
        errors.append("Duplicate dates are not allowed for this univariate time-series pipeline. Remove or aggregate them.")

    ordered = parsed.sort_values("date")
    chronological = bool(ordered["date"].is_monotonic_increasing)
    items.append((chronological, "Chronological ordering valid after sorting by date"))

    missing_cells = 0
    for col in df.columns:
        missing_cells += int(df[col].isna().sum() + df[col].astype(str).str.strip().str.lower().isin(NA_TOKENS).sum())
    items.append((True, f"Missing-value cells (raw): {missing_cells}"))

    if mapping.holiday is None:
        warnings.append("Holiday column is unavailable. Models will run without holiday features.")
        items.append((True, "Holiday column: not available (pipeline continues)"))
    else:
        items.append((True, f"Holiday column: {mapping.holiday}"))
    if mapping.promotion is None:
        warnings.append("Promotion column is unavailable. Models will run without promotion features.")
        items.append((True, "Promotion column: not available (pipeline continues)"))
    else:
        items.append((True, f"Promotion column: {mapping.promotion}"))
    if mapping.discount is None:
        warnings.append("Discount column is unavailable. Models will run without discount features.")
        items.append((True, "Discount column: not available (pipeline continues)"))
    else:
        items.append((True, f"Discount column: {mapping.discount}"))

    ok = len(errors) == 0
    return CompatibilityCheck(
        ok=ok,
        items=items,
        errors=errors,
        warnings=warnings,
        n_rows=n_rows,
        n_duplicates=dup_all,
        n_missing_target=n_missing_target,
        n_missing_date=n_missing_date,
    )


def require_train_ready(check: CompatibilityCheck) -> None:
    if not check.ok:
        raise SchemaError(" ".join(check.errors) if check.errors else "Dataset is not compatible for training.")
