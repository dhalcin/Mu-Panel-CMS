from pydantic import BaseModel, Field
from typing import List

class LoginRequest(BaseModel):
    username: str = Field(..., min_length=3, max_length=10)
    password: str = Field(..., min_length=6, max_length=50)

class CharacterSummary(BaseModel):
    name: str
    class_name: str
    level: int
    resets: int

class AccountSummary(BaseModel):
    username: str
    character_count: int
    characters: List[CharacterSummary]