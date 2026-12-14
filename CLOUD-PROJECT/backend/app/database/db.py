"""SQLite persistence layer for DisasterMesh Cloud AI."""

from __future__ import annotations

import json
import sqlite3
from pathlib import Path
from typing import Any

DB_FILE = Path(__file__).resolve().parent.parent.parent / "disastermesh.db"


def get_conn(db_path: Path | None = None) -> sqlite3.Connection:
    target = db_path or DB_FILE
    conn = sqlite3.connect(str(target), check_same_thread=False)
    conn.row_factory = sqlite3.Row
    return conn


def init_db(db_path: Path | None = None) -> None:
    conn = get_conn(db_path)
    try:
        conn.executescript(
            """
            CREATE TABLE IF NOT EXISTS incidents (
                id TEXT PRIMARY KEY,
                title TEXT NOT NULL,
                zone TEXT NOT NULL,
                disaster_type TEXT NOT NULL,
                severity_score REAL NOT NULL,
                priority TEXT NOT NULL,
                assigned_region TEXT NOT NULL,
                population_impacted INTEGER NOT NULL,
                telemetry_json TEXT NOT NULL,
                attributions_json TEXT NOT NULL,
                status TEXT NOT NULL,
                created_at TEXT NOT NULL
            );

            CREATE TABLE IF NOT EXISTS benchmark_runs (
                id TEXT PRIMARY KEY,
                workload_profile TEXT NOT NULL,
                peak_rps INTEGER NOT NULL,
                results_json TEXT NOT NULL,
                winner_policy TEXT NOT NULL,
                sla_improvement_pct REAL NOT NULL,
                created_at TEXT NOT NULL
            );
            """
        )
        conn.commit()
    finally:
        conn.close()


def insert_incident(record: dict[str, Any], db_path: Path | None = None) -> None:
    conn = get_conn(db_path)
    try:
        conn.execute(
            """
            INSERT INTO incidents (
                id, title, zone, disaster_type, severity_score, priority,
                assigned_region, population_impacted, telemetry_json,
                attributions_json, status, created_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """,
            (
                record["id"],
                record["title"],
                record["zone"],
                record["disaster_type"],
                record["severity_score"],
                record["priority"],
                record["assigned_region"],
                record["population_impacted"],
                json.dumps(record["telemetry"]),
                json.dumps(record["attributions"]),
                record["status"],
                record["created_at"],
            ),
        )
        conn.commit()
    finally:
        conn.close()


def list_incidents(limit: int = 50, db_path: Path | None = None) -> list[dict[str, Any]]:
    conn = get_conn(db_path)
    try:
        rows = conn.execute(
            "SELECT * FROM incidents ORDER BY created_at DESC LIMIT ?", (limit,)
        ).fetchall()
        out = []
        for r in rows:
            item = dict(r)
            item["telemetry"] = json.loads(item.pop("telemetry_json"))
            item["attributions"] = json.loads(item.pop("attributions_json"))
            out.append(item)
        return out
    finally:
        conn.close()


def insert_benchmark(record: dict[str, Any], db_path: Path | None = None) -> None:
    conn = get_conn(db_path)
    try:
        conn.execute(
            """
            INSERT INTO benchmark_runs (
                id, workload_profile, peak_rps, results_json,
                winner_policy, sla_improvement_pct, created_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?)
            """,
            (
                record["id"],
                record["workload_profile"],
                record["peak_rps"],
                json.dumps(record["results"]),
                record["winner_policy"],
                record["sla_improvement_pct"],
                record["created_at"],
            ),
        )
        conn.commit()
    finally:
        conn.close()


def list_benchmarks(limit: int = 20, db_path: Path | None = None) -> list[dict[str, Any]]:
    conn = get_conn(db_path)
    try:
        rows = conn.execute(
            "SELECT * FROM benchmark_runs ORDER BY created_at DESC LIMIT ?", (limit,)
        ).fetchall()
        out = []
        for r in rows:
            item = dict(r)
            item["results"] = json.loads(item.pop("results_json"))
            out.append(item)
        return out
    finally:
        conn.close()
