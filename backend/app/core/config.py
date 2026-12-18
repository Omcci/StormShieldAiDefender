from __future__ import annotations

import json
from pathlib import Path

from pydantic import Field, field_validator
from pydantic_settings import BaseSettings, SettingsConfigDict

DEFAULT_DATABASE_URL = "postgresql://postgres:postgres@localhost:5432/stormshieldai_db"


class Settings(BaseSettings):
    app_name: str = "StormShield AI Defender"
    api_prefix: str = "/api"
    environment: str = "development"
    debug: bool = True
    cors_origins: list[str] | str = Field(
        default=["http://localhost:5173", "http://127.0.0.1:5173"],
        validation_alias="CORS_ORIGINS",
    )
    database_url: str = Field(
        default=DEFAULT_DATABASE_URL,
        validation_alias="DATABASE_URL",
        repr=False,
    )
    session_secret: str = Field(default="", validation_alias="SESSION_SECRET", repr=False)
    session_ttl_hours: int = Field(default=8, validation_alias="SESSION_TTL_HOURS", ge=1)
    session_remember_days: int = Field(default=30, validation_alias="SESSION_REMEMBER_DAYS", ge=1)

    @field_validator("cors_origins", mode="before")
    @classmethod
    def parse_cors_origins(cls, value):
        if value is None:
            return ["*"]
        if isinstance(value, list):
            return [str(item).strip() for item in value if str(item).strip()]
        if isinstance(value, str):
            raw = value.strip()
            if not raw or raw == "*":
                return ["*"]
            if raw.startswith("[") and raw.endswith("]"):
                try:
                    parsed = json.loads(raw)
                except json.JSONDecodeError:
                    parsed = None
                if isinstance(parsed, list):
                    return [str(item).strip() for item in parsed if str(item).strip()]
            return [item.strip() for item in raw.replace(" ", "").split(",") if item.strip()]
        return [str(value).strip()]

    @field_validator("database_url", mode="before")
    @classmethod
    def parse_database_url(cls, value):
        raw = str(value or "").strip()
        if not raw:
            return DEFAULT_DATABASE_URL
        # psycopg.connect attend une URL libpq : le préfixe SQLAlchemy "+psycopg" n'est pas reconnu.
        for prefix in ("postgresql+psycopg://", "postgresql+psycopg2://"):
            if raw.startswith(prefix):
                return "postgresql://" + raw[len(prefix):]
        return raw

    @property
    def cors_origins_list(self) -> list[str]:
        value = self.cors_origins
        if isinstance(value, str):
            parsed = self.parse_cors_origins(value)
        else:
            parsed = value
        if not parsed or parsed == ["*"]:
            return ["*"]
        return [item for item in parsed if item.strip()]

    @property
    def database_url_value(self) -> str:
        return self.database_url or DEFAULT_DATABASE_URL

    model_config = SettingsConfigDict(
        env_file=Path(__file__).resolve().parents[2] / ".env",
        env_file_encoding="utf-8",
        extra="ignore",
        case_sensitive=False,
    )


settings = Settings()
