from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from app.testes.schemas import SubmitTesteRequest, TesteResponse, MeusResultadosResponse, TesteListItem
from app.testes.service import calcular_resultado
from app.models.testes import Teste
from app.db.testes_engine import get_db_testes
from app.deps import get_usuario, get_especialista

router = APIRouter(prefix="/teste", tags=["Testes"])

@router.post("/responder", response_model=TesteResponse, status_code=201)
def responder_teste(
    data: SubmitTesteRequest,
    user: dict = Depends(get_usuario),
    db: Session = Depends(get_db_testes)
):
    total_sim, resultado, mensagem = calcular_resultado(data.respostas)
    
    novo_teste = Teste(
        usuario_login=user["sub"],
        usuario_email=user["email"],
        respostas_json=data.respostas.model_dump(),
        total_sim=total_sim,
        resultado=resultado
    )
    
    db.add(novo_teste)
    db.commit()
    
    return TesteResponse(
        total_sim=total_sim,
        resultado=resultado,
        mensagem=mensagem
    )

@router.get("/meus-resultados", response_model=MeusResultadosResponse)
def meus_resultados(
    page: int = Query(1, ge=1),
    page_size: int = Query(10, ge=1, le=100),
    user: dict = Depends(get_usuario),
    db: Session = Depends(get_db_testes)
):
    query = db.query(Teste).filter(Teste.usuario_login == user["sub"])
    total = query.count()
    
    testes = query.order_by(Teste.created_at.desc())\
        .offset((page - 1) * page_size)\
        .limit(page_size)\
        .all()
    
    return MeusResultadosResponse(
        testes=[TesteListItem.model_validate(t) for t in testes],
        total=total,
        page=page,
        page_size=page_size
    )

@router.get("/especialista/testes", response_model=MeusResultadosResponse, tags=["Especialista"])
def listar_testes_usuarios(
    page: int = Query(1, ge=1),
    page_size: int = Query(10, ge=1, le=100),
    email: str = Query(None),
    login: str = Query(None),
    user: dict = Depends(get_especialista),
    db: Session = Depends(get_db_testes)
):
    query = db.query(Teste)
    
    if email:
        query = query.filter(Teste.usuario_email.contains(email))
    if login:
        query = query.filter(Teste.usuario_login.contains(login))
    
    total = query.count()
    
    testes = query.order_by(Teste.created_at.desc())\
        .offset((page - 1) * page_size)\
        .limit(page_size)\
        .all()
    
    return MeusResultadosResponse(
        testes=[TesteListItem.model_validate(t) for t in testes],
        total=total,
        page=page,
        page_size=page_size
    )
