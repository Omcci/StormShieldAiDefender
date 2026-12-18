from __future__ import annotations

from app.services.system_service import get_analysts_data, get_system_status_data


def get_system_status():
    return get_system_status_data()


def get_analysts():
    return get_analysts_data()
