from __future__ import annotations

from app.services.logs_service import get_logs_data


def get_logs(payload: dict):
    return get_logs_data(payload)
