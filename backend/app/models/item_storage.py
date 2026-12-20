from sqlalchemy import Column, Integer, BigInteger
from sqlalchemy.dialects.postgresql import UUID
from app.core.database import Base

class ItemStorage(Base):
    __tablename__ = "ItemStorage"
    __table_args__ = {"schema": "data"}

    Id = Column(UUID(as_uuid=True), primary_key=True)
    Money = Column(BigInteger, nullable=False, default=0)