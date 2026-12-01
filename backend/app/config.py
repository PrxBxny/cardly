from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    # Значения берутся из переменных окружения или из файла .env
    database_url: str = "sqlite:///./vspomni.db"
    # Значения по умолчанию нет: пока ключ не задан, приложение не запустится
    secret_key: str
    access_token_expire_minutes: int = 60
    cors_origins: str = "http://localhost:3000,http://127.0.0.1:3000"

    model_config = SettingsConfigDict(env_file=".env", extra="ignore")


settings = Settings() # type: ignore
