from sqlalchemy.orm import Session
from app.models.character import Character

def get_top_characters(db: Session, limit: int):
  return (
        db.query(Character)
        .order_by(Character.Experience.desc())
        .limit(limit)
        .all()
    )