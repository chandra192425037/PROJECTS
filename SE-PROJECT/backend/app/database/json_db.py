"""Thread-safe persistent JSON database for ReleaseGuard SE."""

from __future__ import annotations

import json
import threading
from pathlib import Path
from typing import Any

DATA_DIR = Path(__file__).resolve().parent.parent.parent / "data"
DB_JSON_PATH = DATA_DIR / "releaseguard_se_db.json"
_LOCK = threading.Lock()


def _read(path: Path | None = None) -> dict[str, list[dict[str, Any]]]:
    p = path or DB_JSON_PATH
    if not p.exists():
        return {"releases": []}
    try:
        return {"releases": list(json.loads(p.read_text(encoding="utf-8")).get("releases", []))}
    except Exception:
        return {"releases": []}


def _write(store: dict[str, list[dict[str, Any]]], path: Path | None = None) -> None:
    p = path or DB_JSON_PATH
    p.parent.mkdir(parents=True, exist_ok=True)
    p.write_text(json.dumps(store, indent=2), encoding="utf-8")


def init_json_db(path: Path | None = None) -> None:
    with _LOCK:
        p = path or DB_JSON_PATH
        if not p.exists():
            _write({"releases": []}, p)


def insert_release(rec: dict[str, Any], path: Path | None = None) -> None:
    with _LOCK:
        store = _read(path)
        store["releases"].insert(0, rec)
        store["releases"] = store["releases"][:100]
        _write(store, path)


def list_releases(limit: int = 30, path: Path | None = None) -> list[dict[str, Any]]:
    with _LOCK:
        return _read(path)["releases"][:limit]


def delete_release(record_id: str, path: Path | None = None) -> bool:
    with _LOCK:
        store = _read(path)
        before = len(store["releases"])
        store["releases"] = [x for x in store["releases"] if x.get("id") != record_id]
        if len(store["releases"]) == before:
            return False
        _write(store, path)
        return True


def export_store(path: Path | None = None) -> dict[str, Any]:
    with _LOCK:
        return {"engine": "ReleaseGuard-SE-JSON-DB", "file": str(path or DB_JSON_PATH), "collections": _read(path)}
