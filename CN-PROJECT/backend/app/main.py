"""NetSentinel AI — FastAPI Backend with Persistent JSON Flow DB."""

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

from .database.json_db import delete_flow, export_store, init_json_db, insert_flow, list_flows
from .services.net_engine import FlowAnomalyDetector, analyze_cidr, ospf_route

detector = FlowAnomalyDetector()


@asynccontextmanager
async def lifespan(app: FastAPI):
    init_json_db()
    if not list_flows(limit=1):
        fv = detector.classify(620, 120, 7.8, 3.1, 0.82)
        insert_flow(
            {
                "id": "CN-SEED-2025",
                "cidr": "192.168.10.0/26",
                "verdict": fv["verdict"],
                "anomaly_probability": fv["anomaly_probability"],
                "ospf_path": ospf_route("EDGE_GW", "AI_CLUSTER", 1.0)["path"],
                "created_at": datetime.datetime.now(datetime.timezone.utc).isoformat(),
            }
        )
    yield


app = FastAPI(
    title="NetSentinel AI API",
    description="CSA0706 Computer Networks — 3D Packet Shield, ML Flow Classifier, CIDR, OSPF & JSON DB",
    version="2.0.0",
    lifespan=lifespan,
)

app.add_middleware(CORSMiddleware, allow_origins=["*"], allow_credentials=True, allow_methods=["*"], allow_headers=["*"])


class FlowReq(BaseModel):
    pkt_rate_pps: float = Field(default=620, ge=1)
    avg_pkt_bytes: float = Field(default=120, ge=40)
    tls_entropy: float = Field(default=7.8, ge=0.0, le=8.0)
    dst_port_entropy: float = Field(default=3.4, ge=0.0)
    syn_ratio: float = Field(default=0.82, ge=0.0, le=1.0)
    cidr: str = "192.168.10.0/26"
    src_router: str = "EDGE_GW"
    dst_router: str = "AI_CLUSTER"
    link_congestion: float = Field(default=1.0, ge=0.5, le=5.0)


@app.get("/api/health")
def health() -> dict[str, Any]:
    return {"status": "healthy", "service": "NetSentinel-AI", "storage": "netsentinel_cn_db.json", "course": "CSA0706 Computer Networks", "author": "G Chandravardhan Reddy (192425037)"}


@app.post("/api/network/analyze")
def analyze_network(req: FlowReq) -> dict[str, Any]:
    flow = detector.classify(req.pkt_rate_pps, req.avg_pkt_bytes, req.tls_entropy, req.dst_port_entropy, req.syn_ratio)
    try:
        subnet = analyze_cidr(req.cidr)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    route = ospf_route(req.src_router, req.dst_router, req.link_congestion)
    rec = {
        "id": f"CN-{uuid.uuid4().hex[:8].upper()}",
        "cidr": req.cidr,
        "verdict": flow["verdict"],
        "anomaly_probability": flow["anomaly_probability"],
        "ospf_path": route["path"],
        "created_at": datetime.datetime.now(datetime.timezone.utc).isoformat(),
    }
    insert_flow(rec)
    return {"flow_id": rec["id"], "flow_verdict": flow, "subnet": subnet, "ospf": route}


@app.get("/api/db")
def get_db() -> dict[str, Any]:
    return export_store()


@app.delete("/api/db/flows/{record_id}")
def remove_flow(record_id: str) -> dict[str, Any]:
    if not delete_flow(record_id):
        raise HTTPException(status_code=404, detail="Not found")
    return {"deleted": record_id}


app.include_router(workbench_router)

_DIST_DIR = Path(__file__).resolve().parent.parent.parent / "frontend" / "dist"
if _DIST_DIR.exists():
    app.mount("/", StaticFiles(directory=str(_DIST_DIR), html=True), name="spa")
