from __future__ import annotations

import re
from dataclasses import dataclass, field

import pandas as pd

DATE_NAME_RE = re.compile(r"date|time|timestamp|week_start|datetime|^ds$", re.I)
TARGET_NAME_RE = re.compile(
    r"historical[_\s]?sales|weekly[_\s]?sales|^sales$|revenue|demand|^target$|amount",
    re.I,
)
HOLIDAY_NAME_RE = re.compile(r"holiday", re.I)
PROMO_NAME_RE = re.compile(r"promo|promotion", re.I)
DISCOUNT_NAME_RE = re.compile(r"discount|markdown", re.I)
NONE_OPTION = "(Not available)"


@dataclass
class ColumnMapping:
    date: str
    target: str
    holiday: str | None = None
    promotion: str | None = None
    discount: str | None = None
    extras: dict[str, str] = field(default_factory=dict)

    def optional_used(self) -> dict[str, bool]:
        return {
            "holiday": self.holiday is not None,
            "promotion": self.promotion is not None,
            "discount": self.discount is not None,
        }


def _best_name_match(columns: list[str], pattern: re.Pattern[str], exclude: set[str] | None = None) -> str | None:
    skip = exclude or set()
    scored: list[tuple[int, str]] = []
    for col in columns:
        if col in skip:
            continue
        if pattern.search(col):
            scored.append((len(col), col))
    if not scored:
        return None
    scored.sort()
    return scored[0][1]


def _date_parse_score(series: pd.Series) -> float:
    sample = series.dropna().astype(str).head(40)
    if sample.empty:
        return 0.0
    parsed = pd.to_datetime(sample, errors="coerce", dayfirst=True)
    return float(parsed.notna().mean())


def detect_columns(df: pd.DataFrame) -> ColumnMapping:
    columns = [str(c) for c in df.columns]
    used: set[str] = set()
    date_col = _best_name_match(columns, DATE_NAME_RE)
    if date_col is None:
        scores = [(_date_parse_score(df[c]), c) for c in columns]
        scores.sort(reverse=True)
        if scores and scores[0][0] >= 0.8:
            date_col = scores[0][1]
    if date_col:
        used.add(date_col)
    target_col = _best_name_match(columns, TARGET_NAME_RE, used)
    if target_col is None:
        numeric_like = []
        for c in columns:
            if c in used:
                continue
            parsed = pd.to_numeric(
                df[c].astype(str).str.replace(",", "", regex=False).str.replace("%", "", regex=False),
                errors="coerce",
            )
            if parsed.notna().mean() >= 0.9 and float(parsed.nunique()) > 5:
                numeric_like.append((float(parsed.std(skipna=True) or 0.0), c))
        numeric_like.sort(reverse=True)
        target_col = numeric_like[0][1] if numeric_like else None
    if target_col:
        used.add(target_col)
    holiday = _best_name_match(columns, HOLIDAY_NAME_RE, used)
    promo = _best_name_match(columns, PROMO_NAME_RE, used)
    discount = _best_name_match(columns, DISCOUNT_NAME_RE, used)
    return ColumnMapping(
        date=date_col or "",
        target=target_col or "",
        holiday=holiday,
        promotion=promo,
        discount=discount,
    )


def mapping_from_ui(
    date: str,
    target: str,
    holiday: str,
    promotion: str,
    discount: str,
) -> ColumnMapping:
    def opt(value: str) -> str | None:
        if not value or value == NONE_OPTION:
            return None
        return value

    return ColumnMapping(
        date=date,
        target=target,
        holiday=opt(holiday),
        promotion=opt(promotion),
        discount=opt(discount),
    )
