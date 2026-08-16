from pydantic import BaseModel, EmailStr, Field
from datetime import datetime
from typing import Optional


class FarmerCreate(BaseModel):
    """Shape of data required to sign up a new farmer."""
    full_name: str = Field(..., min_length=2, max_length=100)
    email: EmailStr
    phone: Optional[str] = None
    password: str = Field(..., min_length=6)
    state: Optional[str] = None
    district: Optional[str] = None
    village: Optional[str] = None
    preferred_language: Optional[str] = "en"


class FarmerLogin(BaseModel):
    """Shape of data required to log in."""
    email: EmailStr
    password: str


class FarmerResponse(BaseModel):
    """Shape of data sent back to the client. Never includes password_hash."""
    id: int
    full_name: str
    email: EmailStr
    phone: Optional[str]
    state: Optional[str]
    district: Optional[str]
    village: Optional[str]
    preferred_language: str
    created_at: datetime

    class Config:
        from_attributes = True  # allows reading directly from SQLAlchemy model


class Token(BaseModel):
    """Shape of the JWT response after successful login/signup."""
    access_token: str
    token_type: str = "bearer"

class PasswordChange(BaseModel):
    current_password: str
    new_password: str = Field(..., min_length=6)