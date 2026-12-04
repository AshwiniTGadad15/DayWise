from pathlib import Path

from pydantic import Field
from pydantic_settings import BaseSettings, SettingsConfigDict

BACKEND_ROOT = Path(__file__).resolve().parents[1]


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=BACKEND_ROOT / ".env",
        env_file_encoding="utf-8",
        extra="ignore",
    )

    app_env: str = "development"
    api_prefix: str = "/api/v1"
    database_path: Path = Field(
        default=BACKEND_ROOT / "data" / "daywise.sqlite3",
    )
    mongodb_uri: str | None = None
    mongodb_database: str = "daywise"
    frontend_origins: list[str] = [
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://[::1]:5173",
    ]
    max_upload_size_mb: int = Field(default=10, ge=1, le=50)
    ai_base_url: str | None = None
    ai_api_key: str | None = None
    ai_model: str | None = None

    @property
    def max_upload_size_bytes(self) -> int:
        return self.max_upload_size_mb * 1024 * 1024

    @property
    def resolved_database_path(self) -> Path:
        if self.database_path.is_absolute():
            return self.database_path
        return BACKEND_ROOT / self.database_path


settings = Settings()
