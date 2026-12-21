from sqlalchemy.orm import Session
from app.models.account import Account
from app.models.item_storage import ItemStorage
from datetime import datetime, timezone
from app.models.character import Character
import uuid

def create_account_with_vault(
    db: Session,
    username: str,
    password_hash: str,
    email: str,
    security_code: str
):
    account_id = uuid.uuid4()
    vault_id = uuid.uuid4()

    # Crear el baúl (ItemStorage)
    vault = ItemStorage(Id=vault_id)
    db.add(vault)
    db.flush()

    # Crear la cuenta (Account)
    account = Account(
        Id=account_id,
        VaultId=vault_id,
        LoginName=username,
        PasswordHash=password_hash,
        SecurityCode=security_code,
        EMail=email,
        RegistrationDate=datetime.now(timezone.utc),
        State=0,
        TimeZone=0,
        VaultPassword="",
        IsVaultExtended=False,
        IsTemplate=False,
        LanguageIsoCode="en",
        IsBot=False,
        IsNetworkObservationActive=False,
        GoblinPoints=0,
        WCoinC=0,
        WCoinP=0,
    )
    db.add(account)

    # Confirmar la transacción
    db.commit()
    db.refresh(account)
    return account

def get_account_by_username(db: Session, username: str):
    return db.query(Account).filter(Account.LoginName == username).first()

def get_characters_by_account_id(db: Session, account_id):
    return db.query(Character).filter(Character.AccountId == account_id).all()