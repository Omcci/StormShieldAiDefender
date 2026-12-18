from __future__ import annotations

from __future__ import annotations

from fastapi import Response

from app.models.schemas import LoginRequest
from app.services.auth_service import login_user as login_service, logout_user as logout_service


def login_user(payload: LoginRequest, response: Response):
    return login_service(payload, response)


def logout_user(response: Response):
    logout_service(response)
