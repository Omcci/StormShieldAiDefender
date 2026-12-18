from __future__ import annotations

from app.core.database import execute, fetch_all, fetch_one


class FirewallRulesRepository:
    @staticmethod
    def list_rules():
        rows = fetch_all("SELECT * FROM firewall_rules ORDER BY created_at DESC")
        return [
            {
                "id": row["id"],
                "applianceId": row.get("appliance_id"),
                "alertId": row.get("alert_id"),
                "action": str(row.get("action", "BLOCK_IP")).lower(),
                "sourceIp": row.get("source_ip"),
                "destinationIp": row.get("destination_ip"),
                "ruleSource": str(row.get("rule_source", "MANUAL")).lower(),
                "status": str(row.get("status", "PENDING")).lower(),
                "expiresAt": row.get("expires_at"),
                "createdAt": row.get("created_at"),
            }
            for row in rows
        ]

    @staticmethod
    def get_rule(rule_id: str):
        row = fetch_one("SELECT * FROM firewall_rules WHERE id = %s LIMIT 1", (rule_id,))
        if row is None:
            return None
        return {
            "id": row["id"],
            "applianceId": row.get("appliance_id"),
            "alertId": row.get("alert_id"),
            "action": str(row.get("action", "BLOCK_IP")).lower(),
            "sourceIp": row.get("source_ip"),
            "destinationIp": row.get("destination_ip"),
            "ruleSource": str(row.get("rule_source", "MANUAL")).lower(),
            "status": str(row.get("status", "PENDING")).lower(),
            "expiresAt": row.get("expires_at"),
            "createdAt": row.get("created_at"),
        }

    @staticmethod
    def create_rule(payload: dict):
        row = execute(
            """
            INSERT INTO firewall_rules (
                appliance_id, alert_id, action, source_ip, destination_ip,
                rule_source, status, expires_at
            ) VALUES (%s, %s, %s, %s, %s, %s, %s, %s)
            RETURNING *
            """,
            (
                payload.get("applianceId"),
                payload.get("alertId"),
                (payload.get("action") or "BLOCK_IP").upper(),
                payload.get("sourceIp"),
                payload.get("destinationIp"),
                (payload.get("ruleSource") or "MANUAL").upper(),
                (payload.get("status") or "PENDING").upper(),
                payload.get("expiresAt"),
            ),
        )
        if row is None:
            return None
        return {
            "id": row["id"],
            "applianceId": row.get("appliance_id"),
            "alertId": row.get("alert_id"),
            "action": str(row.get("action", "BLOCK_IP")).lower(),
            "sourceIp": row.get("source_ip"),
            "destinationIp": row.get("destination_ip"),
            "ruleSource": str(row.get("rule_source", "MANUAL")).lower(),
            "status": str(row.get("status", "PENDING")).lower(),
            "expiresAt": row.get("expires_at"),
            "createdAt": row.get("created_at"),
        }

    @staticmethod
    def update_rule(rule_id: str, payload: dict):
        existing = FirewallRulesRepository.get_rule(rule_id)
        if existing is None:
            return None

        fields = []
        values = []
        mapping = {
            "applianceId": "appliance_id",
            "alertId": "alert_id",
            "action": "action",
            "sourceIp": "source_ip",
            "destinationIp": "destination_ip",
            "ruleSource": "rule_source",
            "status": "status",
            "expiresAt": "expires_at",
        }
        for key, value in payload.items():
            if value is None:
                continue
            if key in mapping:
                fields.append(f"{mapping[key]} = %s")
                values.append(value if key not in {"action", "ruleSource", "status"} else str(value).upper())
        if not fields:
            return existing
        values.append(rule_id)
        row = execute(
            f"UPDATE firewall_rules SET {', '.join(fields)} WHERE id = %s RETURNING *",
            tuple(values),
        )
        if row is None:
            return existing
        return {
            "id": row["id"],
            "applianceId": row.get("appliance_id"),
            "alertId": row.get("alert_id"),
            "action": str(row.get("action", "BLOCK_IP")).lower(),
            "sourceIp": row.get("source_ip"),
            "destinationIp": row.get("destination_ip"),
            "ruleSource": str(row.get("rule_source", "MANUAL")).lower(),
            "status": str(row.get("status", "PENDING")).lower(),
            "expiresAt": row.get("expires_at"),
            "createdAt": row.get("created_at"),
        }

    @staticmethod
    def delete_rule(rule_id: str):
        existing = FirewallRulesRepository.get_rule(rule_id)
        if existing is None:
            return False
        execute("DELETE FROM firewall_rules WHERE id = %s", (rule_id,))
        return True
