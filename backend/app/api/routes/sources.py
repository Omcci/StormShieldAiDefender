from __future__ import annotations

from fastapi import APIRouter, Depends

from app.core.security import require_role

from app.api.controllers.sources_controller import (
    create_source as create_source_controller,
    delete_source as delete_source_controller,
    get_source as get_source_controller,
    list_sources as list_sources_controller,
    update_source as update_source_controller,
)

router = APIRouter(tags=["sources"])


@router.get("/sources")
async def list_sources():
    return list_sources_controller()


@router.get("/sources/{source_id}")
async def get_source(source_id: str):
    return get_source_controller(source_id)


@router.patch("/sources/{source_id}", dependencies=[Depends(require_role("ADMIN"))])
async def update_source(source_id: str, body: dict):
    return update_source_controller(source_id, body)


@router.post("/sources", dependencies=[Depends(require_role("ADMIN"))])
async def create_source(body: dict):
    return create_source_controller(body)


@router.delete("/sources/{source_id}", dependencies=[Depends(require_role("ADMIN"))])
async def delete_source(source_id: str):
    return delete_source_controller(source_id)
