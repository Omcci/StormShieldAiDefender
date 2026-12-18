from __future__ import annotations

from __future__ import annotations

from fastapi import HTTPException, Response

from app.core.config import settings
from app.core.security import SESSION_COOKIE_NAME, create_session_token, verify_password
from app.models.schemas import LoginRequest
from app.repositories.auth_repository import AuthRepository

INVALID_CREDENTIALS = {"message": "Identifiant ou mot de passe incorrect."}


def login_user(payload: LoginRequest, response: Response):
    row = AuthRepository.find_user_by_email(payload.username.strip())
    if row is None or not row["is_active"] or not verify_password(payload.password, row["password_hash"]):
        raise HTTPException(status_code=401, detail=INVALID_CREDENTIALS)

    if payload.remember:
        ttl_seconds = settings.session_remember_days * 86400
        cookie_max_age = ttl_seconds
    else:
        ttl_seconds = settings.session_ttl_hours * 3600
        cookie_max_age = None  # cookie de session : supprimé à la fermeture du navigateur

    token = create_session_token(str(row["id"]), row["role"], ttl_seconds)
    response.set_cookie(
        key=SESSION_COOKIE_NAME,
        value=token,
        httponly=True,
        samesite="lax",
        secure=settings.environment == "production",
        max_age=cookie_max_age,
    )
    return {
        "user": {
            "id": str(row["id"]),
            "username": row["email"],
            "role": row["role"],
            "name": row["full_name"] or row["email"],
        }
    }


def logout_user(response: Response):
    response.delete_cookie(key=SESSION_COOKIE_NAME, httponly=True, samesite="lax")
