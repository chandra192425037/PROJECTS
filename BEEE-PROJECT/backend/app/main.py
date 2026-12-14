"""MicrogridSense BEEE — FastAPI Backend with JSON Telemetry Store."""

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

from .database.json_db import delete_telemetry, export_store, init_json_db, insert_telemetry, list_telemetry
from .services.circuit_ml import PowerFaultClassifier, decode_resistor, star_to_delta

clf = PowerFaultClassifier()


@asynccontextmanager
async def lifespan(app: FastAPI):
    init_json_db()
    if not list_telemetry(limit=1):
        fault = clf.predict_fault(230.0, 4.5, 2.3, 50.0, 35.0)
        insert_telemetry({"id": "BEEE-SEED-2025", "voltage_rms": 230.0, "status": fault["status"], "fault_probability_pct": fault["fault_probability_pct"], "real_power_w": fault["real_power_w"], "created_at": datetime.datetime.now(datetime.timezone.utc).isoformat()})
    yield


app = FastAPI(
    title="MicrogridSense BEEE API",
    description="EEA0116 BEEE — 3D Harmonic Microgrid Wave, ML Fault Classifier, Circuit Solver & JSON DB",
    version="2.0.0",
    lifespan=lifespan,
)

app.add_middleware(CORSMiddleware, allow_origins=["*"], allow_credentials=True, allow_methods=["*"], allow_headers=["*"])


class TelemetryReq(BaseModel):
    voltage_rms: float = Field(default=230.0, ge=50.0, le=450.0)
    current_amp: float = Field(default=4.5, ge=0.1, le=100.0)
    thd_pct: float = Field(default=2.3, ge=0.0, le=60.0)
    esp32_noise_db: float = Field(default=50.0, ge=20.0, le=130.0)
    temp_c: float = Field(default=35.0, ge=-10.0, le=150.0)
    band1: str = "brown"
    band2: str = "black"
    multiplier: str = "red"
    tolerance: str = "gold"
    ra: float = 10.0
    rb: float = 20.0
    rc: float = 30.0


@app.get("/api/health")
def health() -> dict[str, Any]:
    return {"status": "healthy", "service": "MicrogridSense-BEEE", "storage": "microgridsense_beee_db.json", "course": "EEA0116 BEEE", "author": "G Chandravardhan Reddy (192425037)"}


@app.post("/api/circuit/analyze")
def analyze(req: TelemetryReq) -> dict[str, Any]:
    fault = clf.predict_fault(req.voltage_rms, req.current_amp, req.thd_pct, req.esp32_noise_db, req.temp_c)
    try:
        resistor = decode_resistor(req.band1, req.band2, req.multiplier, req.tolerance)
    except KeyError as exc:
        raise HTTPException(status_code=400, detail=f"Invalid resistor band: {exc}") from exc
    delta = star_to_delta(req.ra, req.rb, req.rc)
    rec = {
        "id": f"BEEE-{uuid.uuid4().hex[:8].upper()}",
        "voltage_rms": req.voltage_rms,
        "status": fault["status"],
        "fault_probability_pct": fault["fault_probability_pct"],
        "real_power_w": fault["real_power_w"],
        "created_at": datetime.datetime.now(datetime.timezone.utc).isoformat(),
    }
    insert_telemetry(rec)
    return {"telemetry_id": rec["id"], "telemetry_fault": fault, "resistor": resistor, "star_delta": delta}


@app.get("/api/db")
def get_db() -> dict[str, Any]:
    return export_store()


@app.delete("/api/db/telemetry/{record_id}")
def remove_tel(record_id: str) -> dict[str, Any]:
    if not delete_telemetry(record_id):
        raise HTTPException(status_code=404, detail="Not found")
    return {"deleted": record_id}


app.include_router(workbench_router)

_DIST_DIR = Path(__file__).resolve().parent.parent.parent / "frontend" / "dist"
if _DIST_DIR.exists():
    app.mount("/", StaticFiles(directory=str(_DIST_DIR), html=True), name="spa")