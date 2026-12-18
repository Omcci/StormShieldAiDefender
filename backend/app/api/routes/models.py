from __future__ import annotations

from fastapi import APIRouter, Depends, Query

from app.core.security import require_role

from app.api.controllers.models_controller import (
    create_model as create_model_controller,
    delete_model as delete_model_controller,
    get_model as get_model_controller,
    get_model_history as get_model_history_controller,
    list_models as list_models_controller,
    retrain_model as retrain_model_controller,
    update_model as update_model_controller,
)

router = APIRouter(tags=["models"])


@router.get("/models")
async def list_models():
    return list_models_controller()


@router.get("/models/{model_id}")
async def get_model(model_id: str):
    return get_model_controller(model_id)


@router.get("/models/{model_id}/history")
async def get_model_history(model_id: str, range: str = Query(default="90d")):
    return get_model_history_controller(model_id, range)


@router.post("/models", dependencies=[Depends(require_role("ADMIN"))])
async def create_model(body: dict):
    return create_model_controller(body)


@router.patch("/models/{model_id}", dependencies=[Depends(require_role("ADMIN"))])
async def update_model(model_id: str, body: dict):
    return update_model_controller(model_id, body)


@router.post("/models/{model_id}/retrain", dependencies=[Depends(require_role("ADMIN"))])
async def retrain_model(model_id: str):
    return retrain_model_controller(model_id)


@router.delete("/models/{model_id}", dependencies=[Depends(require_role("ADMIN"))])
async def delete_model(model_id: str):
    return delete_model_controller(model_id)
