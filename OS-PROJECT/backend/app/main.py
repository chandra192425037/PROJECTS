"""SchedulAI Kernel — FastAPI Backend with JSON Database."""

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

from .database.json_db import delete_sim, export_store, init_json_db, insert_sim, list_sims
from .services.kernel_sim import DEFAULT_PROCESSES, simulate_cpu_scheduler, simulate_page_replacement


@asynccontextmanager
async def lifespan(app: FastAPI):
    init_json_db()
    if not list_sims(limit=1):
        sched = [simulate_cpu_scheduler(DEFAULT_PROCESSES, a, 3) for a in ("FCFS", "SJF", "RR", "ML_SJF")]
        mem = simulate_page_replacement([1, 2, 3, 4, 1, 2, 5, 1, 2, 3, 4, 5], 4)
        insert_sim(
            {
                "id": "OS-SEED-2025",
                "quantum": 3,
                "frames": 4,
                "best_scheduler": min(sched, key=lambda x: x["avg_waiting_time"])["algorithm"],
                "memory_results": mem["results"],
                "created_at": datetime.datetime.now(datetime.timezone.utc).isoformat(),
            }
        )
    yield


app = FastAPI(
    title="SchedulAI Kernel API",
    description="CSA0465 Operating Systems — 3D KV-Cache Voxels, ML-SJF Scheduler & JSON DB",
    version="2.0.0",
    lifespan=lifespan,
)

app.add_middleware(CORSMiddleware, allow_origins=["*"], allow_credentials=True, allow_methods=["*"], allow_headers=["*"])


class SchedReq(BaseModel):
    quantum: int = Field(default=3, ge=1, le=10)
    frames: int = Field(default=4, ge=2, le=8)
    trace: list[int] = Field(default=[1, 2, 3, 4, 1, 2, 5, 1, 2, 3, 4, 5, 6, 2, 1])


@app.get("/api/health")
def health() -> dict[str, Any]:
    return {"status": "healthy", "service": "SchedulAI-Kernel", "storage": "schedulai_os_db.json", "course": "CSA0465 Operating Systems", "author": "G Chandravardhan Reddy (192425037)"}


@app.post("/api/simulate")
def run_simulation(req: SchedReq) -> dict[str, Any]:
    schedulers = [simulate_cpu_scheduler(DEFAULT_PROCESSES, a, req.quantum) for a in ("FCFS", "SJF", "RR", "ML_SJF")]
    memory = simulate_page_replacement(req.trace, frames=req.frames)
    rec = {
        "id": f"OS-{uuid.uuid4().hex[:8].upper()}",
        "quantum": req.quantum,
        "frames": req.frames,
        "best_scheduler": min(schedulers, key=lambda x: x["avg_waiting_time"])["algorithm"],
        "memory_results": memory["results"],
        "created_at": datetime.datetime.now(datetime.timezone.utc).isoformat(),
    }
    insert_sim(rec)
    return {"sim_id": rec["id"], "processes": DEFAULT_PROCESSES, "schedulers": schedulers, "memory": memory}


@app.get("/api/db")
def get_db() -> dict[str, Any]:
    return export_store()


@app.delete("/api/db/simulations/{record_id}")
def remove_sim(record_id: str) -> dict[str, Any]:
    if not delete_sim(record_id):
        raise HTTPException(status_code=404, detail="Not found")
    return {"deleted": record_id}


app.include_router(workbench_router)

_DIST_DIR = Path(__file__).resolve().parent.parent.parent / "frontend" / "dist"
if _DIST_DIR.exists():
    app.mount("/", StaticFiles(directory=str(_DIST_DIR), html=True), name="spa")
