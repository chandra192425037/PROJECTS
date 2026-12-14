"""QueryMind SQL AI — FastAPI Backend with SQLite Engine + JSON Audit Store."""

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

from .database.json_db import delete_query, export_store, init_json_db, insert_query, list_queries
from .services.sql_engine import execute_safe_select, init_and_seed, nl_to_sql, run_acid_rollback_demo


@asynccontextmanager
async def lifespan(app: FastAPI):
    init_and_seed()
    init_json_db()
    if not list_queries(limit=1):
        trans = nl_to_sql("Show top student total spending")
        res = execute_safe_select(trans["generated_sql"])
        insert_query(
            {
                "id": "SQL-SEED-2025",
                "prompt": trans["prompt"],
                "sql": trans["generated_sql"],
                "row_count": res["row_count"],
                "elapsed_ms": res["elapsed_ms"],
                "created_at": datetime.datetime.now(datetime.timezone.utc).isoformat(),
            }
        )
    yield


app = FastAPI(
    title="QueryMind SQL AI API",
    description="Csa0529 DBMS — 3D B-Tree Schema, NL-to-SQL, ACID Audit & JSON Query Store",
    version="2.0.0",
    lifespan=lifespan,
)

app.add_middleware(CORSMiddleware, allow_origins=["*"], allow_credentials=True, allow_methods=["*"], allow_headers=["*"])


class NLReq(BaseModel):
    prompt: str


class SQLReq(BaseModel):
    sql: str


@app.get("/api/health")
def health() -> dict[str, Any]:
    return {"status": "healthy", "service": "QueryMind-SQL-AI", "storage": "SQLite + querymind_audit_db.json", "course": "Csa0529 DBMS", "author": "G Chandravardhan Reddy (192425037)"}


@app.post("/api/nl2sql")
def translate_and_run(req: NLReq) -> dict[str, Any]:
    trans = nl_to_sql(req.prompt)
    exec_res = execute_safe_select(trans["generated_sql"])
    rec = {
        "id": f"SQL-{uuid.uuid4().hex[:8].upper()}",
        "prompt": req.prompt,
        "sql": trans["generated_sql"],
        "row_count": exec_res["row_count"],
        "elapsed_ms": exec_res["elapsed_ms"],
        "created_at": datetime.datetime.now(datetime.timezone.utc).isoformat(),
    }
    insert_query(rec)
    return {"query_id": rec["id"], **trans, **exec_res}


@app.post("/api/sql/execute")
def run_sql(req: SQLReq) -> dict[str, Any]:
    try:
        exec_res = execute_safe_select(req.sql)
        rec = {
            "id": f"SQL-{uuid.uuid4().hex[:8].upper()}",
            "prompt": "Direct SQL Sandbox",
            "sql": req.sql,
            "row_count": exec_res["row_count"],
            "elapsed_ms": exec_res["elapsed_ms"],
            "created_at": datetime.datetime.now(datetime.timezone.utc).isoformat(),
        }
        insert_query(rec)
        return {"query_id": rec["id"], **exec_res}
    except (ValueError, Exception) as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc


@app.post("/api/acid/demo")
def acid_demo() -> dict[str, Any]:
    return run_acid_rollback_demo()


@app.get("/api/db")
def get_db() -> dict[str, Any]:
    return export_store()


@app.delete("/api/db/queries/{record_id}")
def remove_q(record_id: str) -> dict[str, Any]:
    if not delete_query(record_id):
        raise HTTPException(status_code=404, detail="Not found")
    return {"deleted": record_id}


app.include_router(workbench_router)

_DIST_DIR = Path(__file__).resolve().parent.parent.parent / "frontend" / "dist"
if _DIST_DIR.exists():
    app.mount("/", StaticFiles(directory=str(_DIST_DIR), html=True), name="spa")
