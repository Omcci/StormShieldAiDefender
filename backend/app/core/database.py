from __future__ import annotations

from contextlib import contextmanager
from typing import Any

import psycopg
from psycopg.rows import dict_row

from app.core.config import settings


@contextmanager
def get_db_connection():
    connection_string = settings.database_url_value
    if not connection_string:
        raise RuntimeError("DATABASE_URL is not configured.")

    conn = psycopg.connect(connection_string, row_factory=dict_row)
    try:
        yield conn
        conn.commit()
    except Exception:
        conn.rollback()
        raise
    finally:
        conn.close()


def fetch_all(query: str, params: tuple[Any, ...] = ()) -> list[dict[str, Any]]:
    with get_db_connection() as conn:
        with conn.cursor() as cur:
            cur.execute(query, params)
            return cur.fetchall()


def fetch_one(query: str, params: tuple[Any, ...] = ()) -> dict[str, Any] | None:
    with get_db_connection() as conn:
        with conn.cursor() as cur:
            cur.execute(query, params)
            return cur.fetchone()


def execute(query: str, params: tuple[Any, ...] = ()) -> list[dict[str, Any]] | dict[str, Any] | None:
    with get_db_connection() as conn:
        with conn.cursor() as cur:
            cur.execute(query, params)
            if cur.description is None:
                # Requête sans résultat (ex. DELETE sans RETURNING).
                return None
            rows = cur.fetchall()
            if rows:
                return rows if len(rows) > 1 else rows[0]
            return None


def execute_scalar(query: str, params: tuple[Any, ...] = ()) -> Any:
    with get_db_connection() as conn:
        with conn.cursor() as cur:
            cur.execute(query, params)
            result = cur.fetchone()
            if result is None:
                return None
            return next(iter(result.values()))
