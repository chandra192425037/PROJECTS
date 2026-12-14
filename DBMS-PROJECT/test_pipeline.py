"""End-to-end tests for QueryMind SQL AI (DBMS-PROJECT)."""

from pathlib import Path
import sys

import pytest
from fastapi.testclient import TestClient

ROOT = Path(__file__).resolve().parent
sys.path.insert(0, str(ROOT / "backend"))

from app.database.json_db import init_json_db
from app.main import app
from app.services.sql_engine import init_and_seed


def test_dbms_nl2sql_acid_and_json_db(tmp_path: Path, monkeypatch: pytest.MonkeyPatch) -> None:
    db_file = tmp_path / "test_dbms.db"
    json_file = tmp_path / "test_dbms.json"
    monkeypatch.setattr("app.services.sql_engine.DB_FILE", db_file)
    monkeypatch.setattr("app.database.json_db.DB_JSON_PATH", json_file)
    init_and_seed(db_file)
    init_json_db(json_file)

    with TestClient(app) as client:
        assert client.get("/api/health").status_code == 200
        res = client.post("/api/nl2sql", json={"prompt": "Show top student total spending"})
        assert res.status_code == 200
        assert res.json()["row_count"] == 4
        qid = res.json()["query_id"]

        bad = client.post("/api/sql/execute", json={"sql": "DROP TABLE students;"})
        assert bad.status_code == 400

        acid = client.post("/api/acid/demo")
        assert acid.status_code == 200
        assert acid.json()["atomicity_preserved"] is True

        db = client.get("/api/db").json()
        assert any(x["id"] == qid for x in db["collections"]["queries"])
        assert client.delete(f"/api/db/queries/{qid}").status_code == 200
