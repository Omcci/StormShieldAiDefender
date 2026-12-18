from __future__ import annotations

from app.repositories.logs_repository import LogsRepository


def get_logs_data(payload: dict):
    return LogsRepository.list_logs(payload)
