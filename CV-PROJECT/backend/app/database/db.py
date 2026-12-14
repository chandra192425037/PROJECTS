"""SQLite persistence for RoadGuard Vision 2025."""

from __future__ import annotations

import json
import sqlite3
from pathlib import Path
from typing import Any

DB_FILE = Path(__file__).resolve().parent.parent.parent / "roadguard_cv.db"


def get_conn(db_path: Path | None = None) -> sqlite3.Connection:
    conn = sqlite3.connect(str(db_path or DB_FILE), check_same_thread=False)
    conn.row_factory = sqlite3.Row
    return conn


def init_db(db_path: Path | None = None) -> None:
    conn = get_conn(db_path)
    try:
        conn.executescript(
            """
            CREATE TABLE IF NOT EXISTS inspections (
                id TEXT PRIMARY KEY,
                scene_name TEXT NOT NULL,
                weather_mode TEXT NOT NULL,
                detection_count INTEGER NOT NULL,
                hazard_score REAL NOT NULL,
                latency_ms REAL NOT NULL,
                detections_json TEXT NOT NULL,
                created_at TEXT NOT NULL
            );
            """
        )
        conn.commit()
    finally:
        conn.close()


def insert_inspection(rec: dict[str, Any], db_path: Path | None = None) -> None:
    conn = get_conn(db_path)
    try:
        conn.execute(
            """
            INSERT INTO inspections (
                id, scene_name, weather_mode, detection_count,
                hazard_score, latency_ms, detections_json, created_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
            """,
            (
                rec["id"],
                rec["scene_name"],
                rec["weather_mode"],
                rec["detection_count"],
                rec["hazard_score"],
                rec["latency_ms"],
                json.dumps(rec["detections"]),
                rec["created_at"],
            ),
        )
        conn.commit()
    finally:
        conn.close()


def list_inspections(limit: int = 30, db_path: Path | None = None) -> list[dict[str, Any]]:
    conn = get_conn(db_path)
    try:
        rows = conn.execute(
            "SELECT * FROM inspections ORDER BY created_at DESC LIMIT ?", (limit,)
        ).fetchall()
        out = []
        for r in rows:
            item = dict(r)
            item["detections"] = json.loads(item.pop("detections_json"))
            out.append(item)
        return out
    finally:
        conn.close()
