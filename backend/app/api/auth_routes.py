from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.schemas.farmer import PasswordChange

from app.database.session import get_db
from app.models.farmer import Farmer
from app.schemas.farmer import FarmerCreate, FarmerLogin, FarmerResponse, Token
from app.services.auth_service import (
    hash_password,
    verify_password,
    create_access_token,
    get_current_farmer,
)

router = APIRouter(prefix="/auth", tags=["Authentication"])


@router.post("/signup", response_model=Token, status_code=status.HTTP_201_CREATED)
def signup(payload: FarmerCreate, db: Session = Depends(get_db)):
    # Check if email is already registered
    existing = db.query(Farmer).filter(Farmer.email == payload.email).first()
    if existing:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Email already registered"
        )

    new_farmer = Farmer(
        full_name=payload.full_name,
        email=payload.email,
        phone=payload.phone,
        password_hash=hash_password(payload.password),
        state=payload.state,
        district=payload.district,
        village=payload.village,
        preferred_language=payload.preferred_language,
    )

    db.add(new_farmer)
    db.commit()
    db.refresh(new_farmer)

    token = create_access_token({"sub": new_farmer.email})
    return Token(access_token=token)


@router.post("/login", response_model=Token)
def login(payload: FarmerLogin, db: Session = Depends(get_db)):
    farmer = db.query(Farmer).filter(Farmer.email == payload.email).first()

    if not farmer or not verify_password(payload.password, farmer.password_hash):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password"
        )

    token = create_access_token({"sub": farmer.email})
    return Token(access_token=token)


@router.get("/me", response_model=FarmerResponse)
def get_me(current_farmer: Farmer = Depends(get_current_farmer)):
    return current_farmer


@router.put("/change-password")
def change_password(
    payload: PasswordChange,
    current_farmer: Farmer = Depends(get_current_farmer),
    db: Session = Depends(get_db),
):
    if not verify_password(payload.current_password, current_farmer.password_hash):
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Current password is incorrect")

    current_farmer.password_hash = hash_password(payload.new_password)
    db.commit()
    return {"message": "Password updated successfully"}