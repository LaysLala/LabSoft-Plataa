# Plataa - Plataforma de Triagem e Apoio ao Autismo

Plataforma completa para triagem de autismo e análise de dados do IBGE, com dois perfis de acesso (Usuário e Especialista).

## Funcionalidades

### Usuários
- ✅ Cadastro e login
- ✅ Teste de triagem com 8 perguntas (Sim/Não)
- ✅ Visualização de resultados históricos
- ✅ Upload de planilhas IBGE (.xlsx)

### Especialistas
- ✅ Cadastro e login separado
- ✅ Visualização de todas as respostas dos usuários
- ✅ Filtros por email e login
- ✅ Acesso às mesmas funcionalidades de import e dashboards
- ✅ Painel administrativo com KPIs


## Executar Localmente

### Pré-requisitos
- Python 3.11 
- Node.js
- npm 

### Backend

1. **Criar ambiente virtual e instalar dependências:**
```bash
cd backend
python -m venv .venv

# Windows
.venv\Scripts\activate

# Linux/Mac
source .venv/bin/activate

pip install -r requirements.txt
```

2. **Executar o servidor:**
```bash
python -m uvicorn app.main:app --reload
```

O backend estará rodando em `http://localhost:8000`

### Frontend

1. **Instalar dependências:**
```bash
cd frontend
npm install
```

2. **Configurar variáveis de ambiente:**
```bash
cp .env.example .env

3. **Executar em desenvolvimento:**
```bash
npm run dev
```

O frontend estará rodando em `http://localhost:5173`
