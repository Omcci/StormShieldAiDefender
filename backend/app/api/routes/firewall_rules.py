from __future__ import annotations

from fastapi import APIRouter, Depends

from app.core.security import require_role

from app.api.controllers.firewall_rules_controller import (
    create_rule as create_rule_controller,
    delete_rule as delete_rule_controller,
    get_rule as get_rule_controller,
    list_rules as list_rules_controller,
    update_rule as update_rule_controller,
)

router = APIRouter(tags=["firewall_rules"])


@router.get("/firewall-rules")
async def list_rules():
    return list_rules_controller()


@router.get("/firewall-rules/{rule_id}")
async def get_rule(rule_id: str):
    return get_rule_controller(rule_id)


@router.post("/firewall-rules", dependencies=[Depends(require_role("ADMIN"))])
async def create_rule(body: dict):
    return create_rule_controller(body)


@router.patch("/firewall-rules/{rule_id}", dependencies=[Depends(require_role("ADMIN"))])
async def update_rule(rule_id: str, body: dict):
    return update_rule_controller(rule_id, body)


@router.delete("/firewall-rules/{rule_id}", dependencies=[Depends(require_role("ADMIN"))])
async def delete_rule(rule_id: str):
    return delete_rule_controller(rule_id)
