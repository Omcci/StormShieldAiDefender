from __future__ import annotations

from app.core.database import fetch_one


class AuthRepository:
    @staticmethod
    def find_user_by_username(username: str):
        try:
            row = fetch_one(
                "SELECT id, email, full_name, role, is_active FROM users WHERE email = %s LIMIT 1",
                (username,),
            )
            return row
        except Exception:
            return None

    @staticmethod
    def validate_credentials(username: str, password: str):
        row = AuthRepository.find_user_by_username(username)
        if row is None:
            return None
        return row
