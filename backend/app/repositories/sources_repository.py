from __future__ import annotations

from app.core.database import execute, fetch_all, fetch_one


class SourcesRepository:
    @staticmethod
    def list_sources():
        rows = fetch_all("SELECT * FROM stormshield_appliances ORDER BY created_at DESC")
        return [
            {
                "id": row["id"],
                "name": row["name"],
                "kind": "firewall",
                "transport": "syslog",
                "status": str(row.get("status", "CONNECTED")).lower(),
                "eventsPerSecond": 0,
                "throughput": [0, 0, 0, 0, 0, 0],
                "lastEventAt": row.get("last_ping"),
                "statusDetail": None,
            }
            for row in rows
        ]

    @staticmethod
    def get_source(source_id: str):
        row = fetch_one("SELECT * FROM stormshield_appliances WHERE id = %s LIMIT 1", (source_id,))
        if row is None:
            return None
        return {
            "id": row["id"],
            "name": row["name"],
            "kind": "firewall",
            "transport": "syslog",
            "status": str(row.get("status", "CONNECTED")).lower(),
            "eventsPerSecond": 0,
            "throughput": [0, 0, 0, 0, 0, 0],
            "lastEventAt": row.get("last_ping"),
            "statusDetail": None,
        }

    @staticmethod
    def update_source(source_id: str, body: dict):
        source = SourcesRepository.get_source(source_id)
        if source is None:
            return None
        if body.get("enabled") is not None:
            enabled = bool(body["enabled"])
            status = "CONNECTED" if enabled else "DISABLED"
            row = execute("UPDATE stormshield_appliances SET status = %s WHERE id = %s RETURNING *", (status, source_id))
            source["status"] = "connected" if enabled else "disabled"
            if row is not None:
                source["lastEventAt"] = row.get("last_ping")
        return source

    @staticmethod
    def create_source(body: dict):
        row = execute(
            """
            INSERT INTO stormshield_appliances (name, ip_address, api_port, encrypted_api_key, status)
            VALUES (%s, %s, %s, %s, %s)
            RETURNING *
            """,
            (
                body["name"],
                body.get("ipAddress") or "127.0.0.1",
                body.get("apiPort") or 443,
                body.get("encryptedApiKey") or "demo-encrypted-key",
                (body.get("status") or "CONNECTED").upper(),
            ),
        )
        if row is None:
            return None
        return {
            "id": row["id"],
            "name": row["name"],
            "kind": body.get("kind", "firewall"),
            "transport": body.get("transport", "syslog"),
            "status": str(row.get("status", "CONNECTED")).lower(),
            "eventsPerSecond": 0,
            "throughput": [0, 0, 0, 0, 0, 0],
            "lastEventAt": row.get("last_ping"),
            "statusDetail": None,
        }

    @staticmethod
    def delete_source(source_id: str):
        existing = SourcesRepository.get_source(source_id)
        if existing is None:
            return False
        execute("DELETE FROM stormshield_appliances WHERE id = %s", (source_id,))
        return True
