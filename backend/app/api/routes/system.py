from __future__ import annotations

from fastapi import APIRouter

from app.api.controllers.system_controller import (
    get_analysts as get_analysts_controller,
    get_system_status as get_system_status_controller,
)

router = APIRouter(tags=["system"])


@router.get("/system/status")
async def get_system_status():
    return get_system_status_controller()


@router.get("/analysts")
async def get_analysts():
    return get_analysts_controller()


@router.get("/system/health")
async def get_system_health():
    return {
        "status": "ok",
        "database": "postgresql",
        "uptime": "live",
    }
