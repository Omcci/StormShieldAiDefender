from __future__ import annotations

from fastapi import HTTPException, Response

from app.models.schemas import LoginRequest
from app.services.auth_service import login_user as login_service, logout_user as logout_service


def login_user(payload: LoginRequest, response: Response):
    try:
        body, auth_response = login_service(payload)
        for key, value in auth_response.headers.items():
            if key.lower() == "set-cookie":
                response.headers[key] = value
        return body
    except HTTPException:
        raise


def logout_user(response: Response):
    logout_service(response)
    return Response(status_code=204)
