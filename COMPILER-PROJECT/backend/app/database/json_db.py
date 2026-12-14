"""Thread-safe persistent JSON database for PromptShield Compiler."""

from __future__ import annotations

import json
import threading
from pathlib import Path
from typing import Any

DATA_DIR = Path(__file__).resolve().parent.parent.parent / "data"
DB_JSON_PATH = DATA_DIR / "promptshield_compiler_db.json"
_LOCK = threading.Lock()


def _read(path: Path | None = None) -> dict[str, list[dict[str, Any]]]:
    p = path or DB_JSON_PATH
    if not p.exists():
        return {"compilations": []}
    try:
        return {"compilations": list(json.loads(p.read_text(encoding="utf-8")).get("compilations", []))}
    except Exception:
        return {"compilations": []}


def _write(store: dict[str, list[dict[str, Any]]], path: Path | None = None) -> None:
    p = path or DB_JSON_PATH
    p.parent.mkdir(parents=True, exist_ok=True)
    p.write_text(json.dumps(store, indent=2), encoding="utf-8")


def init_json_db(path: Path | None = None) -> None:
    with _LOCK:
        p = path or DB_JSON_PATH
        if not p.exists():
            _write({"compilations": []}, p)


def insert_compilation(rec: dict[str, Any], path: Path | None = None) -> None:
    with _LOCK:
        store = _read(path)
        store["compilations"].insert(0, rec)
        store["compilations"] = store["compilations"][:100]
        _write(store, path)


def list_compilations(limit: int = 30, path: Path | None = None) -> list[dict[str, Any]]:
    with _LOCK:
        return _read(path)["compilations"][:limit]


def delete_compilation(record_id: str, path: Path | None = None) -> bool:
    with _LOCK:
        store = _read(path)
        before = len(store["compilations"])
        store["compilations"] = [x for x in store["compilations"] if x.get("id") != record_id]
        if len(store["compilations"]) == before:
            return False
        _write(store, path)
        return True


def export_store(path: Path | None = None) -> dict[str, Any]:
    with _LOCK:
        return {"engine": "PromptShield-Compiler-JSON-DB", "file": str(path or DB_JSON_PATH), "collections": _read(path)}