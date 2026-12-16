from sqlalchemy import Column, String
from sqlalchemy.dialects.postgresql import UUID
from app.core.database import Base

class CharacterClass(Base):
    __tablename__ = "CharacterClass"
    __table_args__ = {"schema": "config"}

    Id = Column(UUID(as_uuid=True), primary_key=True)
    Name = Column(String, nullable=False)