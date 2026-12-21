import math
from sqlalchemy.orm import Session
from app.repositories import character_repo

def calculate_level(experience: int) -> int:
    return min(400, int(math.sqrt(experience / 100)) + 1)

def get_ranking(db: Session, limit: int, search: str = None):
    characters_db = character_repo.get_top_characters(db, limit, search)
    
    if not characters_db:
        return []
        
    players = []
    for index, char in enumerate(characters_db, start=1):
        raw_class = char.character_class.Name if char.character_class else ""
        class_name = raw_class.split("|")[0].strip() if raw_class else "Aventurero"
        players.append({
            "position": index,
            "name": char.Name,
            "className": class_name,
            "level": calculate_level(char.Experience),
            "resets": 0,  # reset default
        })

    return {"players": players}