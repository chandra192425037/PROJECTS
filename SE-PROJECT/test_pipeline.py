"""End-to-end tests for ReleaseGuard SE (SE-PROJECT)."""

from pathlib import Path
import sys

import pytest
from fastapi.testclient import TestClient

ROOT = Path(__file__).resolve().parent
sys.path.insert(0, str(ROOT / "backend"))

from app.database.json_db import init_json_db
from app.main import app


def test_se_defect_gate_and_json_db(tmp_path: Path, monkeypatch: pytest.MonkeyPatch) -> None:
    db_file = tmp_path / "se_test.json"
    monkeypatch.setattr("app.database.json_db.DB_JSON_PATH", db_file)
    init_json_db(db_file)

    with TestClient(app) as client:
        assert client.get("/api/health").status_code == 200
        high = client.post("/api/pr/evaluate", json={"pr_title": "Huge rewrite", "lines_changed": 950, "files_touched": 24, "cyclomatic_complexity": 30, "test_coverage_pct": 30.0, "author_churn_ratio": 0.85})
        assert high.status_code == 200
        assert high.json()["release_gate"] == "BLOCK_MERGE"
        rid = high.json()["id"]

        db = client.get("/api/db").json()
        assert any(x["id"] == rid for x in db["collections"]["releases"])
        assert client.delete(f"/api/db/releases/{rid}").status_code == 200
