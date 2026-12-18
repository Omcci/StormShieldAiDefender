from __future__ import annotations

from app.repositories.system_repository import SystemRepository


def get_system_status_data():
    return SystemRepository.get_status()


def get_analysts_data():
    return SystemRepository.get_analysts()
