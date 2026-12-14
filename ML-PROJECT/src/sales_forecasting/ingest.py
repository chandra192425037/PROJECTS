from __future__ import annotations

import hashlib
from pathlib import Path

import pandas as pd

from sales_forecasting.exceptions import ParseError, SchemaError
from sales_forecasting.logging_utils import get_logger

logger = get_logger(__name__)


def file_sha256(path: Path) -> str:
    digest = hashlib.sha256()
    with path.open("rb") as handle:
        for chunk in iter(lambda: handle.read(65536), b""):
            digest.update(chunk)
    return digest.hexdigest()


def load_tabular(path: Path) -> pd.DataFrame:
    """Load CSV or Excel without modifying the source file."""
    if not path.exists():
        raise SchemaError(f"Dataset not found: {path}")
    suffix = path.suffix.lower()
    try:
        if suffix in {".xlsx", ".xls"}:
            frame = pd.read_excel(path, dtype=object)
        elif suffix == ".csv":
            frame = pd.read_csv(path, dtype=str, encoding="utf-8-sig")
        else:
            raise SchemaError("Unsupported file type. Upload a CSV or Excel (.xlsx) file.")
    except SchemaError:
        raise
    except Exception as exc:
        raise ParseError(f"Could not read file: {exc}") from exc
    if frame.empty:
        raise SchemaError("The dataset has no rows.")
    if len(frame.columns) == 0:
        raise SchemaError("The dataset has no columns.")
    frame.columns = [str(c).strip() for c in frame.columns]
    logger.info("Loaded %s rows x %s columns from %s", len(frame), len(frame.columns), path.name)
    return frame


def write_session_copy(uploaded_bytes: bytes, dest: Path, suffix: str) -> Path:
    dest.parent.mkdir(parents=True, exist_ok=True)
    dest.write_bytes(uploaded_bytes)
    if dest.suffix.lower() != suffix.lower():
        renamed = dest.with_suffix(suffix)
        dest.replace(renamed)
        return renamed
    return dest
