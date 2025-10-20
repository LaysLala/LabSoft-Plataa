from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.config import settings
from app.auth.routers_usuario import router as auth_usuario_router
from app.auth.routers_especialista import router as auth_especialista_router
from app.testes.routers import router as testes_router
from app.dados.routers import router as dados_router

app = FastAPI(
    title="Plataa - Plataforma de Triagem e Apoio ao Autismo",
    description="API para triagem de autismo e análise de dados do IBGE",
    version="1.0.0"
)

# CORS
origins = settings.CORS_ORIGINS.split(",")
app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Routes
app.include_router(auth_usuario_router)
app.include_router(auth_especialista_router)
app.include_router(testes_router)
app.include_router(dados_router)

@app.get("/health")
def health_check():
    return {"status": "ok"}

@app.get("/")
def root():
    return {
        "message": "Plataa API - Plataforma de Triagem e Apoio ao Autismo",
        "docs": "/docs"
    }
