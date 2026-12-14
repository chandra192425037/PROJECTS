"""End-to-end tests for NetSentinel AI (CN-PROJECT)."""

from pathlib import Path
import sys

import pytest
from fastapi.testclient import TestClient

ROOT = Path(__file__).resolve().parent
sys.path.insert(0, str(ROOT / "backend"))

from app.database.json_db import init_json_db
from app.main import app


def test_cn_flow_cidr_ospf_and_json_db(tmp_path: Path, monkeypatch: pytest.MonkeyPatch) -> None:
    db_file = tmp_path / "cn_test.json"
    monkeypatch.setattr("app.database.json_db.DB_JSON_PATH", db_file)
    init_json_db(db_file)

    with TestClient(app) as client:
        assert client.get("/api/health").status_code == 200
        mal = client.post("/api/network/analyze", json={"pkt_rate_pps": 900, "avg_pkt_bytes": 90, "tls_entropy": 7.9, "dst_port_entropy": 3.5, "syn_ratio": 0.9, "cidr": "10.24.0.0/26"})
        assert mal.status_code == 200
        assert mal.json()["flow_verdict"]["verdict"] == "MALICIOUS_FLOW"
        fid = mal.json()["flow_id"]

        db = client.get("/api/db").json()
        assert any(x["id"] == fid for x in db["collections"]["flows"])
        assert client.delete(f"/api/db/flows/{fid}").status_code == 200
