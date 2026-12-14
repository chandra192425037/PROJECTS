"""DisasterMesh Cloud AI — FastAPI Backend with Persistent JSON Database."""

from __future__ import annotations

import datetime
import uuid
from contextlib import asynccontextmanager
from pathlib import Path
from typing import Any

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from .routers.workbench_router import router as workbench_router
from pydantic import BaseModel, Field

from .database.json_db import delete_record, export_store, init_json_db, insert_record, list_records
from .services.autoscaler import run_scaling_benchmark
from .services.dispatcher import RegionOrchestrator
from .services.severity_ml import score_incident

orchestrator = RegionOrchestrator()


def _seed_if_empty() -> None:
    if list_records("incidents", limit=1):
        return
    samples = [
        {
            "title": "Ennore Coastal Storm Surge & Substation Flood",
            "zone": "North Chennai Coast",
            "disaster_type": "cyclone",
            "population_impacted": 18500,
            "telemetry": {
                "disaster_type": "cyclone",
                "rainfall_mm_hr": 108.0,
                "wind_kmh": 132.0,
                "water_level_m": 2.1,
                "power_grid_outage": 1.0,
                "comms_degradation": 64.0,
                "medical_sos_ratio": 0.48,
                "vulnerable_population_norm": 0.85,
            },
        },
        {
            "title": "Chembarambakkam Feeder Canal Overflow Alert",
            "zone": "West Basin Corridor",
            "disaster_type": "flash_flood",
            "population_impacted": 7200,
            "telemetry": {
                "disaster_type": "flash_flood",
                "rainfall_mm_hr": 84.0,
                "wind_kmh": 48.0,
                "water_level_m": 1.7,
                "power_grid_outage": 0.0,
                "comms_degradation": 32.0,
                "medical_sos_ratio": 0.28,
                "vulnerable_population_norm": 0.60,
            },
        },
        {
            "title": "Manali Industrial Grid Harmonic Cascade",
            "zone": "North Metro Substation",
            "disaster_type": "grid_blackout",
            "population_impacted": 14100,
            "telemetry": {
                "disaster_type": "grid_blackout",
                "rainfall_mm_hr": 18.0,
                "wind_kmh": 28.0,
                "water_level_m": 0.2,
                "power_grid_outage": 1.0,
                "comms_degradation": 52.0,
                "medical_sos_ratio": 0.34,
                "vulnerable_population_norm": 0.72,
            },
        },
    ]
    for idx, item in enumerate(samples):
        triage = score_incident(item["telemetry"])
        route = orchestrator.select_best_region()
        insert_record(
            "incidents",
            {
                "id": f"INC-2025-00{idx + 1}",
                "title": item["title"],
                "zone": item["zone"],
                "disaster_type": item["disaster_type"],
                "severity_score": triage.severity_score,
                "priority": triage.priority,
                "assigned_region": route["selected_region"],
                "population_impacted": item["population_impacted"],
                "telemetry": item["telemetry"],
                "attributions": triage.attributions,
                "status": "DISPATCHED",
                "created_at": datetime.datetime.now(datetime.timezone.utc).isoformat(),
            },
        )


@asynccontextmanager
async def lifespan(app: FastAPI):
    init_json_db()
    _seed_if_empty()
    yield


