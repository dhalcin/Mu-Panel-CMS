from pydantic import BaseModel, Field

class AccountCreate(BaseModel):
    username: str = Field(..., min_length=3, max_length=10)
    password: str = Field(..., min_length=6, max_length=50)
    email: str = Field(default="email_code_prax@muonline.com", min_length=5, max_length=100) # EmailStr
    security_code: str = Field(default="12345678", max_length=8)

    