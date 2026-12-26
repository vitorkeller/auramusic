from functools import lru_cache

from pydantic import Field
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    """Única porta de entrada das variáveis de ambiente (e do .env)."""

    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    database_url: str
    secret_key: str = Field(min_length=32)
    access_token_expire_minutes: int = 120
    allowed_origins: str = "http://localhost:3000"  # separadas por vírgula
    cookie_secure: bool = True  # use false apenas em desenvolvimento sem HTTPS
    cloudinary_url: str | None = None

    @property
    def allowed_origin_list(self) -> list[str]:
        return [
            origin.strip()
            for origin in self.allowed_origins.split(",")
            if origin.strip()
        ]


@lru_cache
def get_settings() -> Settings:
    return Settings()
