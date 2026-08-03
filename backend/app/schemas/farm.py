from pydantic import BaseModel, Field
from datetime import datetime
from typing import Optional


class FarmCreate(BaseModel):
    farm_name: str = Field(..., min_length=2, max_length=100)
    crop_type: str
    soil_type: str
    field_area: float = Field(..., gt=0)
    growth_stage: str
    state: str
    district: str
    village: Optional[str] = None


class FarmUpdate(BaseModel):
    farm_name: Optional[str] = None
    crop_type: Optional[str] = None
    soil_type: Optional[str] = None
    field_area: Optional[float] = Field(default=None, gt=0)
    growth_stage: Optional[str] = None
    state: Optional[str] = None
    district: Optional[str] = None
    village: Optional[str] = None


class FarmResponse(BaseModel):
    id: int
    farmer_id: int
    farm_name: str
    crop_type: str
    soil_type: str
    field_area: float
    growth_stage: str
    state: str
    district: str
    village: Optional[str]
    created_at: datetime

    class Config:
        from_attributes = True