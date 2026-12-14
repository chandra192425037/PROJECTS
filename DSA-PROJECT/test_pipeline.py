"""End-to-end tests for GridBalance DSA (DSA-PROJECT)."""

from pathlib import Path
import sys

import pytest
from fastapi.testclient import TestClient

ROOT = Path(__file__).resolve().parent
sys.path.insert(0, str(ROOT / "backend"))

from app.database.json_db import init_json_db
from app.main import app


def test_dsa_grid_and_json_db(tmp_path: Path, monkeypatch: pytest.MonkeyPatch) -> None:
    db_file = tmp_path / "dsa_test.json"
    monkeypatch.setattr("app.database.json_db.DB_JSON_PATH", db_file)
    init_json_db(db_file)

    with TestClient(app) as client:
        assert client.get("/api/health").status_code == 200
        g = client.post("/api/grid/analyze", json={"source": "SOLAR_NORTH", "target": "HOSPITAL_HUB", "solar_supply_mw": 160, "wind_supply_mw": 120})
        assert g.status_code == 200
        gb = g.json()
        assert gb["min_loss_route"]["reachable"] is True
        rid = gb["run_id"]

        k = client.post("/api/grid/knapsack", json={"available_mw": 120})
        assert k.status_code == 200
        assert k.json()["allocated_mw"] <= 120

        db = client.get("/api/db").json()
        assert any(x["id"] == rid for x in db["collections"]["runs"])
        assert client.delete(f"/api/db/runs/{rid}").status_code == 200
