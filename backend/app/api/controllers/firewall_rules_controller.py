from __future__ import annotations

from fastapi import HTTPException

from app.services.firewall_rules_service import (
    create_rule_data,
    delete_rule_data,
    get_rule_data,
    list_rules_data,
    update_rule_data,
)


def list_rules():
    return list_rules_data()


def get_rule(rule_id: str):
    return get_rule_data(rule_id)


def create_rule(payload: dict):
    if not payload.get("action"):
        raise HTTPException(status_code=400, detail={"message": "Action de règle requise."})
    return create_rule_data(payload)


def update_rule(rule_id: str, payload: dict):
    updated = update_rule_data(rule_id, payload)
    if updated is None:
        raise HTTPException(status_code=404, detail={"message": "Règle introuvable."})
    return updated


def delete_rule(rule_id: str):
    deleted = delete_rule_data(rule_id)
    if not deleted:
        raise HTTPException(status_code=404, detail={"message": "Règle introuvable."})
    return {"success": True, "deleted": rule_id}
