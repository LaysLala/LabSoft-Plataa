from pydantic_settings import BaseSettings

class Settings(BaseSettings):
    JWT_SECRET: str = "dev-secret-key"
    JWT_EXPIRES_MINUTES: int = 120
    CORS_ORIGINS: str = "http://localhost:5173"
    
    DB_USERS_PATH: str = "db/db_users.sqlite"
    DB_ESPECIALISTAS_PATH: str = "db/db_especialistas.sqlite"
    DB_TESTES_PATH: str = "db/db_testes.sqlite"
    
    UPLOAD_DIR: str = "uploads"
    
    class Config:
        env_file = ".env"
        case_sensitive = True

settings = Settings()
