from fastapi import APIRouter, Depends, UploadFile, File, HTTPException, status
from sqlalchemy.orm import Session
from app.db.testes_engine import get_db_testes
from app.models.testes import Upload
from app.deps import get_authenticated_user
from app.config import settings
import os
import openpyxl
from datetime import datetime

router = APIRouter(prefix="/dados", tags=["Dados IBGE"])

os.makedirs(settings.UPLOAD_DIR, exist_ok=True)

def normalize_column(col: str) -> str:
    """Normaliza nome de coluna para comparação"""
    return col.strip().lower().replace("ã", "a").replace("é", "e").replace("í", "i")

@router.post("/upload")
async def upload_planilha(
    file: UploadFile = File(...),
    user: dict = Depends(get_authenticated_user),
    db: Session = Depends(get_db_testes)
):
    # Validate file extension
    if not file.filename.endswith(('.xlsx', '.xls')):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Apenas arquivos .xlsx ou .xls são permitidos"
        )
    
    # Validate file size (10MB max)
    contents = await file.read()
    if len(contents) > 10 * 1024 * 1024:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Arquivo muito grande. Máximo: 10MB"
        )
    
    # Save file
    timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
    filename = f"{timestamp}_{file.filename}"
    filepath = os.path.join(settings.UPLOAD_DIR, filename)
    
    with open(filepath, "wb") as f:
        f.write(contents)
    
    # Read and validate Excel
    try:
        wb = openpyxl.load_workbook(filepath, read_only=True)
        ws = wb.active
        
        # Get headers
        headers = [cell.value for cell in ws[1]]
        normalized_headers = [normalize_column(str(h)) if h else "" for h in headers]
        
        # Validate required columns
        required = ["regiao", "indicador", "valor", "ano"]
        missing = [col for col in required if col not in normalized_headers]
        
        if missing:
            os.remove(filepath)
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Colunas obrigatórias ausentes: {', '.join(missing)}. Encontradas: {', '.join([h for h in headers if h])}"
            )
        
        # Get preview (first 50 rows)
        rows = []
        for idx, row in enumerate(ws.iter_rows(min_row=2, values_only=True), start=2):
            if idx > 51:  # header + 50 rows
                break
            row_dict = {headers[i]: row[i] for i in range(len(headers)) if i < len(row)}
            rows.append(row_dict)
        
        rows_count = ws.max_row - 1  # excluding header
        
        # Save metadata
        upload_record = Upload(
            filename=filename,
            uploader_login=user["sub"],
            uploader_role=user["role"],
            rows_count=rows_count
        )
        db.add(upload_record)
        db.commit()
        
        return {
            "message": "Planilha enviada com sucesso",
            "filename": filename,
            "rows_count": rows_count,
            "preview": rows[:50]
        }
        
    except openpyxl.utils.exceptions.InvalidFileException:
        os.remove(filepath)
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Arquivo Excel inválido"
        )
    except Exception as e:
        if os.path.exists(filepath):
            os.remove(filepath)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Erro ao processar planilha: {str(e)}"
        )

@router.get("/resumo")
def obter_resumo(
    user: dict = Depends(get_authenticated_user),
    db: Session = Depends(get_db_testes)
):
    """
    Retorna agregações dos dados para dashboards.
    Por simplicidade, usa dados mock. Em produção, ler do Excel salvo.
    """
    # Mock data - em produção, ler os uploads do usuário
    return {
        "series": {
            "por_ano": [
                {"ano": 2020, "valor": 150},
                {"ano": 2021, "valor": 180},
                {"ano": 2022, "valor": 210},
                {"ano": 2023, "valor": 195}
            ],
            "por_indicador": [
                {"indicador": "Educação", "valor": 300},
                {"indicador": "Saúde", "valor": 250},
                {"indicador": "Emprego", "valor": 185}
            ]
        },
        "tabela": [
            {"regiao": "Sul", "indicador": "Educação", "ano": 2023, "valor": 85},
            {"regiao": "Sudeste", "indicador": "Saúde", "ano": 2023, "valor": 90},
            {"regiao": "Norte", "indicador": "Emprego", "ano": 2023, "valor": 70}
        ]
    }
