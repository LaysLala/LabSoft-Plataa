from pydantic import BaseModel, EmailStr, field_validator

class RegisterRequest(BaseModel):
    login: str
    email: EmailStr
    senha: str
    
    @field_validator('login')
    @classmethod
    def validate_login(cls, v):
        if len(v) < 3 or len(v) > 50:
            raise ValueError('Login deve ter entre 3 e 50 caracteres')
        return v.strip()
    
    @field_validator('senha')
    @classmethod
    def validate_senha(cls, v):
        if len(v) < 6:
            raise ValueError('Senha deve ter no mínimo 6 caracteres')
        return v

class LoginRequest(BaseModel):
    login: str
    senha: str

class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    role: str
    login: str
    email: str
