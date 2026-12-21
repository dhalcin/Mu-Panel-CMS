import os
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker, declarative_base
from dotenv import load_dotenv

load_dotenv()

DATABASE_URL = os.getenv("DATABASE_URL")

CORS_ORIGINS = os.getenv("CORS_ORIGINS", "http://localhost:5500").split(",")

engine = create_engine(DATABASE_URL, pool_pre_ping=True) # connects to the database

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

Base = declarative_base()

def get_db():
    db = SessionLocal()
    try:
        yield db # yield instead of return
    finally:
        db.close() # It ensures that it is closed when the endpoint finishes.