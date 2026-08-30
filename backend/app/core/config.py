from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    """
    Central place for all environment-based configuration.
    Nothing else in the app should call os.getenv() directly —
    everything imports `settings` from here.
    """
    DATABASE_URL: str
    SECRET_KEY: str
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60
    OPENWEATHER_API_KEY: str  # NEW LINE
    SARVAM_API_KEY: str
    VAPID_PRIVATE_KEY_PEM: str
    VAPID_PUBLIC_KEY: str
    VAPID_CLAIM_EMAIL: str
    SENDGRID_API_KEY: str = ""
    SENDGRID_FROM_EMAIL: str = ""

    class Config:
        env_file = ".env"


# Single shared instance, imported everywhere else in the app
settings = Settings()

