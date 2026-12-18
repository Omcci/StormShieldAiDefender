from __future__ import annotations

from app.core.database import fetch_one


class SystemRepository:
    @staticmethod
    def get_status():
        row = fetch_one("SELECT COUNT(*) AS active_count FROM stormshield_appliances WHERE status = 'CONNECTED'")
        if row is not None:
            return {
                "ingestion": "active",
                "eventsPerSecond": int(row["active_count"] * 50),
                "latencyMs": 142,
                "activeModels": 2,
                "newAlerts": 1,
                "lastSyncAt": "2026-12-18T10:00:00Z",
                "environment": "development",
            }
        return {
            "ingestion": "active",
            "eventsPerSecond": 0,
            "latencyMs": 142,
            "activeModels": 0,
            "newAlerts": 0,
            "lastSyncAt": "2026-12-18T10:00:00Z",
            "environment": "development",
        }

    @staticmethod
    def get_analysts():
        return [
            {"id": "ana1", "name": "Alice Martin"},
            {"id": "ana2", "name": "Nora Patel"},
            {"id": "ana3", "name": "Jean Dubois"},
        ]
