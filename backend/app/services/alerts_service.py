from __future__ import annotations

from fastapi import HTTPException

from app.repositories.alerts_repository import AlertsRepository


def get_alert_types_data():
    return AlertsRepository.list_alert_types()


def get_alert_data(alert_id: str):
    alert = AlertsRepository.get_alert(alert_id)
    if alert is None:
        raise HTTPException(status_code=404, detail={"message": "Alerte introuvable."})
    return alert


def get_alerts_data(payload: dict):
    return AlertsRepository.list_alerts(payload)


def create_alert_data(payload: dict):
    return AlertsRepository.create_alert(payload)


def update_alert_data(alert_id: str, body: dict):
    updated = AlertsRepository.update_alert(alert_id, body)
    if updated is None:
        raise HTTPException(status_code=404, detail={"message": "Alerte introuvable."})
    return updated


def update_alerts_data(body: dict):
    if not body.get("ids"):
        raise HTTPException(status_code=400, detail={"message": "Aucune alerte sélectionnée."})
    return AlertsRepository.update_alerts(body)


def delete_alert_data(alert_id: str):
    deleted = AlertsRepository.delete_alert(alert_id)
    if not deleted:
        raise HTTPException(status_code=404, detail={"message": "Alerte introuvable."})
    return {"success": True, "deleted": alert_id}
