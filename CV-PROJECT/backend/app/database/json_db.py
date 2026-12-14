"""Thread-safe persistent JSON database for RoadGuard Vision 2025."""

from __future__ import annotations

import json
import threading
from pathlib import Path
from typing import Any

DATA_DIR = Path(__file__).resolve().parent.parent.parent / "data"
DB_JSON_PATH = DATA_DIR / "roadguard_cv_db.json"
_LOCK = threading.Lock()


def _read(path: Path | None = None) -> dict[str, list[dict[str, Any]]]:
    p = path or DB_JSON_PATH
    if not p.exists():
        return {"inspections": []}
    try:
        return {"inspections": list(json.loads(p.read_text(encoding="utf-8")).get("inspections", []))}
    except Exception:
        return {"inspections": []}


def _write(store: dict[str, list[dict[str, Any]]], path: Path | None = None) -> None:
    p = path or DB_JSON_PATH
    p.parent.mkdir(parents=True, exist_ok=True)
    p.write_text(json.dumps(store, indent=2), encoding="utf-8")


def init_json_db(path: Path | None = None) -> None:
    with _LOCK:
        p = path or DB_JSON_PATH
        if not p.exists():
            _write({"inspections": []}, p)


def insert_inspection(rec: dict[str, Any], path: Path | None = None) -> None:
    with _LOCK:
        store = _read(path)
        store["inspections"].insert(0, rec)
        store["inspections"] = store["inspections"][:150]
        _write(store, path)


def list_inspections(limit: int = 50, path: Path | None = None) -> list[dict[str, Any]]:
    with _LOCK:
        return _read(path)["inspections"][:limit]


def delete_inspection(record_id: str, path: Path | None = None) -> bool:
    with _LOCK:
        store = _read(path)
        before = len(store["inspections"])
        store["inspections"] = [x for x in store["inspections"] if x.get("id") != record_id]
        if len(store["inspections"]) == before:
            return False
        _write(store, path)
        return True


def export_store(path: Path | None = None) -> dict[str, Any]:
    with _LOCK:
        return {"engine": "RoadGuard-CV-JSON-DB", "file": str(path or DB_JSON_PATH), "collections": _read(path)}
