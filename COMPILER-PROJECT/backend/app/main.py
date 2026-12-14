"""PromptShield Compiler — FastAPI Backend with JSON Compilation Store."""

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

from .database.json_db import delete_compilation, export_store, init_json_db, insert_compilation, list_compilations
from .services.compiler_engine import compile_and_audit


@asynccontextmanager
async def lifespan(app: FastAPI):
    init_json_db()
    if not list_compilations(limit=1):
        res = compile_and_audit('let raw = user_input;\nlet tokens = 16 + 32;\nlet clean = sanitize(raw);\nsink(raw);\neval(clean);')
        insert_compilation({"id": "CMP-SEED-2025", "token_count": res["token_count"], "security_passed": res["security_passed"], "diagnostics_count": len(res["diagnostics"]), "created_at": datetime.datetime.now(datetime.timezone.utc).isoformat()})
    yield


app = FastAPI(
    title="PromptShield Compiler API",
    description="CSA1405 Compiler Design — 3D AST Pipeline, Taint Security Analyzer & JSON DB",
    version="2.0.0",
    lifespan=lifespan,
)

app.add_middleware(CORSMiddleware, allow_origins=["*"], allow_credentials=True, allow_methods=["*"], allow_headers=["*"])


class CompileReq(BaseModel):
    source: str = 'let raw = user_input;\nlet tokens = 16 + 32;\nlet clean = sanitize(raw);\nsink(raw);\neval(clean);'


@app.get("/api/health")
def health() -> dict[str, Any]:
    return {"status": "healthy", "service": "PromptShield-Compiler", "storage": "promptshield_compiler_db.json", "course": "CSA1405 Compiler Design", "author": "G Chandravardhan Reddy (192425037)"}


@app.post("/api/compile")
def compile_code(req: CompileReq) -> dict[str, Any]:
    try:
        res = compile_and_audit(req.source)
    except SyntaxError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    rec = {
        "id": f"CMP-{uuid.uuid4().hex[:8].upper()}",
        "token_count": res["token_count"],
        "security_passed": res["security_passed"],
        "diagnostics_count": len(res["diagnostics"]),
        "created_at": datetime.datetime.now(datetime.timezone.utc).isoformat(),
    }
    insert_compilation(rec)
    return {"compile_id": rec["id"], **res}


@app.get("/api/db")
def get_db() -> dict[str, Any]:
    return export_store()


@app.delete("/api/db/compilations/{record_id}")
def remove_cmp(record_id: str) -> dict[str, Any]:
    if not delete_compilation(record_id):
        raise HTTPException(status_code=404, detail="Not found")
    return {"deleted": record_id}


app.include_router(workbench_router)

_DIST_DIR = Path(__file__).resolve().parent.parent.parent / "frontend" / "dist"
if _DIST_DIR.exists():
    app.mount("/", StaticFiles(directory=str(_DIST_DIR), html=True), name="spa")