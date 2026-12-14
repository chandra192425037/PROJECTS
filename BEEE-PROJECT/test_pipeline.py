"""End-to-end tests for MicrogridSense BEEE (BEEE-PROJECT)."""

from pathlib import Path
import sys

import pytest
from fastapi.testclient import TestClient

ROOT = Path(__file__).resolve().parent
sys.path.insert(0, str(ROOT / "backend"))

from app.database.json_db import init_json_db
from app.main import app


def test_beee_circuit_fault_and_json_db(tmp_path: Path, monkeypatch: pytest.MonkeyPatch) -> None:
    db_file = tmp_path / "beee_test.json"
    monkeypatch.setattr("app.database.json_db.DB_JSON_PATH", db_file)
    init_json_db(db_file)

    with TestClient(app) as client:
        assert client.get("/api/health").status_code == 200
        nom = client.post("/api/circuit/analyze", json={"voltage_rms": 230, "current_amp": 4.2, "thd_pct": 2.0, "esp32_noise_db": 47, "temp_c": 34, "band1": "red", "band2": "red", "multiplier": "brown", "tolerance": "gold"})
        assert nom.status_code == 200
        assert nom.json()["telemetry_fault"]["status"] == "NOMINAL"
        tid = nom.json()["telemetry_id"]

        db = client.get("/api/db").json()
        assert any(x["id"] == tid for x in db["collections"]["telemetry"])
        assert client.delete(f"/api/db/telemetry/{tid}").status_code == 200