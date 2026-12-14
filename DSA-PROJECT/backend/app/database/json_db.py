"""Thread-safe persistent JSON database for GridBalance DSA."""

from __future__ import annotations

import json
import threading
from pathlib import Path
from typing import Any

DATA_DIR = Path(__file__).resolve().parent.parent.parent / "data"
DB_JSON_PATH = DATA_DIR / "gridbalance_dsa_db.json"
_LOCK = threading.Lock()


def _read(path: Path | None = None) -> dict[str, list[dict[str, Any]]]:
    p = path or DB_JSON_PATH
    if not p.exists():
        return {"runs": []}
    try:
        return {"runs": list(json.loads(p.read_text(encoding="utf-8")).get("runs", []))}
    except Exception:
        return {"runs": []}


def _write(store: dict[str, list[dict[str, Any]]], path: Path | None = None) -> None:
    p = path or DB_JSON_PATH
    p.parent.mkdir(parents=True, exist_ok=True)
    p.write_text(json.dumps(store, indent=2), encoding="utf-8")


def init_json_db(path: Path | None = None) -> None:
    with _LOCK:
        p = path or DB_JSON_PATH
        if not p.exists():
            _write({"runs": []}, p)


def insert_run(rec: dict[str, Any], path: Path | None = None) -> None:
    with _LOCK:
        store = _read(path)
        store["runs"].insert(0, rec)
        store["runs"] = store["runs"][:100]
        _write(store, path)


def list_runs(limit: int = 30, path: Path | None = None) -> list[dict[str, Any]]:
    with _LOCK:
        return _read(path)["runs"][:limit]


def delete_run(record_id: str, path: Path | None = None) -> bool:
    with _LOCK:
        store = _read(path)
        before = len(store["runs"])
        store["runs"] = [x for x in store["runs"] if x.get("id") != record_id]
        if len(store["runs"]) == before:
            return False
        _write(store, path)
        return True


def export_store(path: Path | None = None) -> dict[str, Any]:
    with _LOCK:
        return {"engine": "GridBalance-DSA-JSON-DB", "file": str(path or DB_JSON_PATH), "collections": _read(path)}
