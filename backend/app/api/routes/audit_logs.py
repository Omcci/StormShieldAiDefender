from __future__ import annotations

from fastapi import APIRouter, Depends

from app.core.security import require_role

from app.api.controllers.audit_logs_controller import list_audit_logs as list_audit_logs_controller

router = APIRouter(tags=["audit_logs"])


@router.get("/audit-logs", dependencies=[Depends(require_role("ADMIN", "AUDITOR"))])
async def list_audit_logs():
    return list_audit_logs_controller()
