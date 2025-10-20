from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.auth.schemas import RegisterRequest, LoginRequest, TokenResponse
from app.auth.security import hash_password, verify_password, create_access_token
from app.models.users import Usuario
from app.db.users_engine import get_db_users

router = APIRouter(prefix="/auth/usuario", tags=["Auth Usuario"])

@router.post("/register", status_code=status.HTTP_201_CREATED)
def register_usuario(data: RegisterRequest, db: Session = Depends(get_db_users)):
    # Check if login exists
    if db.query(Usuario).filter(Usuario.login == data.login).first():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Login já cadastrado"
        )
    
    # Check if email exists
    if db.query(Usuario).filter(Usuario.email == data.email).first():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Email já cadastrado"
        )
    
    # Create user
    novo_usuario = Usuario(
        login=data.login,
        email=data.email,
        senha_hash=hash_password(data.senha)
    )
    db.add(novo_usuario)
    db.commit()
    
    return {"message": "Usuário cadastrado com sucesso"}

@router.post("/login", response_model=TokenResponse)
def login_usuario(data: LoginRequest, db: Session = Depends(get_db_users)):
    usuario = db.query(Usuario).filter(Usuario.login == data.login).first()
    
    if not usuario or not verify_password(data.senha, usuario.senha_hash):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Login ou senha incorretos"
        )
    
    token_data = {
        "sub": usuario.login,
        "email": usuario.email,
        "role": "usuario"
    }
    
    access_token = create_access_token(token_data)
    
    return TokenResponse(
        access_token=access_token,
        role="usuario",
        login=usuario.login,
        email=usuario.email
    )
