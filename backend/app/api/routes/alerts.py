from __future__ import annotations

from fastapi import APIRouter, HTTPException, Query

from app.services.mock_service import build_alert_types, build_alerts

router = APIRouter(tags=["alerts"])


@router.get("/alerts/types")
async def get_alert_types():
    return build_alert_types()


@router.get("/alerts")
async def get_alerts(
    severity: str | None = None,
    status: list[str] | None = Query(default=None),
    sourceId: str | None = None,
    type: str | None = None,
    assigneeId: str | None = None,
    sort: str = "-timestamp",
    page: int = 1,
    pageSize: int = 20,
):
    payload = {
        "severity": severity,
        "status": status,
        "sourceId": sourceId,
        "type": type,
        "assigneeId": assigneeId,
        "sort": sort,
        "page": page,
        "pageSize": pageSize,
    }
    return build_alerts(payload)


@router.patch("/alerts")
async def update_alerts(body: dict):
    if not body.get("ids"):
        raise HTTPException(status_code=400, detail={"message": "Aucune alerte sélectionnée."})
    return {"items": []}
