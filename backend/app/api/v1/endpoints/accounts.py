from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.schemas.account import AccountCreate
from app.services import account_service

router = APIRouter()

@router.post("/create-account", status_code=201)
def create_account(payload: AccountCreate, db: Session = Depends(get_db)):
    try:
        account = account_service.create_account(db, payload)
        return {
            "status": "ok",
            "message": "Account created successfully",
            "username": account.LoginName
        }
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))