from __future__ import annotations

from app.services.overview_service import get_overview_data


def get_overview(range_value: str):
    return get_overview_data(range_value)
