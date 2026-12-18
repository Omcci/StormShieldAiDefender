from __future__ import annotations

from fastapi import HTTPException, Response

from app.models.schemas import LoginRequest, User


def login_user(payload: LoginRequest):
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
        value="stormshield-session",
        httponly=True,
        samesite="lax",
        secure=False,
    )
    return {"user": user.model_dump()}, response


def logout_user(response: Response | None = None):
    resp = response or Response(status_code=204)
    resp.delete_cookie(key="session")
    return resp
