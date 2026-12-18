from __future__ import annotations

from fastapi import APIRouter, Depends

from app.core.security import require_role

from app.api.controllers.appliances_controller import (
    create_appliance as create_appliance_controller,
    delete_appliance as delete_appliance_controller,
    get_appliance as get_appliance_controller,
    list_appliances as list_appliances_controller,
    update_appliance as update_appliance_controller,
)

router = APIRouter(tags=["appliances"])


@router.get("/appliances")
async def list_appliances():
    return list_appliances_controller()


@router.get("/appliances/{appliance_id}")
async def get_appliance(appliance_id: str):
    return get_appliance_controller(appliance_id)


@router.post("/appliances", dependencies=[Depends(require_role("ADMIN"))])
async def create_appliance(body: dict):
    return create_appliance_controller(body)


@router.patch("/appliances/{appliance_id}", dependencies=[Depends(require_role("ADMIN"))])
async def update_appliance(appliance_id: str, body: dict):
    return update_appliance_controller(appliance_id, body)


@router.delete("/appliances/{appliance_id}", dependencies=[Depends(require_role("ADMIN"))])
async def delete_appliance(appliance_id: str):
    return delete_appliance_controller(appliance_id)
