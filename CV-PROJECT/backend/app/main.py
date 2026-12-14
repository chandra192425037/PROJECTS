"""RoadGuard Vision 2025 — FastAPI Backend with JSON Database."""

from __future__ import annotations

import datetime
import io
import uuid
from contextlib import asynccontextmanager
from pathlib import Path
from typing import Any

from fastapi import FastAPI, File, Form, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from .routers.workbench_router import router as workbench_router
from PIL import Image
from pydantic import BaseModel, Field

from .database.json_db import delete_inspection, export_store, init_json_db, insert_inspection, list_inspections
from .services.vision_engine import benchmark_architectures, generate_synthetic_scene, run_detection


def _seed_if_empty() -> None:
    if list_inspections(limit=1):
        return
    for scene, weather in (("highway_hazard", "clear"), ("urban_intersection", "fog")):
        img, gt = generate_synthetic_scene(scene, weather)
        res = run_detection(img, 0.45, gt)
        insert_inspection(
            {
                "id": f"CV-SEED-{scene[:4].upper()}",
                "scene_name": scene,
                "weather_mode": weather,
                "detection_count": res["detection_count"],
                "hazard_score": res["hazard_score"],
                "latency_ms": res["latency_ms"],
                "detections": res["detections"],
                "created_at": datetime.datetime.now(datetime.timezone.utc).isoformat(),
            }
        )


@asynccontextmanager
async def lifespan(app: FastAPI):
    init_json_db()
    _seed_if_empty()
    yield


app = FastAPI(
    title="RoadGuard Vision 2025 API",
    description="ITA0514 Computer Vision — 3D LiDAR Spatial Detection & JSON Database Workbench",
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


class SceneRequest(BaseModel):
    scene_type: str = Field(default="highway_hazard")
    weather: str = Field(default="clear")
    confidence_thresh: float = Field(default=0.45, ge=0.1, le=0.95)


@app.get("/api/health")
def health() -> dict[str, Any]:
    return {"status": "healthy", "service": "RoadGuard-Vision-2025", "storage": "roadguard_cv_db.json", "course": "ITA0514 Computer Vision", "author": "G Chandravardhan Reddy (192425037)"}


@app.post("/api/detect/scene")
def detect_synthetic_scene(req: SceneRequest) -> dict[str, Any]:
    img, gt = generate_synthetic_scene(req.scene_type, req.weather)
    result = run_detection(img, confidence_thresh=req.confidence_thresh, gt_boxes=gt)
    rec = {
        "id": f"CV-{uuid.uuid4().hex[:8].upper()}",
        "scene_name": req.scene_type,
        "weather_mode": req.weather,
        "detection_count": result["detection_count"],
        "hazard_score": result["hazard_score"],
        "latency_ms": result["latency_ms"],
        "detections": result["detections"],
        "created_at": datetime.datetime.now(datetime.timezone.utc).isoformat(),
    }
    insert_inspection(rec)
    return {**result, "inspection_id": rec["id"]}


@app.post("/api/detect/upload")
async def detect_upload(file: UploadFile = File(...), confidence_thresh: float = Form(0.45)) -> dict[str, Any]:
    raw = await file.read()
    try:
        img = Image.open(io.BytesIO(raw))
    except Exception as exc:
        raise HTTPException(status_code=400, detail="Invalid image file") from exc
    result = run_detection(img, confidence_thresh=confidence_thresh, gt_boxes=None)
    rec = {
        "id": f"CV-{uuid.uuid4().hex[:8].upper()}",
        "scene_name": file.filename or "uploaded_frame",
        "weather_mode": "uploaded",
        "detection_count": result["detection_count"],
        "hazard_score": result["hazard_score"],
        "latency_ms": result["latency_ms"],
        "detections": result["detections"],
        "created_at": datetime.datetime.now(datetime.timezone.utc).isoformat(),
    }
    insert_inspection(rec)
    return {**result, "inspection_id": rec["id"]}


@app.get("/api/inspections")
def get_inspections() -> dict[str, Any]:
    return {"inspections": list_inspections()}


@app.get("/api/benchmark")
def get_benchmark() -> dict[str, Any]:
    return {"models": benchmark_architectures()}


@app.get("/api/db")
def get_db() -> dict[str, Any]:
    return export_store()


@app.delete("/api/db/inspections/{record_id}")
def remove_inspection(record_id: str) -> dict[str, Any]:
    if not delete_inspection(record_id):
        raise HTTPException(status_code=404, detail="Not found")
    return {"deleted": record_id}


app.include_router(workbench_router)

_DIST_DIR = Path(__file__).resolve().parent.parent.parent / "frontend" / "dist"
if _DIST_DIR.exists():
    app.mount("/", StaticFiles(directory=str(_DIST_DIR), html=True), name="spa")
