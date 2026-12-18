from __future__ import annotations

import base64
import binascii
import hashlib
import hmac
import json
import logging
import secrets
import time
from typing import Any

from fastapi import Depends, HTTPException, Request

from app.core.config import settings

logger = logging.getLogger(__name__)

SESSION_COOKIE_NAME = "session"
PBKDF2_ITERATIONS = 600_000
_PBKDF2_SCHEME = "pbkdf2_sha256"

# Sans SESSION_SECRET, une clé aléatoire est générée au démarrage : les sessions sont invalidées à chaque redémarrage.
_SESSION_KEY = (settings.session_secret or secrets.token_urlsafe(32)).encode("utf-8")
if not settings.session_secret:
    logger.warning("SESSION_SECRET non défini : les sessions seront invalidées à chaque redémarrage.")


def hash_password(password: str) -> str:
    salt = secrets.token_bytes(16)
    digest = hashlib.pbkdf2_hmac("sha256", password.encode("utf-8"), salt, PBKDF2_ITERATIONS)
    return f"{_PBKDF2_SCHEME}${PBKDF2_ITERATIONS}${salt.hex()}${digest.hex()}"


def verify_password(password: str, stored: str | None) -> bool:
    if not stored:
        return False
    try:
        scheme, iterations, salt_hex, digest_hex = stored.split("$")
        if scheme != _PBKDF2_SCHEME:
            return False
        digest = hashlib.pbkdf2_hmac(
            "sha256", password.encode("utf-8"), bytes.fromhex(salt_hex), int(iterations)
        )
    except ValueError:
        # Hash malformé (ex. "temporary-hash" des comptes créés sans mot de passe).
        return False
    return hmac.compare_digest(digest.hex(), digest_hex)


def _sign(payload: str) -> str:
    return hmac.new(_SESSION_KEY, payload.encode("utf-8"), hashlib.sha256).hexdigest()


def create_session_token(user_id: str, role: str, ttl_seconds: int) -> str:
    body = json.dumps(
        {"sub": user_id, "role": role, "exp": int(time.time()) + ttl_seconds},
        separators=(",", ":"),
    ).encode("utf-8")
    payload = base64.urlsafe_b64encode(body).rstrip(b"=").decode("ascii")
    return f"{payload}.{_sign(payload)}"


def read_session_token(token: str) -> dict[str, Any] | None:
    try:
        payload, signature = token.split(".")
    except ValueError:
        return None
    if not hmac.compare_digest(signature, _sign(payload)):
        return None
    try:
        data = json.loads(base64.urlsafe_b64decode(payload + "=" * (-len(payload) % 4)))
    except (ValueError, binascii.Error):
        return None
    if not isinstance(data, dict) or data.get("exp", 0) < time.time():
        return None
    return data


def get_current_session(request: Request) -> dict[str, Any]:
    token = request.cookies.get(SESSION_COOKIE_NAME)
    session = read_session_token(token) if token else None
    if session is None:
        raise HTTPException(status_code=401, detail={"message": "Session absente ou expirée."})
    return session


def require_role(*roles: str):
    def dependency(session: dict[str, Any] = Depends(get_current_session)) -> dict[str, Any]:
        if session.get("role") not in roles:
            raise HTTPException(status_code=403, detail={"message": "Accès refusé."})
        return session

    return dependency
