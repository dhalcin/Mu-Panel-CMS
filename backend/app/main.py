from fastapi import FastAPI, Depends
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.services import ranking_service

app = FastAPI()

@app.get("/")
async def root():
    return {"status": "ok", "message": "Mu-Panel backend running"}

@app.get("/top-characters")
async def get_top_characters(limit: int = 5, db: Session = Depends(get_db)):
    return {"characters": ranking_service.get_ranking(db, limit)} 