app = FastAPI(
    title="DisasterMesh Cloud AI API",
    description="2025 Multi-Region Disaster Response, ML Incident Triage & Predictive Cloud Auto-Scaling Platform",
    version="2.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class TriageRequest(BaseModel):
    title: str = Field(..., min_length=3, max_length=160)
    zone: str = Field(..., min_length=2, max_length=100)
    disaster_type: str = Field(default="flash_flood")
    population_impacted: int = Field(default=1200, ge=1)
    rainfall_mm_hr: float = Field(default=65.0, ge=0.0)
    wind_kmh: float = Field(default=55.0, ge=0.0)
    water_level_m: float = Field(default=1.2, ge=0.0)
    power_grid_outage: float = Field(default=0.0, ge=0.0, le=1.0)
    comms_degradation: float = Field(default=25.0, ge=0.0, le=100.0)
    medical_sos_ratio: float = Field(default=0.3, ge=0.0, le=1.0)
    vulnerable_population_norm: float = Field(default=0.5, ge=0.0, le=1.0)
    prefer_low_carbon: bool = Field(default=False)


class BenchmarkRequest(BaseModel):
    workload_profile: str = Field(default="flash_flood_sos")
    peak_rps: int = Field(default=2400, ge=300, le=50000)
    pod_capacity_rps: int = Field(default=180, ge=50, le=2000)


class RegionStatusRequest(BaseModel):
    status: str


@app.get("/api/health")
def health() -> dict[str, Any]:
    return {
        "status": "healthy",
        "service": "DisasterMesh-Cloud-AI",
        "course": "CSA1502 Cloud Computing",
        "storage": "JSON Document Store (disastermesh_db.json)",
        "author": "G Chandravardhan Reddy (192425037)",
    }


@app.get("/api/overview")
def overview() -> dict[str, Any]:
    incidents = list_records("incidents", limit=50)
    regions = orchestrator.list_regions()
    benchmarks = list_records("benchmarks", limit=10)
    critical = sum(1 for i in incidents if i["priority"] == "CRITICAL")
    healthy_regions = sum(1 for r in regions if r["status"] == "HEALTHY")
    avg_severity = round(sum(i["severity_score"] for i in incidents) / max(1, len(incidents)), 1)
    return {
        "total_incidents": len(incidents),
        "critical_incidents": critical,
        "avg_severity_score": avg_severity,
        "healthy_regions": healthy_regions,
        "total_regions": len(regions),
        "recent_incidents": incidents[:12],
        "recent_benchmarks": benchmarks,
        "regions": regions,
    }


@app.get("/api/incidents")
def get_incidents() -> dict[str, Any]:
    return {"incidents": list_records("incidents", limit=100)}


@app.post("/api/triage")
def triage_and_dispatch(req: TriageRequest) -> dict[str, Any]:
    telemetry = req.model_dump()
    triage = score_incident(telemetry)
    try:
        route = orchestrator.select_best_region(prefer_low_carbon=req.prefer_low_carbon)
    except RuntimeError as exc:
        raise HTTPException(status_code=503, detail=str(exc)) from exc

    record = {
        "id": f"INC-{uuid.uuid4().hex[:8].upper()}",
        "title": req.title,
        "zone": req.zone,
        "disaster_type": req.disaster_type,
        "severity_score": triage.severity_score,
        "priority": triage.priority,
        "assigned_region": route["selected_region"],
        "population_impacted": req.population_impacted,
        "telemetry": telemetry,
        "attributions": triage.attributions,
        "status": "DISPATCHED",
        "created_at": datetime.datetime.now(datetime.timezone.utc).isoformat(),
    }
    insert_record("incidents", record)
    return {
        "incident": record,
        "recommended_units": triage.recommended_units,
        "rationale": triage.rationale,
        "routing": route,
    }


@app.get("/api/regions")
def get_regions() -> dict[str, Any]:
    return {"regions": orchestrator.list_regions()}


@app.post("/api/regions/{region_id}/status")
def update_region_status(region_id: str, body: RegionStatusRequest) -> dict[str, Any]:
    try:
        updated = orchestrator.set_region_status(region_id, body.status)
    except KeyError as exc:
        raise HTTPException(status_code=404, detail=str(exc)) from exc
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    return {"region": updated, "regions": orchestrator.list_regions()}


@app.post("/api/autoscale/benchmark")
def run_autoscale(req: BenchmarkRequest) -> dict[str, Any]:
    result = run_scaling_benchmark(
        profile=req.workload_profile,
        peak_rps=req.peak_rps,
        pod_capacity_rps=req.pod_capacity_rps,
    )
    record = {
        "id": f"BENCH-{uuid.uuid4().hex[:8].upper()}",
        "workload_profile": result["workload_profile"],
        "peak_rps": result["peak_rps"],
        "results": result["results"],
        "winner_policy": result["winner_policy"],
        "sla_improvement_pct": result["sla_improvement_pct"],
        "created_at": datetime.datetime.now(datetime.timezone.utc).isoformat(),
    }
    insert_record("benchmarks", record)
    return result


@app.get("/api/db")
def get_json_db() -> dict[str, Any]:
    return export_store()


@app.delete("/api/db/{collection}/{record_id}")
def remove_json_record(collection: str, record_id: str) -> dict[str, Any]:
    if collection not in {"incidents", "benchmarks"}:
        raise HTTPException(status_code=400, detail="Invalid collection")
    ok = delete_record(collection, record_id)
    if not ok:
        raise HTTPException(status_code=404, detail="Record not found")
    return {"deleted": record_id, "collection": collection}


app.include_router(workbench_router)

_DIST_DIR = Path(__file__).resolve().parent.parent.parent / "frontend" / "dist"
if _DIST_DIR.exists():
    app.mount("/", StaticFiles(directory=str(_DIST_DIR), html=True), name="spa")
