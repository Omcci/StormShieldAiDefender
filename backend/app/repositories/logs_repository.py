from __future__ import annotations

from app.core.database import fetch_all


class LogsRepository:
    @staticmethod
    def list_logs(payload: dict):
        rows = fetch_all(
            """
            SELECT * FROM raw_logs
            ORDER BY timestamp DESC
            LIMIT %s OFFSET %s
            """,
            ((payload.get("pageSize") or 50), (payload.get("page") - 1) * (payload.get("pageSize") or 50)),
        )
        return rows
