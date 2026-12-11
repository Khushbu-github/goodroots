from pathlib import Path

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    database_url: str = "sqlite:///./health_awareness.db"
    admin_username: str = "coordinator"
    admin_password: str = ""
    secret_key: str = ""
    upload_dir: str = "./uploads"
    cors_origins: str = ""
    google_client_id: str = ""
    google_client_secret: str = ""
    google_redirect_uri: str = ""
    app_frontend_url: str = "http://localhost:8080"

    model_config = SettingsConfigDict(env_file=Path(__file__).resolve().parents[2] / ".env", extra="ignore")


settings = Settings()
