import os
from fastapi import FastAPI, Depends
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.services import ranking_service
from fastapi.middleware.cors import CORSMiddleware
from app.services import ranking_service
from fastapi.responses import FileResponse
from app.api.v1.endpoints import accounts, auth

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

@app.get("/download-client")
async def download_client():
    file_path = "/path/downloads/Mu_Client.zip"

    if not os.path.exists(file_path):
        return {"error": "The client file is not available yet."}

    return FileResponse(
        path=file_path,
        filename="Mu_Client.zip",
        media_type="application/zip"
    )

@app.get("/top-characters")
async def get_top_characters(limit: int = 10, db: Session = Depends(get_db)):
    return ranking_service.get_ranking(db, limit)

app.include_router(accounts.router, prefix="/api", tags=["accounts"])
app.include_router(auth.router, prefix="/api", tags=["auth"])