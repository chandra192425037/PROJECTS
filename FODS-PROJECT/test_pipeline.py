"""End-to-end tests for ClimaPulse FODS (FODS-PROJECT)."""

from pathlib import Path
import sys

import pytest
from fastapi.testclient import TestClient

ROOT = Path(__file__).resolve().parent
sys.path.insert(0, str(ROOT / "backend"))

from app.database.json_db import init_json_db
from app.main import app
from app.services.climate_engine import generate_2025_weather_dataset


def test_default_csv_and_json_db(tmp_path: Path, monkeypatch: pytest.MonkeyPatch) -> None:
    db_file = tmp_path / "fods_test.json"
    monkeypatch.setattr("app.database.json_db.DB_JSON_PATH", db_file)
    init_json_db(db_file)

    with TestClient(app) as client:
        assert client.get("/api/health").status_code == 200
        res = client.post("/api/benchmark/default", json={"n_days": 365, "test_ratio": 0.2})
        assert res.status_code == 200
        body = res.json()
        assert body["diagnostics"]["rows"] == 365
        run_id = body["run_id"]

        csv_bytes = generate_2025_weather_dataset(180).to_csv(index=False).encode("utf-8")
        up = client.post("/api/benchmark/upload", files={"file": ("weather.csv", csv_bytes, "text/csv")})
        assert up.status_code == 200

        db = client.get("/api/db").json()
        assert any(x["id"] == run_id for x in db["collections"]["forecasts"])
        assert client.delete(f"/api/db/forecasts/{run_id}").status_code == 200
