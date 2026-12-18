from __future__ import annotations

from fastapi import APIRouter, Depends, Query

from app.core.security import require_role

from app.api.controllers.alerts_controller import (
    create_alert as create_alert_controller,
    delete_alert as delete_alert_controller,
    get_alert as get_alert_controller,
    get_alert_types as get_alert_types_controller,
    get_alerts as get_alerts_controller,
    update_alert as update_alert_controller,
    update_alerts as update_alerts_controller,
)

router = APIRouter(tags=["alerts"])


@router.get("/alerts/types")
async def get_alert_types():
    return get_alert_types_controller()


@router.get("/alerts/{alert_id}")
async def get_alert(alert_id: str):
    return get_alert_controller(alert_id)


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
    return get_alerts_controller(payload)


@router.post("/alerts", dependencies=[Depends(require_role("ADMIN", "ANALYST"))])
async def create_alert(body: dict):
    return create_alert_controller(body)


@router.patch("/alerts/{alert_id}", dependencies=[Depends(require_role("ADMIN", "ANALYST"))])
async def update_alert(alert_id: str, body: dict):
    return update_alert_controller(alert_id, body)


@router.patch("/alerts", dependencies=[Depends(require_role("ADMIN", "ANALYST"))])
async def update_alerts(body: dict):
    return update_alerts_controller(body)


@router.delete("/alerts/{alert_id}", dependencies=[Depends(require_role("ADMIN"))])
async def delete_alert(alert_id: str):
    return delete_alert_controller(alert_id)
