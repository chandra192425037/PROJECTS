"""Thread-safe persistent JSON database for DisasterMesh Cloud AI."""

from __future__ import annotations

import json
import threading
from pathlib import Path
from typing import Any

DATA_DIR = Path(__file__).resolve().parent.parent.parent / "data"
DB_JSON_PATH = DATA_DIR / "disastermesh_db.json"
_LOCK = threading.Lock()


def _default_store() -> dict[str, list[dict[str, Any]]]:
    return {"incidents": [], "benchmarks": []}


def _read_store(path: Path | None = None) -> dict[str, list[dict[str, Any]]]:
    target = path or DB_JSON_PATH
    if not target.exists():
        return _default_store()
    try:
        data = json.loads(target.read_text(encoding="utf-8"))
        if isinstance(data, dict):
            return {
                "incidents": list(data.get("incidents", [])),
                "benchmarks": list(data.get("benchmarks", [])),
            }
    except Exception:
        pass
    return _default_store()


def _write_store(store: dict[str, list[dict[str, Any]]], path: Path | None = None) -> None:
    target = path or DB_JSON_PATH
    target.parent.mkdir(parents=True, exist_ok=True)
    target.write_text(json.dumps(store, indent=2), encoding="utf-8")


def init_json_db(path: Path | None = None) -> None:
    with _LOCK:
        target = path or DB_JSON_PATH
        if not target.exists():
            _write_store(_default_store(), target)


def insert_record(collection: str, record: dict[str, Any], path: Path | None = None) -> None:
    with _LOCK:
        store = _read_store(path)
        items = store.setdefault(collection, [])
        items.insert(0, record)
        store[collection] = items[:200]
        _write_store(store, path)


def list_records(collection: str, limit: int = 50, path: Path | None = None) -> list[dict[str, Any]]:
    with _LOCK:
        store = _read_store(path)
        return store.get(collection, [])[:limit]


def delete_record(collection: str, record_id: str, path: Path | None = None) -> bool:
    with _LOCK:
        store = _read_store(path)
        items = store.get(collection, [])
        new_items = [x for x in items if x.get("id") != record_id]
        if len(new_items) == len(items):
            return False
        store[collection] = new_items
        _write_store(store, path)
        return True


def export_store(path: Path | None = None) -> dict[str, Any]:
    with _LOCK:
        store = _read_store(path)
        return {"engine": "DisasterMesh-JSON-DB", "file": str(path or DB_JSON_PATH), "collections": store}
