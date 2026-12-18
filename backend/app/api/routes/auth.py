from __future__ import annotations

from fastapi import APIRouter, HTTPException
from fastapi.responses import Response

from app.models.schemas import LoginRequest, User
from app.services.mock_service import analysts

router = APIRouter(prefix="/auth", tags=["auth"])


@router.post("/login")
async def login(payload: LoginRequest):
    if not payload.username or len(payload.password) < 8:
        raise HTTPException(status_code=401, detail={"message": "Identifiant ou mot de passe incorrect."})

    user = User(
        id=f"usr-{payload.username.lower().replace(' ', '')}",
        username=payload.username,
        role="Analyste SOC",
        name=payload.username,
    )
    response = Response(status_code=200)
    response.set_cookie(
        key="session",
        value="mock-session",
        httponly=True,
        samesite="lax",
        secure=False,
    )
    return {"user": user.model_dump()}


@router.post("/logout")
async def logout():
    response = Response(status_code=204)
    response.delete_cookie(key="session")
    return response
