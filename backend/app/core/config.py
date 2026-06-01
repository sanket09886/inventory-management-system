from functools import lru_cache

from pydantic import Field
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    app_name: str = "Inventory & Order Management API"
    environment: str = "development"
    database_url: str = Field(
        default="postgresql+psycopg://inventory_user:change_me@localhost:5432/inventory_db"
    )
    frontend_url: str = "https://inventory-management-system-2op9.vercel.app"
    backend_url: str = "http://localhost:8000"
    api_v1_prefix: str = "/api/v1"

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        case_sensitive=False,
        extra="ignore",
    )


@lru_cache
def get_settings() -> Settings:
    return Settings()

