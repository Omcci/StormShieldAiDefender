from __future__ import annotations

from fastapi import APIRouter, HTTPException, Query

from app.services.mock_service import build_model_history, build_models

router = APIRouter(tags=["models"])


@router.get("/models")
async def list_models():
    return build_models()


@router.get("/models/{model_id}/history")
async def get_model_history(model_id: str, range: str = Query(default="90d")):
    if model_id not in {"mdl-01", "mdl-02", "mdl-03"}:
        raise HTTPException(status_code=404, detail={"message": "Modèle introuvable."})
    return build_model_history(model_id, range)


@router.post("/models/{model_id}/retrain")
async def retrain_model(model_id: str):
    if model_id not in {"mdl-01", "mdl-02", "mdl-03"}:
        raise HTTPException(status_code=404, detail={"message": "Modèle introuvable."})
    return {"id": model_id, "status": "training", "training": {"epoch": 0, "totalEpochs": 50}}
