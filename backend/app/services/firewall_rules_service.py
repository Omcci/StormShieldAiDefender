from __future__ import annotations

from fastapi import HTTPException

from app.repositories.firewall_rules_repository import FirewallRulesRepository


def list_rules_data():
    return FirewallRulesRepository.list_rules()


def get_rule_data(rule_id: str):
    rule = FirewallRulesRepository.get_rule(rule_id)
    if rule is None:
        raise HTTPException(status_code=404, detail={"message": "Règle introuvable."})
    return rule


def create_rule_data(payload: dict):
    return FirewallRulesRepository.create_rule(payload)


def update_rule_data(rule_id: str, payload: dict):
    return FirewallRulesRepository.update_rule(rule_id, payload)


def delete_rule_data(rule_id: str):
    deleted = FirewallRulesRepository.delete_rule(rule_id)
    if not deleted:
        raise HTTPException(status_code=404, detail={"message": "Règle introuvable."})
    return True
