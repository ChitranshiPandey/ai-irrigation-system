from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List

from app.database.session import get_db
from app.models.farm import Farm
from app.models.farmer import Farmer
from app.models.prediction_log import PredictionLog
from app.models.alert_log import AlertLog
from app.models.notification_settings import NotificationSettings
from app.schemas.farm import FarmCreate, FarmUpdate, FarmResponse
from app.services.auth_service import get_current_farmer

router = APIRouter(prefix="/farms", tags=["Farms"])


@router.post("/", response_model=FarmResponse, status_code=status.HTTP_201_CREATED)
def create_farm(
    payload: FarmCreate,
    current_farmer: Farmer = Depends(get_current_farmer),
    db: Session = Depends(get_db),
):
    new_farm = Farm(
        farmer_id=current_farmer.id,
        **payload.model_dump(),
    )
    db.add(new_farm)
    db.commit()
    db.refresh(new_farm)
    return new_farm


@router.get("/", response_model=List[FarmResponse])
def list_my_farms(
    current_farmer: Farmer = Depends(get_current_farmer),
    db: Session = Depends(get_db),
):
    return db.query(Farm).filter(Farm.farmer_id == current_farmer.id).all()


@router.get("/{farm_id}", response_model=FarmResponse)
def get_farm(
    farm_id: int,
    current_farmer: Farmer = Depends(get_current_farmer),
    db: Session = Depends(get_db),
):
    return _get_owned_farm_or_404(farm_id, current_farmer, db)


@router.put("/{farm_id}", response_model=FarmResponse)
def update_farm(
    farm_id: int,
    payload: FarmUpdate,
    current_farmer: Farmer = Depends(get_current_farmer),
    db: Session = Depends(get_db),
):
    farm = _get_owned_farm_or_404(farm_id, current_farmer, db)

    update_data = payload.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(farm, field, value)

    db.commit()
    db.refresh(farm)
    return farm


@router.delete("/{farm_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_farm(
    farm_id: int,
    current_farmer: Farmer = Depends(get_current_farmer),
    db: Session = Depends(get_db),
):
    farm = _get_owned_farm_or_404(farm_id, current_farmer, db)

    # Delete dependent rows first -- these tables all reference this farm's
    # id via foreign key, and Postgres blocks deleting a row that other
    # rows still point to. Doing this in one transaction keeps the
    # database consistent: either everything is removed, or nothing is.
    db.query(PredictionLog).filter(PredictionLog.farm_id == farm_id).delete()
    db.query(AlertLog).filter(AlertLog.farm_id == farm_id).delete()
    db.query(NotificationSettings).filter(NotificationSettings.farm_id == farm_id).delete()

    db.delete(farm)
    db.commit()


def _get_owned_farm_or_404(farm_id: int, current_farmer: Farmer, db: Session) -> Farm:
    farm = db.query(Farm).filter(
        Farm.id == farm_id,
        Farm.farmer_id == current_farmer.id
    ).first()
    if not farm:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Farm not found"
        )
    return farm
























# from fastapi import APIRouter, Depends, HTTPException, status
# from sqlalchemy.orm import Session
# from typing import List

# from app.database.session import get_db
# from app.models.farm import Farm
# from app.models.farmer import Farmer
# from app.schemas.farm import FarmCreate, FarmUpdate, FarmResponse
# from app.services.auth_service import get_current_farmer

# router = APIRouter(prefix="/farms", tags=["Farms"])


# @router.post("/", response_model=FarmResponse, status_code=status.HTTP_201_CREATED)
# def create_farm(
#     payload: FarmCreate,
#     current_farmer: Farmer = Depends(get_current_farmer),
#     db: Session = Depends(get_db),
# ):
#     new_farm = Farm(
#         farmer_id=current_farmer.id,
#         **payload.model_dump(),
#     )
#     db.add(new_farm)
#     db.commit()
#     db.refresh(new_farm)
#     return new_farm


# @router.get("/", response_model=List[FarmResponse])
# def list_my_farms(
#     current_farmer: Farmer = Depends(get_current_farmer),
#     db: Session = Depends(get_db),
# ):
#     return db.query(Farm).filter(Farm.farmer_id == current_farmer.id).all()


# @router.get("/{farm_id}", response_model=FarmResponse)
# def get_farm(
#     farm_id: int,
#     current_farmer: Farmer = Depends(get_current_farmer),
#     db: Session = Depends(get_db),
# ):
#     return _get_owned_farm_or_404(farm_id, current_farmer, db)


# @router.put("/{farm_id}", response_model=FarmResponse)
# def update_farm(
#     farm_id: int,
#     payload: FarmUpdate,
#     current_farmer: Farmer = Depends(get_current_farmer),
#     db: Session = Depends(get_db),
# ):
#     farm = _get_owned_farm_or_404(farm_id, current_farmer, db)

#     update_data = payload.model_dump(exclude_unset=True)
#     for field, value in update_data.items():
#         setattr(farm, field, value)

#     db.commit()
#     db.refresh(farm)
#     return farm


# @router.delete("/{farm_id}", status_code=status.HTTP_204_NO_CONTENT)
# def delete_farm(
#     farm_id: int,
#     current_farmer: Farmer = Depends(get_current_farmer),
#     db: Session = Depends(get_db),
# ):
#     farm = _get_owned_farm_or_404(farm_id, current_farmer, db)
#     db.delete(farm)
#     db.commit()


# def _get_owned_farm_or_404(farm_id: int, current_farmer: Farmer, db: Session) -> Farm:
#     farm = db.query(Farm).filter(
#         Farm.id == farm_id,
#         Farm.farmer_id == current_farmer.id
#     ).first()
#     if not farm:
#         raise HTTPException(
#             status_code=status.HTTP_404_NOT_FOUND,
#             detail="Farm not found"
#         )
#     return farm