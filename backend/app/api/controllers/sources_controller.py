from __future__ import annotations

from app.services.sources_service import (
    create_source_data,
    delete_source_data,
    get_source_data,
    list_sources_data,
    update_source_data,
)


def list_sources():
    return list_sources_data()


def get_source(source_id: str):
    return get_source_data(source_id)


def update_source(source_id: str, body: dict):
    return update_source_data(source_id, body)


def create_source(body: dict):
    return create_source_data(body)


def delete_source(source_id: str):
    return delete_source_data(source_id)
