from sqlalchemy import not_
from sqlalchemy.orm import Session
from app.models.character import Character

# Prefijos de cuents de prueba de OpenMu
TEST_PREFIXES = ["ancient", "test", "quest", "socket"]

def get_top_characters(db: Session, limit: int, search: str = None):
    query = db.query(Character)
    for prefix in TEST_PREFIXES:
        query = query.filter(not_(Character.Name.ilike(f"{prefix}%")))
    return query.order_by(Character.Experience.desc()).limit(limit).all()