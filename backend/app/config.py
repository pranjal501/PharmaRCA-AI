from pathlib import Path
from functools import lru_cache
from pydantic_settings import BaseSettings, SettingsConfigDict


ROOT_DIR = Path(__file__).resolve().parents[2]


class Settings(BaseSettings):
    app_name: str = "AIVOA QMS - API Root Cause Analysis"
    groq_api_key: str = ""
    groq_model: str = "openai/gpt-oss-120b"
    jwt_secret_key: str = "aivoa-qms-dev-jwt-secret-change-in-production"
    jwt_expire_minutes: int = 720
    database_url: str = "postgresql+psycopg2://aivoa:aivoa_qms_pass@localhost:5432/aivoa_rca_qms"
    sqlite_fallback_path: str = str(ROOT_DIR / "rca_qms.db")
    cors_origins: str = "http://localhost:5173,http://localhost:8000"

    model_config = SettingsConfigDict(
        env_file=str(ROOT_DIR / ".env"),
        env_file_encoding="utf-8",
        extra="ignore",
    )

    @property
    def cors_origin_list(self) -> list[str]:
        return [origin.strip() for origin in self.cors_origins.split(",") if origin.strip()]


@lru_cache
def get_settings() -> Settings:
    return Settings()
