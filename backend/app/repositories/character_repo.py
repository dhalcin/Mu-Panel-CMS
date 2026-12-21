from sqlalchemy.orm import Session
from app.models.character import Character

def get_top_characters(db: Session, limit: int, search: str = None):
    query = db.query(Character)
    if search:
        query = query.filter(Character.Name.ilike(f"%{search}%"))
    return query.order_by(Character.Experience.desc()).limit(limit).all()