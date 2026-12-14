"""SalesPulse ML — FastAPI Backend wrapping sales_forecasting pipeline + Persistent JSON DB."""

from __future__ import annotations

import datetime
import sys
import tempfile
from contextlib import asynccontextmanager
from pathlib import Path
from typing import Any

from fastapi import FastAPI, File, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from .routers.workbench_router import router as workbench_router
from pydantic import BaseModel, Field

ROOT_DIR = Path(__file__).resolve().parent.parent.parent
SRC_DIR = ROOT_DIR / "src"
if str(SRC_DIR) not in sys.path:
    sys.path.insert(0, str(SRC_DIR))

from sales_forecasting.config import PipelineConfig
from sales_forecasting.ingest import load_tabular
from sales_forecasting.mapping import detect_columns
from sales_forecasting.pipeline import execute_pipeline

from .database.json_db import delete_experiment, export_store, init_json_db, insert_experiment, list_experiments

DEFAULT_CSV = ROOT_DIR / "amazon sales dataset.csv"


def _run_ml_file(csv_path: Path, n_estimators: int = 60, test_fraction: float = 0.2) -> dict[str, Any]:
    df = load_tabular(csv_path)
    mapping = detect_columns(df)
    cfg = PipelineConfig(rf_n_estimators=n_estimators, test_fraction=test_fraction, random_state=42)
    outcome = execute_pipeline(csv_path, mapping, cfg)

    y_true = outcome.test["target"].to_numpy().tolist()
    dates = outcome.test["date"].dt.strftime("%Y-%m-%d").tolist()

    model_rows = []
    best_preds = []
    best_rmse = float("inf")
    for r in outcome.results:
        preds_list = r.predictions.tolist() if r.predictions is not None else []
        model_rows.append(
            {
                "name": r.name,
                "status": r.status,
                "rmse": round(float(r.rmse or 0.0), 2),
                "mae": round(float(r.mae or 0.0), 2),
                "forecast_accuracy": round(float(r.forecast_accuracy or 0.0), 2),
                "train_seconds": round(float(r.train_seconds or 0.0), 4),
                "train_big_o": r.complexity.train_big_o if r.complexity else "O(n)",
            }
        )
        if r.rmse is not None and r.rmse < best_rmse:
            best_rmse = r.rmse
            best_preds = preds_list

    series = [
        {"date": d, "actual": round(float(a), 2), "predicted": round(float(p), 2)}
        for d, a, p in zip(dates[-24:], y_true[-24:], (best_preds or y_true)[-24:])
    ]

    record = {
        "id": outcome.run_id,
        "dataset": outcome.dataset_name,
        "train_rows": len(outcome.train),
        "test_rows": len(outcome.test),
        "features": outcome.feature_names,
        "leakage_checks_passed": len(outcome.leakage_checks) == 0,
        "results": model_rows,
        "series": series,
        "created_at": datetime.datetime.now(datetime.timezone.utc).isoformat(),
    }
    insert_experiment(record)
    return record


@asynccontextmanager
async def lifespan(app: FastAPI):
    init_json_db()
    if not list_experiments(limit=1) and DEFAULT_CSV.exists():
        _run_ml_file(DEFAULT_CSV)
    yield


app = FastAPI(
    title="SalesPulse ML API",
    description="MLA0202 Machine Learning — 3D Loss Surface, Leakage-Safe Time-Series Forecasting & JSON DB",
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


class RunReq(BaseModel):
    rf_n_estimators: int = Field(default=60, ge=10, le=200)
    test_fraction: float = Field(default=0.2, ge=0.1, le=0.4)


@app.get("/api/health")
def health() -> dict[str, Any]:
    return {"status": "healthy", "service": "SalesPulse-ML", "storage": "salespulse_ml_db.json", "course": "MLA0202 Machine Learning", "author": "G Chandravardhan Reddy (192425037)"}


@app.post("/api/ml/run")
def run_default_ml(req: RunReq) -> dict[str, Any]:
    if not DEFAULT_CSV.exists():
        raise HTTPException(status_code=404, detail="Default dataset missing")
    return _run_ml_file(DEFAULT_CSV, n_estimators=req.rf_n_estimators, test_fraction=req.test_fraction)


@app.post("/api/ml/upload")
async def run_upload_ml(file: UploadFile = File(...)) -> dict[str, Any]:
    raw = await file.read()
    with tempfile.NamedTemporaryFile(delete=False, suffix=".csv") as tmp:
        tmp.write(raw)
        tmp_path = Path(tmp.name)
    try:
        return _run_ml_file(tmp_path)
    except Exception as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    finally:
        tmp_path.unlink(missing_ok=True)


@app.get("/api/db")
def get_db() -> dict[str, Any]:
    return export_store()


@app.delete("/api/db/experiments/{record_id}")
def remove_exp(record_id: str) -> dict[str, Any]:
    if not delete_experiment(record_id):
        raise HTTPException(status_code=404, detail="Not found")
    return {"deleted": record_id}


app.include_router(workbench_router)

_DIST_DIR = ROOT_DIR / "frontend" / "dist"
if _DIST_DIR.exists():
    app.mount("/", StaticFiles(directory=str(_DIST_DIR), html=True), name="spa")
