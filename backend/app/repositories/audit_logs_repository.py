from __future__ import annotations

from app.core.database import fetch_all


class AuditLogsRepository:
    @staticmethod
    def list_audit_logs():
        rows = fetch_all("SELECT * FROM action_audit_logs ORDER BY executed_at DESC LIMIT 200")
        return [
            {
                "id": row["id"],
                "ruleId": row.get("rule_id"),
                "executedByUser": row.get("executed_by_user"),
                "actionType": str(row.get("action_type", "BLOCK_IP")).lower(),
                "executedAt": row.get("executed_at"),
                "isAutomated": row.get("is_automated", False),
                "statusResult": str(row.get("status_result", "PENDING")).lower(),
                "executionDetails": row.get("execution_details"),
            }
            for row in rows
        ]
