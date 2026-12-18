from __future__ import annotations

from pydantic import SecretStr
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    app_name: str = "StormShield AI Defender"
    api_prefix: str = "/api"
    environment: str = "development"
    debug: bool = True
    cors_origins: str = "*"
    database_url: SecretStr = SecretStr("postgresql+psycopg://postgres:postgres@localhost:5432/stormshieldai_db")

    @property
    def cors_origins_list(self) -> list[str]:
        value = self.cors_origins.strip()
        if not value or value == "*":
            return ["*"]
        return [item.strip() for item in value.split(",") if item.strip()]

    @property
    def database_url_value(self) -> str:
        return self.database_url.get_secret_value()

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore",
    )


settings = Settings()
