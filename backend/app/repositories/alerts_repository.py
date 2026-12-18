from __future__ import annotations

from app.core.database import execute, fetch_all, fetch_one


class AlertsRepository:
    @staticmethod
    def list_alert_types():
        rows = fetch_all("SELECT DISTINCT title AS type FROM threat_alerts ORDER BY title")
        return [row["type"] for row in rows]

    @staticmethod
    def get_alert(alert_id: str):
        row = fetch_one("SELECT * FROM threat_alerts WHERE id = %s LIMIT 1", (alert_id,))
        if row is None:
            return None
        return {
            "id": row["id"],
            "timestamp": row.get("created_at"),
            "sourceId": row.get("appliance_id"),
            "sourceName": "Stormshield Appliance",
            "type": row.get("title"),
            "severity": str(row.get("severity", "low")).lower(),
            "status": "new" if not row.get("is_resolved") else "resolved",
            "assignee": None,
        }

    @staticmethod
    def list_alerts(payload: dict):
        rows = fetch_all(
            """
            SELECT * FROM threat_alerts
            ORDER BY created_at DESC
            LIMIT 20
            """
        )
        return [
            {
                "id": row["id"],
                "timestamp": row.get("created_at"),
                "sourceId": row.get("appliance_id"),
                "sourceName": "Stormshield Appliance",
                "type": row.get("title"),
                "severity": str(row.get("severity", "low")).lower(),
                "status": "new" if not row.get("is_resolved") else "resolved",
                "assignee": None,
            }
            for row in rows
        ]

    @staticmethod
    def create_alert(payload: dict):
        row = execute(
            """
            INSERT INTO threat_alerts (
                appliance_id, title, description, severity, danger_score,
                attacker_ip, target_ip, raw_logs_count, ai_explanation, is_resolved
            ) VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s)
            RETURNING *
            """,
            (
                payload.get("sourceId"),
                payload.get("title") or payload.get("type") or "Suspicious activity",
                payload.get("description"),
                (payload.get("severity") or "MEDIUM").upper(),
                payload.get("dangerScore"),
                payload.get("attackerIp"),
                payload.get("targetIp"),
                payload.get("rawLogsCount") or 1,
                payload.get("aiExplanation"),
                payload.get("isResolved", False),
            ),
        )
        if row is None:
            return None
        return {
            "id": row["id"],
            "timestamp": row.get("created_at"),
            "sourceId": row.get("appliance_id"),
            "sourceName": "Stormshield Appliance",
            "type": row.get("title"),
            "severity": str(row.get("severity", "low")).lower(),
            "status": "new" if not row.get("is_resolved") else "resolved",
            "assignee": None,
        }

    @staticmethod
    def update_alert(alert_id: str, body: dict):
        existing = AlertsRepository.get_alert(alert_id)
        if existing is None:
            return None

        fields = []
        values = []
        mapping = {
            "sourceId": "appliance_id",
            "title": "title",
            "description": "description",
            "severity": "severity",
            "dangerScore": "danger_score",
            "attackerIp": "attacker_ip",
            "targetIp": "target_ip",
            "rawLogsCount": "raw_logs_count",
            "aiExplanation": "ai_explanation",
            "isResolved": "is_resolved",
        }
        for key, value in body.items():
            if value is None:
                continue
            if key in mapping:
                fields.append(f"{mapping[key]} = %s")
                values.append(str(value).upper() if key in {"severity"} else value)
        if not fields:
            return existing
        values.append(alert_id)
        row = execute(
            f"UPDATE threat_alerts SET {', '.join(fields)} WHERE id = %s RETURNING *",
            tuple(values),
        )
        if row is None:
            return existing
        return {
            "id": row["id"],
            "timestamp": row.get("created_at"),
            "sourceId": row.get("appliance_id"),
            "sourceName": "Stormshield Appliance",
            "type": row.get("title"),
            "severity": str(row.get("severity", "low")).lower(),
            "status": "new" if not row.get("is_resolved") else "resolved",
            "assignee": None,
        }

    @staticmethod
    def update_alerts(body: dict):
        ids = body.get("ids") or []
        if not ids:
            return {"items": []}
        return {"items": [AlertsRepository.get_alert(alert_id) for alert_id in ids if AlertsRepository.get_alert(alert_id)]}

    @staticmethod
    def delete_alert(alert_id: str):
        existing = AlertsRepository.get_alert(alert_id)
        if existing is None:
            return False
        execute("DELETE FROM threat_alerts WHERE id = %s", (alert_id,))
        return True
