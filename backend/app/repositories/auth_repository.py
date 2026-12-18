from __future__ import annotations

from app.core.database import fetch_one


class AuthRepository:
    @staticmethod
    def find_user_by_email(email: str):
        # Les erreurs de base remontent jusqu'au gestionnaire global (503) au lieu d'être masquées en "identifiants invalides".
        return fetch_one(
            "SELECT id, email, full_name, role, is_active, password_hash "
            "FROM users WHERE LOWER(email) = LOWER(%s) LIMIT 1",
            (email,),
        )
