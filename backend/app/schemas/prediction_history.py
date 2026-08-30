from pydantic import BaseModel
from datetime import datetime
from typing import List


class PredictionHistoryEntry(BaseModel):
    id: int
    irrigation_need: str
    confidence: float
    water_liters: float
    next_irrigation_in_days: int
    created_at: datetime


class PredictionHistoryResponse(BaseModel):
    entries: List[PredictionHistoryEntry]














# from pydantic import BaseModel
# from datetime import datetime
# from typing import List


# class PredictionHistoryEntry(BaseModel):
#     id: int
#     irrigation_need: str
#     confidence: float
#     water_liters: float
#     created_at: datetime


# class PredictionHistoryResponse(BaseModel):
#     entries: List[PredictionHistoryEntry]