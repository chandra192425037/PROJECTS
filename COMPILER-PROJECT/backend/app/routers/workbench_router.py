"""FastAPI Router for Dataset Upload, EDA Profiler, ML Model Arena & JSON DB Studio."""

from __future__ import annotations

from typing import Any

from fastapi import APIRouter, File, HTTPException, UploadFile
from fastapi.responses import PlainTextResponse
from pydantic import BaseModel, Field

from ..services.workbench_engine import (
    DOMAIN_CFG,
    batch_score_dataset,
    delete_dataset,
    delete_studio_record,
    ensure_seeded_dataset,
    get_dataset,
    get_studio_snapshot,
    ingest_uploaded_file,
    list_datasets,
    load_sample_dataset,
    train_model_arena,
    _load_df,
)

router = APIRouter(tags=["workbench"])


class SampleRequest(BaseModel):
    sample_id: str | None = None


class TrainRequest(BaseModel):
    dataset_id: str
    target_column: str
    test_size: float = Field(default=0.25, ge=0.1, le=0.5)
    n_estimators: int = Field(default=80, ge=10, le=300)
    max_depth: int = Field(default=6, ge=2, le=20)
    scaler_mode: str = Field(default="standard")


class BatchScoreRequest(BaseModel):
    dataset_id: str
    limit: int = Field(default=45, ge=5, le=250)


@router.get("/api/workbench/config")
def workbench_config() -> dict[str, Any]:
    ensure_seeded_dataset()
    return {"config": DOMAIN_CFG, "datasets": list_datasets()}


@router.get("/api/datasets")
def api_list_datasets() -> dict[str, Any]:
    ensure_seeded_dataset()
    return {"datasets": list_datasets()}


@router.post("/api/datasets/load-sample")
def api_load_sample(req: SampleRequest) -> dict[str, Any]:
    return load_sample_dataset(req.sample_id)


@router.post("/api/datasets/upload")
async def api_upload_dataset(file: UploadFile = File(...)) -> dict[str, Any]:
    raw = await file.read()
    try:
        return ingest_uploaded_file(file.filename or "uploaded_dataset.csv", raw)
    except Exception as exc:
        raise HTTPException(status_code=400, detail=f"Dataset parse failed: {exc}") from exc


@router.get("/api/datasets/{ds_id}")
def api_get_dataset(ds_id: str) -> dict[str, Any]:
    ds = get_dataset(ds_id)
    if not ds:
        raise HTTPException(status_code=404, detail="Dataset not found")
    return ds


@router.get("/api/datasets/{ds_id}/csv", response_class=PlainTextResponse)
def api_download_dataset_csv(ds_id: str) -> str:
    try:
        df = _load_df(ds_id)
        return df.to_csv(index=False)
    except Exception as exc:
        raise HTTPException(status_code=404, detail=str(exc)) from exc


@router.delete("/api/datasets/{ds_id}")
def api_delete_dataset(ds_id: str) -> dict[str, Any]:
    if not delete_dataset(ds_id):
        raise HTTPException(status_code=404, detail="Dataset not found")
    return {"deleted": True, "id": ds_id}


@router.post("/api/lab/train")
def api_train_models(req: TrainRequest) -> dict[str, Any]:
    try:
        return train_model_arena(
            dataset_id=req.dataset_id,
            target_column=req.target_column,
            test_size=req.test_size,
            n_estimators=req.n_estimators,
            max_depth=req.max_depth,
            scaler_mode=req.scaler_mode,
        )
    except Exception as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc


@router.post("/api/lab/batch-score")
def api_batch_score(req: BatchScoreRequest) -> dict[str, Any]:
    try:
        return batch_score_dataset(req.dataset_id, limit=req.limit)
    except Exception as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc


@router.get("/api/db/studio")
def api_db_studio() -> dict[str, Any]:
    ensure_seeded_dataset()
    return get_studio_snapshot()


@router.delete("/api/db/studio/{collection}/{record_id}")
def api_db_studio_delete(collection: str, record_id: str) -> dict[str, Any]:
    if not delete_studio_record(collection, record_id):
        raise HTTPException(status_code=404, detail="Record not found")
    return {"deleted": True, "collection": collection, "id": record_id}
