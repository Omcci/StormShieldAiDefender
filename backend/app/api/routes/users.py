from __future__ import annotations

from fastapi import APIRouter, HTTPException, Query

from app.api.controllers.users_controller import (
    create_user as create_user_controller,
    delete_user as delete_user_controller,
    get_user as get_user_controller,
    list_users as list_users_controller,
    update_user as update_user_controller,
)

router = APIRouter(tags=["users"])


@router.get("/users")
async def list_users(page: int = Query(default=1, ge=1), page_size: int = Query(default=20, ge=1, le=100)):
    return list_users_controller(page, page_size)


@router.get("/users/{user_id}")
async def get_user(user_id: str):
    return get_user_controller(user_id)


@router.post("/users")
async def create_user(body: dict):
    return create_user_controller(body)


@router.patch("/users/{user_id}")
async def update_user(user_id: str, body: dict):
    return update_user_controller(user_id, body)


@router.delete("/users/{user_id}")
async def delete_user(user_id: str):
    return delete_user_controller(user_id)
