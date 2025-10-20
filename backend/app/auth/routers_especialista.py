from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.auth.schemas import RegisterRequest, LoginRequest, TokenResponse
from app.auth.security import hash_password, verify_password, create_access_token
from app.models.especialistas import Especialista
from app.db.especialistas_engine import get_db_especialistas

router = APIRouter(prefix="/auth/especialista", tags=["Auth Especialista"])

@router.post("/register", status_code=status.HTTP_201_CREATED)
def register_especialista(data: RegisterRequest, db: Session = Depends(get_db_especialistas)):
    # Check if login exists
    if db.query(Especialista).filter(Especialista.login == data.login).first():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Login já cadastrado"
        )
    
    # Check if email exists
    if db.query(Especialista).filter(Especialista.email == data.email).first():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Email já cadastrado"
        )
    
    # Create especialista
    novo_especialista = Especialista(
        login=data.login,
        email=data.email,
        senha_hash=hash_password(data.senha)
    )
    db.add(novo_especialista)
    db.commit()
    
    return {"message": "Especialista cadastrado com sucesso"}

@router.post("/login", response_model=TokenResponse)
def login_especialista(data: LoginRequest, db: Session = Depends(get_db_especialistas)):
    especialista = db.query(Especialista).filter(Especialista.login == data.login).first()
    
    if not especialista or not verify_password(data.senha, especialista.senha_hash):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Login ou senha incorretos"
        )
    
    token_data = {
        "sub": especialista.login,
        "email": especialista.email,
        "role": "especialista"
    }
    
    access_token = create_access_token(token_data)
    
    return TokenResponse(
        access_token=access_token,
        role="especialista",
        login=especialista.login,
        email=especialista.email
    )
