from __future__ import annotations

from fastapi import APIRouter, Depends

from app.api.controllers.system_controller import (
    get_analysts as get_analysts_controller,
    get_system_status as get_system_status_controller,
)
from app.core.security import get_current_session

router = APIRouter(tags=["system"])


@router.get("/system/status", dependencies=[Depends(get_current_session)])
async def get_system_status():
    return get_system_status_controller()


@router.get("/analysts", dependencies=[Depends(get_current_session)])
async def get_analysts():
    return get_analysts_controller()


# Sonde de santé publique : ne doit pas exiger de session.
@router.get("/system/health")
async def get_system_health():
    return {
        "status": "ok",
        "database": "postgresql",
        "uptime": "live",
    }
