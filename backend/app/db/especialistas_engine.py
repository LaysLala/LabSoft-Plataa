from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from app.config import settings
from app.models.especialistas import Base
import os

os.makedirs(os.path.dirname(settings.DB_ESPECIALISTAS_PATH), exist_ok=True)

engine = create_engine(f"sqlite:///{settings.DB_ESPECIALISTAS_PATH}", connect_args={"check_same_thread": False})
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

Base.metadata.create_all(bind=engine)

def get_db_especialistas():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
