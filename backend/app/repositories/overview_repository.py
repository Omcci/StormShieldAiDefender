from __future__ import annotations

from app.core.database import fetch_all, fetch_one


class OverviewRepository:
    @staticmethod
    def get_overview(range_value: str):
        base = {
            "range": range_value,
            "events": {"value": 0, "deltaPct": 0.0, "trend": [0, 0, 0, 0, 0, 0, 0]},
            "anomalies": {"value": 0, "deltaPct": 0.0, "trend": [0, 0, 0, 0, 0, 0, 0]},
            "openAlerts": {"value": 0, "bySeverity": {"critical": 0, "high": 0, "medium": 0, "low": 0}, "trend": [0, 0, 0, 0, 0, 0, 0]},
            "sources": {"connected": 0, "total": 0, "error": 0, "disabled": 0, "trend": [0, 0, 0, 0, 0, 0, 0]},
            "timeline": [],
        }

        alerts_rows = fetch_all(
            """
            SELECT severity, COUNT(*) AS count
            FROM threat_alerts
            WHERE is_resolved = FALSE
            GROUP BY severity
            """
        )
        by_severity = {"critical": 0, "high": 0, "medium": 0, "low": 0}
        for row in alerts_rows:
            key = str(row["severity"]).lower()
            if key in by_severity:
                by_severity[key] = int(row["count"])
        base["openAlerts"]["bySeverity"] = by_severity
        base["openAlerts"]["value"] = sum(by_severity.values())

        total_sources = fetch_one("SELECT COUNT(*) AS total FROM stormshield_appliances")
        if total_sources is not None:
            base["sources"]["total"] = int(total_sources["total"])
        connected_sources = fetch_one("SELECT COUNT(*) AS total FROM stormshield_appliances WHERE status = 'CONNECTED'")
        if connected_sources is not None:
            base["sources"]["connected"] = int(connected_sources["total"])
        disabled_sources = fetch_one("SELECT COUNT(*) AS total FROM stormshield_appliances WHERE status = 'DISABLED'")
        if disabled_sources is not None:
            base["sources"]["disabled"] = int(disabled_sources["total"])
        error_sources = fetch_one("SELECT COUNT(*) AS total FROM stormshield_appliances WHERE status = 'ERROR'")
        if error_sources is not None:
            base["sources"]["error"] = int(error_sources["total"])

        log_rows = fetch_all(
            """
            SELECT DATE_TRUNC('hour', timestamp) AS bucket, COUNT(*) AS events
            FROM raw_logs
            WHERE timestamp >= NOW() - INTERVAL '24 hours'
            GROUP BY bucket
            ORDER BY bucket ASC
            LIMIT 7
            """
        )
        if log_rows:
            base["events"]["value"] = sum(int(row["events"]) for row in log_rows)
            base["timeline"] = [
                {"time": row["bucket"].isoformat(), "events": int(row["events"]), "anomalies": max(0, int(row["events"]) // 10)}
                for row in log_rows
            ]

        if not base["timeline"]:
            base["timeline"] = []

        return base
