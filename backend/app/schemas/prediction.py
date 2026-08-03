from pydantic import BaseModel


class PredictionResponse(BaseModel):
    irrigation_need: str
    confidence: float