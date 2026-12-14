from sqlalchemy import Column, String, Integer, BigInteger
from sqlalchemy.dialects.postgresql import UUID
from app.core.database import Base

class Character(Base):
    __tablename__ = "Character"
    __table_args__ = {"schema": "data"} # OpenMU usa el esquema "data"

    # Columnas principales (basadas en el esquema de OpenMU)
    Id = Column(UUID(as_uuid=True), primary_key=True, index=True)
    Name = Column(String, nullable=False, unique=True)
    Experience = Column(BigInteger, default=0)
    PlayerKillCount = Column(Integer, default=0)