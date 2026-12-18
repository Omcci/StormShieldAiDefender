from __future__ import annotations

from app.repositories.overview_repository import OverviewRepository


def get_overview_data(range_value: str):
    normalized = range_value if range_value in {"24h", "7d"} else "24h"
    return OverviewRepository.get_overview(normalized)
