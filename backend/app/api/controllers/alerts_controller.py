from __future__ import annotations

from fastapi import HTTPException

from app.services.alerts_service import (
    create_alert_data,
    delete_alert_data,
    get_alert_data,
    get_alert_types_data,
    get_alerts_data,
    update_alert_data,
    update_alerts_data,
)


def get_alert_types():
    return get_alert_types_data()


def get_alert(alert_id: str):
    return get_alert_data(alert_id)


def get_alerts(payload: dict):
    return get_alerts_data(payload)


def create_alert(payload: dict):
    if not payload.get("title"):
        raise HTTPException(status_code=400, detail={"message": "Titre d'alerte requis."})
    return create_alert_data(payload)


def update_alert(alert_id: str, body: dict):
    return update_alert_data(alert_id, body)


def update_alerts(body: dict):
    return update_alerts_data(body)


def delete_alert(alert_id: str):
    return delete_alert_data(alert_id)
