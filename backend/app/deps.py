from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from app.auth.security import decode_token

security = HTTPBearer()

def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security)) -> dict:
    token = credentials.credentials
    payload = decode_token(token)
    return payload

def require_role(required_role: str):
    def role_checker(user: dict = Depends(get_current_user)) -> dict:
        if user.get("role") != required_role:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail=f"Acesso negado. Requer role: {required_role}"
            )
        return user
    return role_checker

def get_usuario(user: dict = Depends(get_current_user)) -> dict:
    if user.get("role") != "usuario":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Acesso restrito a usuários"
        )
    return user

def get_especialista(user: dict = Depends(get_current_user)) -> dict:
    if user.get("role") != "especialista":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Acesso restrito a especialistas"
        )
    return user

def get_authenticated_user(user: dict = Depends(get_current_user)) -> dict:
    return user
