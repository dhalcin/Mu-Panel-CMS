from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.schemas.auth import LoginRequest
from app.services import auth_service

router = APIRouter()

@router.post("/login")
def login(payload: LoginRequest, db: Session = Depends(get_db)):
    try:
        result = auth_service.login(db, payload)
        return result
    except ValueError as e:
        raise HTTPException(status_code=401, detail=str(e))