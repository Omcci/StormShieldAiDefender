from __future__ import annotations

from fastapi import HTTPException
from psycopg import errors as pg_errors

from app.repositories.users_repository import UsersRepository


def list_users(page: int, page_size: int):
    items = UsersRepository.list_users()
    start = (page - 1) * page_size
    end = start + page_size
    return {
        "items": items[start:end],
        "total": len(items),
        "page": page,
        "pageSize": page_size,
    }


def get_user(user_id: str):
    user = UsersRepository.get_user(user_id)
    if user is None:
        raise HTTPException(status_code=404, detail={"message": "Utilisateur introuvable."})
    return user


def create_user(payload: dict):
    if not payload.get("email"):
        raise HTTPException(status_code=400, detail={"message": "Email requis."})
    if payload.get("password") and len(payload["password"]) < 8:
        raise HTTPException(status_code=400, detail={"message": "Le mot de passe doit contenir au moins 8 caractères."})
    try:
        return UsersRepository.create_user(payload)
    except pg_errors.UniqueViolation:
        raise HTTPException(status_code=409, detail={"message": "Email déjà utilisé."})


def update_user(user_id: str, payload: dict):
    user = UsersRepository.update_user(user_id, payload)
    if user is None:
        raise HTTPException(status_code=404, detail={"message": "Utilisateur introuvable."})
    return user


def delete_user(user_id: str):
    success = UsersRepository.delete_user(user_id)
    if not success:
        raise HTTPException(status_code=404, detail={"message": "Utilisateur introuvable."})
    return {"success": True, "deleted": user_id}
