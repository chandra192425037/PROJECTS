"""ReleaseGuard AI — FastAPI Backend with Persistent JSON Release Gate DB."""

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

from .database.json_db import delete_release, export_store, init_json_db, insert_release, list_releases
from .services.release_ml import DefectPredictor

predictor = DefectPredictor()


@asynccontextmanager
async def lifespan(app: FastAPI):
    init_json_db()
    if not list_releases(limit=1):
        res = predictor.predict("Refactor checkout payment retry handler", 620, 14, 22, 44.0, 0.7)
        insert_release({"id": "PR-SEED-2025", **res, "created_at": datetime.datetime.now(datetime.timezone.utc).isoformat()})
    yield


app = FastAPI(
    title="ReleaseGuard SE API",
    description="CSA1009 Software Engineering — 3D CI/CD Pipeline Graph, ML Defect Gate & JSON DB",
    version="2.0.0",
    lifespan=lifespan,
)

app.add_middleware(CORSMiddleware, allow_origins=["*"], allow_credentials=True, allow_methods=["*"], allow_headers=["*"])


class PRRequest(BaseModel):
    pr_title: str = "Refactor checkout payment retry handler"
    lines_changed: int = Field(default=620, ge=1)
    files_touched: int = Field(default=14, ge=1)
    cyclomatic_complexity: int = Field(default=22, ge=1)
    test_coverage_pct: float = Field(default=44.0, ge=0.0, le=100.0)
    author_churn_ratio: float = Field(default=0.7, ge=0.0, le=1.0)


@app.get("/api/health")
def health() -> dict[str, Any]:
    return {"status": "healthy", "service": "ReleaseGuard-SE", "storage": "releaseguard_se_db.json", "course": "CSA1009 Software Engineering", "author": "G Chandravardhan Reddy (192425037)"}


@app.post("/api/pr/evaluate")
def eval_pr(req: PRRequest) -> dict[str, Any]:
    res = predictor.predict(req.pr_title, req.lines_changed, req.files_touched, req.cyclomatic_complexity, req.test_coverage_pct, req.author_churn_ratio)
    rec = {"id": f"PR-{uuid.uuid4().hex[:8].upper()}", **res, "created_at": datetime.datetime.now(datetime.timezone.utc).isoformat()}
    insert_release(rec)
    return rec


@app.get("/api/db")
def get_db() -> dict[str, Any]:
    return export_store()


@app.delete("/api/db/releases/{record_id}")
def remove_rel(record_id: str) -> dict[str, Any]:
    if not delete_release(record_id):
        raise HTTPException(status_code=404, detail="Not found")
    return {"deleted": record_id}


app.include_router(workbench_router)

_DIST_DIR = Path(__file__).resolve().parent.parent.parent / "frontend" / "dist"
if _DIST_DIR.exists():
    app.mount("/", StaticFiles(directory=str(_DIST_DIR), html=True), name="spa")
