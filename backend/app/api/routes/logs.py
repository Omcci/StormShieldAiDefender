from __future__ import annotations

from fastapi import APIRouter, Query

from app.api.controllers.logs_controller import get_logs as get_logs_controller

router = APIRouter(tags=["logs"])


@router.get("/logs")
async def get_logs(
    q: str | None = None,
    sourceId: list[str] | None = Query(default=None),
    level: list[str] | None = Query(default=None),
    period: str = "1h",
    page: int = 1,
    pageSize: int = 50,
):
    payload = {
        "q": q,
        "sourceId": sourceId,
        "level": level,
        "period": period,
        "page": page,
        "pageSize": pageSize,
    }
    return get_logs_controller(payload)
