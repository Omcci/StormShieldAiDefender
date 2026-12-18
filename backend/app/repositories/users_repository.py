from __future__ import annotations

from app.core.database import execute, fetch_all, fetch_one
from app.core.security import hash_password


def _password_hash_from(payload: dict) -> str:
    password = payload.get("password")
    return hash_password(password) if password else "temporary-hash"


class UsersRepository:
    @staticmethod
    def list_users():
        rows = fetch_all("SELECT * FROM users ORDER BY created_at DESC")
        return [
            {
                "id": row["id"],
                "email": row["email"],
                "full_name": row.get("full_name"),
                "role": row["role"],
                "is_active": row.get("is_active", True),
                "created_at": row.get("created_at"),
                "updated_at": row.get("updated_at"),
            }
            for row in rows
        ]

    @staticmethod
    def get_user(user_id: str):
        row = fetch_one("SELECT * FROM users WHERE id = %s LIMIT 1", (user_id,))
        if row is None:
            return None
        return {
            "id": row["id"],
            "email": row["email"],
            "full_name": row.get("full_name"),
            "role": row["role"],
            "is_active": row.get("is_active", True),
            "created_at": row.get("created_at"),
            "updated_at": row.get("updated_at"),
        }

    @staticmethod
    def create_user(payload: dict):
        # Les défauts uuid() / updatedAt de Prisma sont côté client : on les fournit explicitement.
        create_sql = """
            INSERT INTO users (id, email, password_hash, full_name, role, is_active, updated_at)
            VALUES (gen_random_uuid(), %s, %s, %s, %s, %s, NOW())
            RETURNING *
        """
        row = execute(
            create_sql,
            (
                payload["email"],
                _password_hash_from(payload),
                payload.get("full_name") or payload["email"],
                (payload.get("role", "ANALYST") or "ANALYST").upper(),
                payload.get("is_active", True),
            ),
        )
        if row is None:
            return None
        return {
            "id": row["id"],
            "email": row["email"],
            "full_name": row.get("full_name"),
            "role": row["role"],
            "is_active": row.get("is_active", True),
            "created_at": row.get("created_at"),
            "updated_at": row.get("updated_at"),
        }

    @staticmethod
    def update_user(user_id: str, payload: dict):
        existing = UsersRepository.get_user(user_id)
        if existing is None:
            return None

        payload = dict(payload)
        password = payload.pop("password", None)
        if password:
            payload["password_hash"] = hash_password(password)

        fields: list[str] = []
        values: list[object] = []
        for key, value in payload.items():
            if value is None:
                continue
            column = key
            if key == "full_name":
                column = "full_name"
            elif key == "is_active":
                column = "is_active"
            elif key == "email":
                column = "email"
            elif key == "role":
                column = "role"
            fields.append(f"{column} = %s")
            values.append(value)
        if not fields:
            return existing
        values.append(user_id)
        sql = f"UPDATE users SET {', '.join(fields)}, updated_at = NOW() WHERE id = %s RETURNING *"
        row = execute(sql, tuple(values))
        if row is None:
            return existing
        return {
            "id": row["id"],
            "email": row["email"],
            "full_name": row.get("full_name"),
            "role": row["role"],
            "is_active": row.get("is_active", True),
            "created_at": row.get("created_at"),
            "updated_at": row.get("updated_at"),
        }

    @staticmethod
    def delete_user(user_id: str):
        existing = UsersRepository.get_user(user_id)
        if existing is None:
            return False
        execute("DELETE FROM users WHERE id = %s", (user_id,))
        return True
