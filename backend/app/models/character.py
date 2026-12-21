from sqlalchemy import Column, String, Integer, BigInteger, ForeignKey
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import relationship
from app.core.database import Base

class Character(Base):
    __tablename__ = "Character"
    __table_args__ = {"schema": "data"} # OpenMU usa el esquema "data"

    # Columnas principales (basadas en el esquema de OpenMU)
    Id = Column(UUID(as_uuid=True), primary_key=True, index=True)
    AccountId = Column(UUID(as_uuid=True), ForeignKey("data.Account.Id"))
    Name = Column(String, nullable=False, unique=True)
    Experience = Column(BigInteger, default=0)
    MasterExperience = Column(BigInteger, default=0)
    PlayerKillCount = Column(Integer, default=0)
    CharacterClassId = Column(UUID(as_uuid=True), ForeignKey("config.CharacterClass.Id"))

    # ORM: me permite acceder a "char.character_class.Name"
    character_class = relationship("CharacterClass", lazy="joined")