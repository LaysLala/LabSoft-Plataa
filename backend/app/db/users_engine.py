from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from app.config import settings
from app.models.users import Base
import os

os.makedirs(os.path.dirname(settings.DB_USERS_PATH), exist_ok=True)

engine = create_engine(f"sqlite:///{settings.DB_USERS_PATH}", connect_args={"check_same_thread": False})
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

Base.metadata.create_all(bind=engine)

def get_db_users():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
