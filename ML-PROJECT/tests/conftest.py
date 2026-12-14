from pathlib import Path

import pytest

ROOT = Path(__file__).resolve().parents[1]
ORIGINAL = ROOT / "amazon sales dataset.csv"


@pytest.fixture
def original_csv() -> Path:
    assert ORIGINAL.exists()
    return ORIGINAL
