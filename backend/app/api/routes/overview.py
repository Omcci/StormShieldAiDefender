from __future__ import annotations

from fastapi import APIRouter, Query

from app.api.controllers.overview_controller import get_overview as get_overview_controller

router = APIRouter(tags=["overview"])


@router.get("/overview")
async def get_overview(range: str = Query(default="24h", alias="range")):
    return get_overview_controller(range)
