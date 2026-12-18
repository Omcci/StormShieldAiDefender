from __future__ import annotations

from app.core.database import execute, fetch_all, fetch_one


class AppliancesRepository:
    @staticmethod
    def list_appliances():
        rows = fetch_all("SELECT * FROM stormshield_appliances ORDER BY created_at DESC")
        return [
            {
                "id": row["id"],
                "name": row["name"],
                "ipAddress": row.get("ip_address"),
                "apiPort": row.get("api_port", 443),
                "status": str(row.get("status", "CONNECTED")).lower(),
                "lastPing": row.get("last_ping"),
                "isAutoMitigationEnabled": row.get("is_auto_mitigation_enabled", False),
                "threatThresholdAutoBlock": row.get("threat_threshold_auto_block", 85),
                "createdAt": row.get("created_at"),
            }
            for row in rows
        ]

    @staticmethod
    def get_appliance(appliance_id: str):
        row = fetch_one("SELECT * FROM stormshield_appliances WHERE id = %s LIMIT 1", (appliance_id,))
        if row is None:
            return None
        return {
            "id": row["id"],
            "name": row["name"],
            "ipAddress": row.get("ip_address"),
            "apiPort": row.get("api_port", 443),
            "status": str(row.get("status", "CONNECTED")).lower(),
            "lastPing": row.get("last_ping"),
            "isAutoMitigationEnabled": row.get("is_auto_mitigation_enabled", False),
            "threatThresholdAutoBlock": row.get("threat_threshold_auto_block", 85),
            "createdAt": row.get("created_at"),
        }

    @staticmethod
    def create_appliance(payload: dict):
        row = execute(
            """
            INSERT INTO stormshield_appliances (
                name, ip_address, api_port, encrypted_api_key,
                is_auto_mitigation_enabled, threat_threshold_auto_block, status, last_ping
            ) VALUES (%s, %s, %s, %s, %s, %s, %s, %s)
            RETURNING *
            """,
            (
                payload["name"],
                payload.get("ipAddress") or "127.0.0.1",
                payload.get("apiPort") or 443,
                payload.get("encryptedApiKey") or "demo-encrypted-key",
                payload.get("isAutoMitigationEnabled", False),
                payload.get("threatThresholdAutoBlock", 85),
                (payload.get("status") or "CONNECTED").upper(),
                payload.get("lastPing"),
            ),
        )
        if row is None:
            return None
        return {
            "id": row["id"],
            "name": row["name"],
            "ipAddress": row.get("ip_address"),
            "apiPort": row.get("api_port", 443),
            "status": str(row.get("status", "CONNECTED")).lower(),
            "lastPing": row.get("last_ping"),
            "isAutoMitigationEnabled": row.get("is_auto_mitigation_enabled", False),
            "threatThresholdAutoBlock": row.get("threat_threshold_auto_block", 85),
            "createdAt": row.get("created_at"),
        }

    @staticmethod
    def update_appliance(appliance_id: str, payload: dict):
        existing = AppliancesRepository.get_appliance(appliance_id)
        if existing is None:
            return None

        fields = []
        values = []
        mapping = {
            "name": "name",
            "ipAddress": "ip_address",
            "apiPort": "api_port",
            "encryptedApiKey": "encrypted_api_key",
            "isAutoMitigationEnabled": "is_auto_mitigation_enabled",
            "threatThresholdAutoBlock": "threat_threshold_auto_block",
            "status": "status",
            "lastPing": "last_ping",
        }
        for key, value in payload.items():
            if value is None:
                continue
            if key in mapping:
                fields.append(f"{mapping[key]} = %s")
                values.append(value)
        if not fields:
            return existing
        values.append(appliance_id)
        row = execute(
            f"UPDATE stormshield_appliances SET {', '.join(fields)} WHERE id = %s RETURNING *",
            tuple(values),
        )
        if row is None:
            return existing
        return {
            "id": row["id"],
            "name": row["name"],
            "ipAddress": row.get("ip_address"),
            "apiPort": row.get("api_port", 443),
            "status": str(row.get("status", "CONNECTED")).lower(),
            "lastPing": row.get("last_ping"),
            "isAutoMitigationEnabled": row.get("is_auto_mitigation_enabled", False),
            "threatThresholdAutoBlock": row.get("threat_threshold_auto_block", 85),
            "createdAt": row.get("created_at"),
        }

    @staticmethod
    def delete_appliance(appliance_id: str):
        existing = AppliancesRepository.get_appliance(appliance_id)
        if existing is None:
            return False
        execute("DELETE FROM stormshield_appliances WHERE id = %s", (appliance_id,))
        return True
