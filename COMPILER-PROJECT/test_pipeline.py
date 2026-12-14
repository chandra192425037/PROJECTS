"""End-to-end tests for PromptShield Compiler (COMPILER-PROJECT)."""

from pathlib import Path
import sys

import pytest
from fastapi.testclient import TestClient

ROOT = Path(__file__).resolve().parent
sys.path.insert(0, str(ROOT / "backend"))

from app.database.json_db import init_json_db
from app.main import app


def test_compiler_taint_tac_and_json_db(tmp_path: Path, monkeypatch: pytest.MonkeyPatch) -> None:
    db_file = tmp_path / "cmp_test.json"
    monkeypatch.setattr("app.database.json_db.DB_JSON_PATH", db_file)
    init_json_db(db_file)

    with TestClient(app) as client:
        assert client.get("/api/health").status_code == 200
        unsafe = client.post("/api/compile", json={"source": "let q = user_input;\nlet n = 4 + 8;\nsink(q);"})
        assert unsafe.status_code == 200
        assert unsafe.json()["security_passed"] is False
        cid = unsafe.json()["compile_id"]

        db = client.get("/api/db").json()
        assert any(x["id"] == cid for x in db["collections"]["compilations"])
        assert client.delete(f"/api/db/compilations/{cid}").status_code == 200