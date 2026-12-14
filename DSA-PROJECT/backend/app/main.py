"""GridBalance DSA — FastAPI Backend with Persistent JSON Database."""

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

from .database.json_db import delete_run, export_store, init_json_db, insert_run, list_runs
from .services.grid_algorithms import (
    DEFAULT_EDGES,
    DEFAULT_NODES,
    benchmark_grid_scaling,
    dijkstra_min_loss_path,
    knapsack_peak_shave,
    max_flow_grid,
)


@asynccontextmanager
async def lifespan(app: FastAPI):
    init_json_db()
    if not list_runs(limit=1):
        p = dijkstra_min_loss_path(DEFAULT_EDGES, "SOLAR_NORTH", "HOSPITAL_HUB")
        mf = max_flow_grid(DEFAULT_NODES, DEFAULT_EDGES)
        insert_run(
            {
                "id": "DSA-SEED-2025",
                "source": "SOLAR_NORTH",
                "target": "HOSPITAL_HUB",
                "path": p["path"],
                "loss_pct": p["total_loss_pct"],
                "max_flow_mw": mf["max_deliverable_mw"],
                "created_at": datetime.datetime.now(datetime.timezone.utc).isoformat(),
            }
        )
    yield


app = FastAPI(
    title="GridBalance DSA API",
    description="CSA0605/CSA03 DSA — 3D Smart Power Grid Load Balancer, Max-Flow & JSON DB",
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


class RouteReq(BaseModel):
    source: str = "SOLAR_NORTH"
    target: str = "HOSPITAL_HUB"
    solar_supply_mw: int = Field(default=140, ge=10, le=500)
    wind_supply_mw: int = Field(default=110, ge=10, le=500)


class KnapsackReq(BaseModel):
    available_mw: int = Field(default=150, ge=10, le=1000)


@app.get("/api/health")
def health() -> dict[str, Any]:
    return {"status": "healthy", "service": "GridBalance-DSA", "storage": "gridbalance_dsa_db.json", "course": "CSA0605 / CSA03 DSA", "author": "G Chandravardhan Reddy (192425037)"}


@app.post("/api/grid/analyze")
def analyze_grid(req: RouteReq) -> dict[str, Any]:
    nodes = [dict(n) for n in DEFAULT_NODES]
    nodes[0]["supply_mw"] = req.solar_supply_mw
    nodes[1]["supply_mw"] = req.wind_supply_mw
    path_res = dijkstra_min_loss_path(DEFAULT_EDGES, req.source, req.target)
    flow_res = max_flow_grid(nodes, DEFAULT_EDGES)
    rec = {
        "id": f"DSA-{uuid.uuid4().hex[:8].upper()}",
        "source": req.source,
        "target": req.target,
        "path": path_res["path"],
        "loss_pct": path_res["total_loss_pct"],
        "max_flow_mw": flow_res["max_deliverable_mw"],
        "created_at": datetime.datetime.now(datetime.timezone.utc).isoformat(),
    }
    insert_run(rec)
    return {"run_id": rec["id"], "nodes": nodes, "edges": DEFAULT_EDGES, "min_loss_route": path_res, "max_flow": flow_res}


@app.post("/api/grid/knapsack")
def optimize_loads(req: KnapsackReq) -> dict[str, Any]:
    loads = [
        {"id": "ICU_MICROGRID", "mw": 45, "priority_value": 100},
        {"id": "WATER_TREATMENT", "mw": 40, "priority_value": 85},
        {"id": "METRO_TRACTION", "mw": 55, "priority_value": 80},
        {"id": "EV_FAST_CHARGERS", "mw": 50, "priority_value": 52},
        {"id": "CAMPUS_HVAC", "mw": 30, "priority_value": 40},
        {"id": "STREET_SMART_LIGHTS", "mw": 20, "priority_value": 60},
    ]
    return knapsack_peak_shave(loads, req.available_mw)


@app.get("/api/benchmark")
def benchmark() -> dict[str, Any]:
    return {"scaling": benchmark_grid_scaling()}


@app.get("/api/db")
def get_db() -> dict[str, Any]:
    return export_store()


@app.delete("/api/db/runs/{record_id}")
def remove_run(record_id: str) -> dict[str, Any]:
    if not delete_run(record_id):
        raise HTTPException(status_code=404, detail="Not found")
    return {"deleted": record_id}


app.include_router(workbench_router)

_DIST_DIR = Path(__file__).resolve().parent.parent.parent / "frontend" / "dist"
if _DIST_DIR.exists():
    app.mount("/", StaticFiles(directory=str(_DIST_DIR), html=True), name="spa")
