import bcrypt
from sqlalchemy.orm import Session
from app.models.account import Account
from app.repositories import account_repo
from app.schemas.account import AccountCreate

def create_account(db: Session, data: AccountCreate):
    # Verificar si el usuario ya existe
    existing = db.query(Account).filter(Account.LoginName == data.username).first()
    if existing:
        raise ValueError("The username is already in use.")

    # Generar el hash de la contraseña con bcrypt
    salt = bcrypt.gensalt(rounds=11)
    hashed_password = bcrypt.hashpw(data.password.encode('utf-8'), salt).decode('utf-8')

    # Llamar al repositorio para guardar
    account = account_repo.create_account_with_vault(
        db=db,
        username=data.username,
        password_hash=hashed_password,
        email=data.email,
        security_code=data.security_code
    )
    return account