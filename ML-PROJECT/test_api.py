"""API + JSON DB tests for SalesPulse ML (ML-PROJECT)."""

from pathlib import Path
import sys

import pytest
from fastapi.testclient import TestClient

ROOT = Path(__file__).resolve().parent
sys.path.insert(0, str(ROOT / "backend"))

from app.database.json_db import init_json_db
from app.main import app


def test_ml_api_and_json_db(tmp_path: Path, monkeypatch: pytest.MonkeyPatch) -> None:
    db_file = tmp_path / "ml_test.json"
    monkeypatch.setattr("app.database.json_db.DB_JSON_PATH", db_file)
    init_json_db(db_file)

    with TestClient(app) as client:
        assert client.get("/api/health").status_code == 200
        res = client.post("/api/ml/run", json={"rf_n_estimators": 30, "test_fraction": 0.2})
        assert res.status_code == 200
        body = res.json()
        assert body["leakage_checks_passed"] is True
        assert len(body["results"]) == 2
        eid = body["id"]

        db = client.get("/api/db").json()
        assert any(x["id"] == eid for x in db["collections"]["experiments"])
        assert client.delete(f"/api/db/experiments/{eid}").status_code == 200
