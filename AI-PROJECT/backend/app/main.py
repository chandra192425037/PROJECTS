"""TriageMind Neuro-Symbolic AI — FastAPI Backend with JSON Clinical Case DB."""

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
from pydantic import BaseModel

from .database.json_db import delete_case, export_store, init_json_db, insert_case, list_cases
from .services.expert_engine import astar_ambulance_dispatch, forward_chain_triage


@asynccontextmanager
async def lifespan(app: FastAPI):
    init_json_db()
    if not list_cases(limit=1):
        inf = forward_chain_triage(["chest_pain", "shortness_of_breath", "age_over_60"])
        disp = astar_ambulance_dispatch("AMBULANCE_BASE", "TRAUMA_CENTER", None)
        insert_case({"id": "AI-SEED-2025", "urgency": inf["urgency"], "symptoms": inf["initial_facts"], "dispatch_path": disp["path"], "distance_km": disp["distance_km"], "created_at": datetime.datetime.now(datetime.timezone.utc).isoformat()})
    yield


app = FastAPI(
    title="TriageMind Neuro-Symbolic AI API",
    description="MLA0109 AI & Expert Systems — 3D City A* Dispatch, Forward-Chaining Rules & JSON DB",
    version="2.0.0",
    lifespan=lifespan,
)

app.add_middleware(CORSMiddleware, allow_origins=["*"], allow_credentials=True, allow_methods=["*"], allow_headers=["*"])


class TriageReq(BaseModel):
    symptoms: list[str] = ["chest_pain", "shortness_of_breath", "age_over_60"]
    blocked_junction: str | None = None


@app.get("/api/health")
def health() -> dict[str, Any]:
    return {"status": "healthy", "service": "TriageMind-AI", "storage": "triagemind_ai_db.json", "course": "MLA0109 AI & Expert Systems", "author": "G Chandravardhan Reddy (192425037)"}


@app.post("/api/expert/triage")
def run_triage(req: TriageReq) -> dict[str, Any]:
    inference = forward_chain_triage(req.symptoms)
    dispatch = astar_ambulance_dispatch("AMBULANCE_BASE", "TRAUMA_CENTER", req.blocked_junction)
    rec = {
        "id": f"AI-{uuid.uuid4().hex[:8].upper()}",
        "urgency": inference["urgency"],
        "symptoms": req.symptoms,
        "dispatch_path": dispatch["path"],
        "distance_km": dispatch["distance_km"],
        "created_at": datetime.datetime.now(datetime.timezone.utc).isoformat(),
    }
    insert_case(rec)
    return {"case_id": rec["id"], "inference": inference, "dispatch": dispatch}


@app.get("/api/db")
def get_db() -> dict[str, Any]:
    return export_store()


@app.delete("/api/db/cases/{record_id}")
def remove_case(record_id: str) -> dict[str, Any]:
    if not delete_case(record_id):
        raise HTTPException(status_code=404, detail="Not found")
    return {"deleted": record_id}


app.include_router(workbench_router)

_DIST_DIR = Path(__file__).resolve().parent.parent.parent / "frontend" / "dist"
if _DIST_DIR.exists():
    app.mount("/", StaticFiles(directory=str(_DIST_DIR), html=True), name="spa")