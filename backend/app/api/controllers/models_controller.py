from __future__ import annotations

from fastapi import HTTPException

from app.services.models_service import (
    create_model_data,
    delete_model_data,
    get_model_data,
    get_model_history_data,
    list_models_data,
    retrain_model_data,
    update_model_data,
)


def list_models():
    return list_models_data()


def get_model(model_id: str):
    return get_model_data(model_id)


def get_model_history(model_id: str, range_value: str):
    return get_model_history_data(model_id, range_value)


def create_model(payload: dict):
    if not payload.get("name"):
        raise HTTPException(status_code=400, detail={"message": "Nom du modèle requis."})
    return create_model_data(payload)


def update_model(model_id: str, payload: dict):
    return update_model_data(model_id, payload)


def retrain_model(model_id: str):
    return retrain_model_data(model_id)


def delete_model(model_id: str):
    return delete_model_data(model_id)
