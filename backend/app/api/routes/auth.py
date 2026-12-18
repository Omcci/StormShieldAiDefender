from __future__ import annotations

from fastapi import APIRouter, Response, status

from app.api.controllers.auth_controller import login_user, logout_user
from app.models.schemas import LoginRequest

router = APIRouter(prefix="/auth", tags=["auth"])


@router.post("/login", status_code=status.HTTP_200_OK)
async def login(payload: LoginRequest, response: Response):
    return login_user(payload, response)


@router.post("/logout", status_code=status.HTTP_204_NO_CONTENT)
async def logout(response: Response):
    return logout_user(response)
