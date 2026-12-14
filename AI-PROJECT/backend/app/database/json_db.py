"""Thread-safe persistent JSON database for TriageMind Neuro-Symbolic AI."""

from __future__ import annotations

import json
import threading
from pathlib import Path
from typing import Any

DATA_DIR = Path(__file__).resolve().parent.parent.parent / "data"
DB_JSON_PATH = DATA_DIR / "triagemind_ai_db.json"
_LOCK = threading.Lock()


def _read(path: Path | None = None) -> dict[str, list[dict[str, Any]]]:
    p = path or DB_JSON_PATH
    if not p.exists():
        return {"cases": []}
    try:
        return {"cases": list(json.loads(p.read_text(encoding="utf-8")).get("cases", []))}
    except Exception:
        return {"cases": []}


def _write(store: dict[str, list[dict[str, Any]]], path: Path | None = None) -> None:
    p = path or DB_JSON_PATH
    p.parent.mkdir(parents=True, exist_ok=True)
    p.write_text(json.dumps(store, indent=2), encoding="utf-8")


def init_json_db(path: Path | None = None) -> None:
    with _LOCK:
        p = path or DB_JSON_PATH
        if not p.exists():
            _write({"cases": []}, p)


def insert_case(rec: dict[str, Any], path: Path | None = None) -> None:
    with _LOCK:
        store = _read(path)
        store["cases"].insert(0, rec)
        store["cases"] = store["cases"][:100]
        _write(store, path)


def list_cases(limit: int = 30, path: Path | None = None) -> list[dict[str, Any]]:
    with _LOCK:
        return _read(path)["cases"][:limit]


def delete_case(record_id: str, path: Path | None = None) -> bool:
    with _LOCK:
        store = _read(path)
        before = len(store["cases"])
        store["cases"] = [x for x in store["cases"] if x.get("id") != record_id]
        if len(store["cases"]) == before:
            return False
        _write(store, path)
        return True


def export_store(path: Path | None = None) -> dict[str, Any]:
    with _LOCK:
        return {"engine": "TriageMind-AI-JSON-DB", "file": str(path or DB_JSON_PATH), "collections": _read(path)}