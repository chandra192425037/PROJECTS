"""End-to-end tests for RoadGuard Vision 2025 (CV-PROJECT)."""

import io
from pathlib import Path
import sys

import pytest
from fastapi.testclient import TestClient
from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parent
sys.path.insert(0, str(ROOT / "backend"))

from app.database.json_db import init_json_db
from app.main import app


def test_cv_scene_upload_and_json_db(tmp_path: Path, monkeypatch: pytest.MonkeyPatch) -> None:
    db_file = tmp_path / "cv_test.json"
    monkeypatch.setattr("app.database.json_db.DB_JSON_PATH", db_file)
    init_json_db(db_file)

    with TestClient(app) as client:
        assert client.get("/api/health").status_code == 200
        res = client.post("/api/detect/scene", json={"scene_type": "highway_hazard", "weather": "clear", "confidence_thresh": 0.4})
        assert res.status_code == 200
        body = res.json()
        assert body["detection_count"] >= 2
        insp_id = body["inspection_id"]

        im = Image.new("RGB", (640, 360), (35, 40, 45))
        ImageDraw.Draw(im).rectangle([120, 175, 250, 260], fill=(220, 50, 50))
        buf = io.BytesIO()
        im.save(buf, format="PNG")
        up = client.post("/api/detect/upload", files={"file": ("frame.png", buf.getvalue(), "image/png")})
        assert up.status_code == 200

        db = client.get("/api/db").json()
        assert any(x["id"] == insp_id for x in db["collections"]["inspections"])
        assert client.delete(f"/api/db/inspections/{insp_id}").status_code == 200
