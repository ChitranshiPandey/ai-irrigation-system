from pydantic import BaseModel
from typing import Optional


class PredictionResponse(BaseModel):
    irrigation_required: bool
    urgency: str
    irrigation_need: str
    confidence: float
    water_liters: float
    recommended_time: Optional[str]
    next_irrigation_in_days: int













# from pydantic import BaseModel


# class PredictionResponse(BaseModel):
#     irrigation_need: str
#     confidence: float
#     water_liters: float
#     recommended_time: str
#     next_irrigation_in_days: int








# from pydantic import BaseModel


# class PredictionResponse(BaseModel):
#     irrigation_need: str
#     confidence: float