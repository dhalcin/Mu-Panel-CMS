from sqlalchemy import Column, String, Integer, SmallInteger, Boolean, DateTime
from sqlalchemy.dialects.postgresql import UUID
from app.core.database import Base

class Account(Base):
    __tablename__ = "Account"
    __table_args__ = {"schema": "data"}

    Id = Column(UUID(as_uuid=True), primary_key=True)
    VaultId = Column(UUID(as_uuid=True), nullable=False)
    LoginName = Column(String(10), nullable=False, unique=True)
    PasswordHash = Column(String, nullable=False)
    SecurityCode = Column(String, nullable=False)
    EMail = Column(String, nullable=False)
    RegistrationDate = Column(DateTime(timezone=True), nullable=False)
    State = Column(Integer, nullable=False)
    TimeZone = Column(SmallInteger, nullable=False)
    VaultPassword = Column(String, nullable=False)
    IsVaultExtended = Column(Boolean, nullable=False)
    IsTemplate = Column(Boolean, nullable=False, default=False)
    LanguageIsoCode = Column(String(3), nullable=False, default="en")
    IsBot = Column(Boolean, nullable=False, default=False)
    IsNetworkObservationActive = Column(Boolean, nullable=False, default=False)
    GoblinPoints = Column(Integer, nullable=False, default=0)
    WCoinC = Column(Integer, nullable=False, default=0)
    WCoinP = Column(Integer, nullable=False, default=0)