from pydantic import BaseModel, field_validator
from datetime import datetime

class RespostasTriagem(BaseModel):
    q1: bool
    q2: bool
    q3: bool
    q4: bool
    q5: bool
    q6: bool
    q7: bool
    q8: bool

class SubmitTesteRequest(BaseModel):
    respostas: RespostasTriagem

class TesteResponse(BaseModel):
    total_sim: int
    resultado: str
    mensagem: str

class TesteListItem(BaseModel):
    id: int
    usuario_login: str
    usuario_email: str
    total_sim: int
    resultado: str
    created_at: datetime
    
    class Config:
        from_attributes = True

class MeusResultadosResponse(BaseModel):
    testes: list[TesteListItem]
    total: int
    page: int
    page_size: int
