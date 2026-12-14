from sqlalchemy.orm import Session
from app.repositories import character_repo

def get_ranking(db: Session, limit: int):
    characters_db = character_repo.get_top_characters(db, limit)
    
    if not characters_db:
        return []
        
    result = []
    for char in characters_db:
        result.append({
            "id": str(char.Id),
            "name": char.Name,
            "experience": char.Experience,
            "kills": char.PlayerKillCount
        })
    return result