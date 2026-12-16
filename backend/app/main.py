from fastapi import FastAPI, Depends
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.services import ranking_service
from fastapi.middleware.cors import CORSMiddleware
from app.services import ranking_service

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # mode dev
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
async def root():
    return {"status": "ok", "message": "Mu-Panel backend running"}

@app.get("/top-characters")
async def get_top_characters(limit: int = 10, db: Session = Depends(get_db)):
    return ranking_service.get_ranking(db, limit)