from __future__ import annotations

from app.services.audit_logs_service import list_audit_logs_data


def list_audit_logs():
    return list_audit_logs_data()
