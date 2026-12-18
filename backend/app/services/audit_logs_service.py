from __future__ import annotations

from app.repositories.audit_logs_repository import AuditLogsRepository


def list_audit_logs_data():
    return AuditLogsRepository.list_audit_logs()
