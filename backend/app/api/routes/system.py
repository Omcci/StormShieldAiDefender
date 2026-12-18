from __future__ import annotations

from fastapi import APIRouter

from app.services.mock_service import analysts, build_system_status

router = APIRouter(tags=["system"])


@router.get("/system/status")
async def get_system_status():
    return build_system_status()


@router.get("/analysts")
async def get_analysts():
    return analysts
