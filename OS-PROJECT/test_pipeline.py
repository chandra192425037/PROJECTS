"""End-to-end tests for SchedulAI Kernel (OS-PROJECT)."""

from pathlib import Path
import sys

import pytest
from fastapi.testclient import TestClient

ROOT = Path(__file__).resolve().parent
sys.path.insert(0, str(ROOT / "backend"))

from app.database.json_db import init_json_db
from app.main import app


def test_os_scheduler_and_json_db(tmp_path: Path, monkeypatch: pytest.MonkeyPatch) -> None:
    db_file = tmp_path / "os_test.json"
    monkeypatch.setattr("app.database.json_db.DB_JSON_PATH", db_file)
    init_json_db(db_file)

    with TestClient(app) as client:
        assert client.get("/api/health").status_code == 200
        res = client.post("/api/simulate", json={"quantum": 3, "frames": 4, "trace": [1, 2, 3, 4, 1, 2, 5, 1, 2, 3, 4, 5]})
        assert res.status_code == 200
        body = res.json()
        sid = body["sim_id"]
        mem = {r["policy"]: r["page_faults"] for r in body["memory"]["results"]}
        assert mem["OPTIMAL"] <= mem["FIFO"]

        db = client.get("/api/db").json()
        assert any(x["id"] == sid for x in db["collections"]["simulations"])
        assert client.delete(f"/api/db/simulations/{sid}").status_code == 200
