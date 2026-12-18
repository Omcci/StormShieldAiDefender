from __future__ import annotations

from fastapi import HTTPException

from app.repositories.sources_repository import SourcesRepository


def list_sources_data():
    return SourcesRepository.list_sources()


def get_source_data(source_id: str):
    source = SourcesRepository.get_source(source_id)
    if source is None:
        raise HTTPException(status_code=404, detail={"message": "Source introuvable."})
    return source


def update_source_data(source_id: str, body: dict):
    source_ids = {item["id"] for item in SourcesRepository.list_sources()}
    if source_id not in source_ids:
        raise HTTPException(status_code=404, detail={"message": "Source introuvable."})
    if "enabled" not in body:
        raise HTTPException(status_code=400, detail={"message": "Champ « enabled » attendu."})
    return SourcesRepository.update_source(source_id, body)


def create_source_data(body: dict):
    if not body.get("name"):
        raise HTTPException(status_code=400, detail={"message": "Nom de source invalide."})
    return SourcesRepository.create_source(body)


def delete_source_data(source_id: str):
    deleted = SourcesRepository.delete_source(source_id)
    if not deleted:
        raise HTTPException(status_code=404, detail={"message": "Source introuvable."})
    return {"success": True, "deleted": source_id}
