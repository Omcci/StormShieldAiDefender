from __future__ import annotations

from fastapi import HTTPException

from app.repositories.appliances_repository import AppliancesRepository


def list_appliances_data():
    return AppliancesRepository.list_appliances()


def get_appliance_data(appliance_id: str):
    appliance = AppliancesRepository.get_appliance(appliance_id)
    if appliance is None:
        raise HTTPException(status_code=404, detail={"message": "Appareil introuvable."})
    return appliance


def create_appliance_data(payload: dict):
    return AppliancesRepository.create_appliance(payload)


def update_appliance_data(appliance_id: str, payload: dict):
    return AppliancesRepository.update_appliance(appliance_id, payload)


def delete_appliance_data(appliance_id: str):
    deleted = AppliancesRepository.delete_appliance(appliance_id)
    if not deleted:
        raise HTTPException(status_code=404, detail={"message": "Appareil introuvable."})
    return True
