from __future__ import annotations

from fastapi import HTTPException

from app.repositories.models_repository import ModelsRepository


def list_models_data():
    return ModelsRepository.list_models()


def get_model_data(model_id: str):
    model = ModelsRepository.get_model(model_id)
    if model is None:
        raise HTTPException(status_code=404, detail={"message": "Modèle introuvable."})
    return model


def get_model_history_data(model_id: str, range_value: str):
    if not ModelsRepository.get_model(model_id):
        raise HTTPException(status_code=404, detail={"message": "Modèle introuvable."})
    return ModelsRepository.get_model_history(model_id, range_value)


def create_model_data(payload: dict):
    return ModelsRepository.create_model(payload)


def update_model_data(model_id: str, payload: dict):
    updated = ModelsRepository.update_model(model_id, payload)
    if updated is None:
        raise HTTPException(status_code=404, detail={"message": "Modèle introuvable."})
    return updated


def retrain_model_data(model_id: str):
    if not ModelsRepository.get_model(model_id):
        raise HTTPException(status_code=404, detail={"message": "Modèle introuvable."})
    return ModelsRepository.retrain_model(model_id)


def delete_model_data(model_id: str):
    deleted = ModelsRepository.delete_model(model_id)
    if not deleted:
        raise HTTPException(status_code=404, detail={"message": "Modèle introuvable."})
    return {"success": True, "deleted": model_id}
