from __future__ import annotations

import re
from dataclasses import dataclass, field

import numpy as np
import pandas as pd

from sales_forecasting.mapping import ColumnMapping

NA_TOKENS = {"", "na", "n/a", "null", "none", "nan", "-"}


def parse_numeric(value: object) -> float:
    if value is None or (isinstance(value, float) and np.isnan(value)):
        return np.nan
    text = str(value).strip()
    if text.lower() in NA_TOKENS:
        return np.nan
    text = text.replace("%", "").replace(",", "")
    try:
        return float(text)
    except ValueError:
        return np.nan


def parse_holiday(value: object) -> tuple[int, str | None]:
    if value is None or (isinstance(value, float) and np.isnan(value)):
        return 0, None
    text = str(value).strip()
    if text.lower() in NA_TOKENS or text == "0":
        return 0, None
    try:
        if float(text) == 0:
            return 0, None
        if float(text) == 1:
            return 1, None
    except ValueError:
        pass
    name = None
    match = re.search(r"\(([^)]+)\)", text)
    if match:
        name = match.group(1).strip()
    if text.startswith("1") or text.lower() in {"true", "yes", "y"}:
        return 1, name
    if text.lower() in {"false", "no", "n"}:
        return 0, None
    if name:
        return 1, name
    return 0, None


def parse_dates(series: pd.Series) -> pd.Series:
    raw = series.astype(str).str.strip()
    for fmt in ("%d-%m-%Y", "%Y-%m-%d", "%m/%d/%Y", "%d/%m/%Y", "%Y/%m/%d"):
        parsed = pd.to_datetime(raw, format=fmt, errors="coerce")
        if parsed.notna().mean() >= 0.9:
            return parsed
    return pd.to_datetime(raw, errors="coerce", format="mixed")


@dataclass
class ProfileResult:
    n_rows: int
    n_cols: int
    columns: list[str]
    dtypes: dict[str, str]
    missing: dict[str, int]
    duplicate_rows: int
    date_range: tuple[str, str] | None
    numeric_summary: dict[str, dict[str, float]]
    preview: pd.DataFrame
    file_name: str = ""
    file_bytes: int | None = None
    warnings: list[str] = field(default_factory=list)


def profile_dataframe(df: pd.DataFrame, file_name: str = "", file_bytes: int | None = None) -> ProfileResult:
    missing = {c: int(df[c].isna().sum() + df[c].astype(str).str.strip().str.lower().isin(NA_TOKENS).sum()) for c in df.columns}
    numeric_summary: dict[str, dict[str, float]] = {}
    for col in df.columns:
        parsed = df[col].map(parse_numeric)
        if parsed.notna().mean() >= 0.5:
            numeric_summary[col] = {
                "min": float(parsed.min()),
                "max": float(parsed.max()),
                "mean": float(parsed.mean()),
                "median": float(parsed.median()),
            }
    date_range = None
    for col in df.columns:
        dates = parse_dates(df[col])
        if dates.notna().mean() >= 0.8:
            date_range = (str(dates.min()), str(dates.max()))
            break
    return ProfileResult(
        n_rows=int(len(df)),
        n_cols=int(len(df.columns)),
        columns=list(df.columns),
        dtypes={c: str(df[c].dtype) for c in df.columns},
        missing=missing,
        duplicate_rows=int(df.duplicated().sum()),
        date_range=date_range,
        numeric_summary=numeric_summary,
        preview=df.head(20).copy(),
        file_name=file_name,
        file_bytes=file_bytes,
    )


def apply_mapping(df: pd.DataFrame, mapping: ColumnMapping) -> pd.DataFrame:
    out = pd.DataFrame(index=df.index)
    out["date"] = parse_dates(df[mapping.date])
    out["target"] = df[mapping.target].map(parse_numeric)
    if mapping.holiday:
        parsed = df[mapping.holiday].map(parse_holiday)
        out["holiday_flag"] = [flag for flag, _ in parsed]
        out["holiday_name"] = [name for _, name in parsed]
    else:
        out["holiday_flag"] = 0
        out["holiday_name"] = None
    if mapping.promotion:
        out["promotion"] = df[mapping.promotion].map(parse_numeric).fillna(0).clip(0, 1).round().astype(int)
    else:
        out["promotion"] = 0
    if mapping.discount:
        out["discount"] = df[mapping.discount].map(parse_numeric).fillna(0.0)
    else:
        out["discount"] = 0.0
    return out
