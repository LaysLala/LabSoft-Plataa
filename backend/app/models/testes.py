from sqlalchemy import Column, Integer, String, DateTime, JSON
from sqlalchemy.ext.declarative import declarative_base
from datetime import datetime

Base = declarative_base()

class Teste(Base):
    __tablename__ = "testes"
    
    id = Column(Integer, primary_key=True, index=True)
    usuario_login = Column(String(50), nullable=False, index=True)
    usuario_email = Column(String(255), nullable=False, index=True)
    respostas_json = Column(JSON, nullable=False)
    total_sim = Column(Integer, nullable=False)
    resultado = Column(String(50), nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow, index=True)

class Upload(Base):
    __tablename__ = "uploads"
    
    id = Column(Integer, primary_key=True, index=True)
    filename = Column(String(255), nullable=False)
    uploader_login = Column(String(50), nullable=False)
    uploader_role = Column(String(20), nullable=False)
    rows_count = Column(Integer, nullable=False)
    uploaded_at = Column(DateTime, default=datetime.utcnow)
