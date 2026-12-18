from __future__ import annotations

from fastapi import APIRouter, Query

from app.services.mock_service import build_overview

router = APIRouter(tags=["overview"])


@router.get("/overview")
async def get_overview(range: str = Query(default="24h", alias="range")):
    return build_overview(range if range in {"24h", "7d"} else "24h")
