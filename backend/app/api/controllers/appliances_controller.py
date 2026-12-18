from __future__ import annotations

from fastapi import HTTPException

from app.services.appliances_service import (
    create_appliance_data,
    delete_appliance_data,
    get_appliance_data,
    list_appliances_data,
    update_appliance_data,
)


def list_appliances():
    return list_appliances_data()


def get_appliance(appliance_id: str):
    return get_appliance_data(appliance_id)


def create_appliance(payload: dict):
    if not payload.get("name"):
        raise HTTPException(status_code=400, detail={"message": "Nom de l'appareil requis."})
    return create_appliance_data(payload)


def update_appliance(appliance_id: str, payload: dict):
    updated = update_appliance_data(appliance_id, payload)
    if updated is None:
        raise HTTPException(status_code=404, detail={"message": "Appareil introuvable."})
    return updated


def delete_appliance(appliance_id: str):
    deleted = delete_appliance_data(appliance_id)
    if not deleted:
        raise HTTPException(status_code=404, detail={"message": "Appareil introuvable."})
    return {"success": True, "deleted": appliance_id}
