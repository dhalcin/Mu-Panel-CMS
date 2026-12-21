import bcrypt
from sqlalchemy.orm import Session
from app.models.account import Account
from app.models.character import Character
from app.schemas.auth import LoginRequest
from app.services.ranking_service import calculate_level

def login(db: Session, data: LoginRequest):
    username = data.username
    password = data.password

    # 1. Buscar la cuenta
    account = db.query(Account).filter(Account.LoginName == username).first()
    if not account:
        raise ValueError("Usuario o contraseña incorrectos.")

    # 2. Verificar la contraseña con bcrypt
    if not bcrypt.checkpw(password.encode('utf-8'), account.PasswordHash.encode('utf-8')):
        raise ValueError("Usuario o contraseña incorrectos.")

    # 3. Obtener los personajes de la cuenta
    characters_db = db.query(Character).filter(Character.AccountId == account.Id).all()

    # 4. Formatear la respuesta
    characters = []
    for char in characters_db:
        raw_class = char.character_class.Name if char.character_class else ""
        class_name = raw_class.split("|")[0].strip() if raw_class else "Aventurero"
        level = calculate_level(char.Experience)
        characters.append({
            "name": char.Name,
            "class_name": class_name,
            "level": level,
            "resets": 0
        })

    return {
        "username": account.LoginName,
        "character_count": len(characters),
        "characters": characters
    }