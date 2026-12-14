"""ClimaPulse FODS — FastAPI Backend with JSON Database."""

from __future__ import annotations

import datetime
import uuid
from contextlib import asynccontextmanager
from pathlib import Path
from typing import Any

from fastapi import FastAPI, File, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from .routers.workbench_router import router as workbench_router
from pydantic import BaseModel, Field

from .database.json_db import delete_forecast, export_store, init_json_db, insert_forecast, list_forecasts
from .services.climate_engine import generate_2025_weather_dataset, parse_csv_bytes, run_weather_benchmark


@asynccontextmanager
async def lifespan(app: FastAPI):
    init_json_db()
    if not list_forecasts(limit=1):
        res = run_weather_benchmark(generate_2025_weather_dataset(365), test_ratio=0.2)
        insert_forecast(
            {
                "id": "FODS-SEED-2025",
                "dataset": "Chennai Coastal Microclimate 2025",
                "rows": res["diagnostics"]["rows"],
                "best_model": res["best_model"],
                "results": res["results"],
                "created_at": datetime.datetime.now(datetime.timezone.utc).isoformat(),
            }
        )
    yield


app = FastAPI(
    title="ClimaPulse FODS API",
    description="DSA0402 Foundations of Data Science — 3D Monsoon Terrain, Statistical Diagnostics & JSON DB",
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


class BenchReq(BaseModel):
    n_days: int = Field(default=365, ge=90, le=1095)
    test_ratio: float = Field(default=0.2, ge=0.1, le=0.4)


@app.get("/api/health")
def health() -> dict[str, Any]:
    return {"status": "healthy", "service": "ClimaPulse-FODS", "storage": "climapulse_fods_db.json", "course": "DSA0402 Foundations of Data Science", "author": "G Chandravardhan Reddy (192425037)"}


@app.post("/api/benchmark/default")
def benchmark_default(req: BenchReq) -> dict[str, Any]:
    df = generate_2025_weather_dataset(req.n_days)
    res = run_weather_benchmark(df, test_ratio=req.test_ratio)
    rec = {
        "id": f"FODS-{uuid.uuid4().hex[:8].upper()}",
        "dataset": f"Synthetic Monsoon {req.n_days}d",
        "rows": res["diagnostics"]["rows"],
        "best_model": res["best_model"],
        "results": res["results"],
        "created_at": datetime.datetime.now(datetime.timezone.utc).isoformat(),
    }
    insert_forecast(rec)
    return {**res, "run_id": rec["id"]}


@app.post("/api/benchmark/upload")
async def benchmark_upload(file: UploadFile = File(...)) -> dict[str, Any]:
    raw = await file.read()
    try:
        df = parse_csv_bytes(raw)
        required = {"temp_c", "humidity_pct", "pressure_hpa", "wind_kmh", "rainfall_mm"}
        if not required.issubset(set(df.columns)):
            raise ValueError(f"CSV must contain columns: {sorted(required)}")
        res = run_weather_benchmark(df)
        rec = {
            "id": f"FODS-{uuid.uuid4().hex[:8].upper()}",
            "dataset": file.filename or "uploaded.csv",
            "rows": res["diagnostics"]["rows"],
            "best_model": res["best_model"],
            "results": res["results"],
            "created_at": datetime.datetime.now(datetime.timezone.utc).isoformat(),
        }
        insert_forecast(rec)
        return {**res, "run_id": rec["id"]}
    except Exception as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc


@app.get("/api/db")
def get_db() -> dict[str, Any]:
    return export_store()


@app.delete("/api/db/forecasts/{record_id}")
def remove_forecast(record_id: str) -> dict[str, Any]:
    if not delete_forecast(record_id):
        raise HTTPException(status_code=404, detail="Not found")
    return {"deleted": record_id}


app.include_router(workbench_router)

_DIST_DIR = Path(__file__).resolve().parent.parent.parent / "frontend" / "dist"
if _DIST_DIR.exists():
    app.mount("/", StaticFiles(directory=str(_DIST_DIR), html=True), name="spa")
