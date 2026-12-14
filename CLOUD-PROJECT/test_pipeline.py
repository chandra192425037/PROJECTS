"""End-to-end tests for DisasterMesh Cloud AI (CLOUD-PROJECT)."""

from pathlib import Path
import sys

import pytest
from fastapi.testclient import TestClient

ROOT = Path(__file__).resolve().parent
sys.path.insert(0, str(ROOT / "backend"))

from app.database.json_db import init_json_db
from app.main import app, orchestrator
from app.services.autoscaler import run_scaling_benchmark
from app.services.severity_ml import score_incident


def test_severity_monotonicity() -> None:
    low = score_incident(
        {
            "disaster_type": "heatwave",
            "rainfall_mm_hr": 0.0,
            "wind_kmh": 15.0,
            "water_level_m": 0.0,
            "power_grid_outage": 0.0,
            "comms_degradation": 5.0,
            "medical_sos_ratio": 0.05,
            "vulnerable_population_norm": 0.2,
        }
    )
    high = score_incident(
        {
            "disaster_type": "cyclone",
            "rainfall_mm_hr": 135.0,
            "wind_kmh": 155.0,
            "water_level_m": 2.9,
            "power_grid_outage": 1.0,
            "comms_degradation": 85.0,
            "medical_sos_ratio": 0.72,
            "vulnerable_population_norm": 0.95,
        }
    )
    assert high.severity_score > low.severity_score
    assert high.priority == "CRITICAL"
    assert len(high.attributions) == 7


def test_predictive_autoscaler_beats_reactive_sla() -> None:
    bench = run_scaling_benchmark(profile="flash_flood_sos", peak_rps=3200, pod_capacity_rps=180)
    results = {r["policy"]: r for r in bench["results"]}
    reactive = results["Reactive HPA (CPU 70%)"]
    predictive = results["Predictive ML Auto-Scaler"]
    assert predictive["sla_violation_pct"] <= reactive["sla_violation_pct"]
    assert predictive["dropped_sos_requests"] <= reactive["dropped_sos_requests"]


def test_api_triage_failover_and_json_db(tmp_path: Path, monkeypatch: pytest.MonkeyPatch) -> None:
    db_file = tmp_path / "test_cloud.json"
    monkeypatch.setattr("app.database.json_db.DB_JSON_PATH", db_file)
    init_json_db(db_file)
    orchestrator.set_region_status("ap-south-1", "OFFLINE")
    try:
        with TestClient(app) as client:
            health = client.get("/api/health")
            assert health.status_code == 200

            triage = client.post(
                "/api/triage",
                json={
                    "title": "Substation Flooding Sector 4",
                    "zone": "Velachery",
                    "disaster_type": "flash_flood",
                    "population_impacted": 9400,
                    "rainfall_mm_hr": 115.0,
                    "water_level_m": 2.3,
                    "power_grid_outage": 1.0,
                    "comms_degradation": 55.0,
                    "medical_sos_ratio": 0.45,
                    "vulnerable_population_norm": 0.8,
                },
            )
            assert triage.status_code == 200
            body = triage.json()
            assert body["routing"]["failover_triggered"] is True
            inc_id = body["incident"]["id"]

            db_res = client.get("/api/db")
            assert db_res.status_code == 200
            assert any(x["id"] == inc_id for x in db_res.json()["collections"]["incidents"])

            del_res = client.delete(f"/api/db/incidents/{inc_id}")
            assert del_res.status_code == 200
    finally:
        orchestrator.set_region_status("ap-south-1", "HEALTHY")
