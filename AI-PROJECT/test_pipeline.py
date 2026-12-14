"""End-to-end tests for TriageMind Neuro-Symbolic AI (AI-PROJECT)."""

from pathlib import Path
import sys

import pytest
from fastapi.testclient import TestClient

ROOT = Path(__file__).resolve().parent
sys.path.insert(0, str(ROOT / "backend"))

from app.database.json_db import init_json_db
from app.main import app


def test_ai_expert_astar_and_json_db(tmp_path: Path, monkeypatch: pytest.MonkeyPatch) -> None:
    db_file = tmp_path / "ai_test.json"
    monkeypatch.setattr("app.database.json_db.DB_JSON_PATH", db_file)
    init_json_db(db_file)

    with TestClient(app) as client:
        assert client.get("/api/health").status_code == 200
        res = client.post("/api/expert/triage", json={"symptoms": ["chest_pain", "shortness_of_breath", "age_over_60"], "blocked_junction": "FLYOVER_HUB"})
        assert res.status_code == 200
        body = res.json()
        assert body["inference"]["urgency"] == "CODE_RED"
        assert "FLYOVER_HUB" not in body["dispatch"]["path"]
        cid = body["case_id"]

        db = client.get("/api/db").json()
        assert any(x["id"] == cid for x in db["collections"]["cases"])
        assert client.delete(f"/api/db/cases/{cid}").status_code == 200