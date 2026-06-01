from pathlib import Path

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    app_name: str = "ootd-api"
    # Comma-separated list of allowed CORS origins.
    cors_origins: str = "http://localhost:3000"
    # Directory holding MDX course content, relative to repo root.
    content_dir: Path = Path(__file__).resolve().parents[2] / "content"

    @property
    def cors_origin_list(self) -> list[str]:
        return [o.strip() for o in self.cors_origins.split(",") if o.strip()]


settings = Settings()
